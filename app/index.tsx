import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";

interface Pokemon {
    name: string;
    image: string;
    imageBack: string;
    url?: string;
    types: PokemonType[];
}

interface PokemonType {
    type: {
        name: string;
        url: string;
    };
}

const colorsByType = {
    grass: "#78C850",
    fire: "#F08030",
    water: "#6890F0",
    bug: "#A8B820",
    normal: "#A8A878",
    poison: "#A040A0",
    electric: "#F8D030",
    ground: "#E0C068",
    fairy: "#EE99AC",
    fighting: "#C03028",
    psychic: "#F85888",
    rock: "#B8A038",
    ice: "#98D8D8",
    dragon: "#7038F8",
    dark: "#705848",
    steel: "#B8B8D0",
    flying: "#A890F0",
    ghost: "#705898",
};

export default function Index() {
    const [pokemons, setPokemons] = useState<Pokemon[]>([]);

    useEffect(() => {
        fetchPokemons();
    }, []);

    async function fetchPokemons() {
        try {
            const response = await fetch(`https://pokeapi.co/api/v2/pokemon/?limit=10`);
            const data = await response.json();

            const detailedPoketmons = await Promise.all(
                data.results.map(async (pokemon: Pokemon) => {
                    const response = await fetch(pokemon.url || "");
                    const details = await response.json();
                    return {
                        name: pokemon.name,
                        image: details.sprites.front_default,
                        imageBack: details.sprites.back_default,
                        types: details.types,
                    };
                })
            );

            setPokemons(detailedPoketmons);
        } catch (error) {
            console.error(error);
        }
    }

    return (
        <ScrollView
            contentContainerStyle={{
                gap: 16,
                padding: 16,
            }}
        >
            {pokemons.map((pokemon) => (
                <Link
                    key={pokemon.name}
                    style={{
                        backgroundColor: colorsByType[pokemon.types[0].type.name as keyof typeof colorsByType] + 50,
                        padding: 20,
                        borderRadius: 20,
                    }}
                    href={{ pathname: "/details", params: { name: pokemon.name } }}
                >
                    <View>
                        <Text style={styles.name}>{pokemon.name}</Text>
                        <Text style={styles.type}>{pokemon.types[0].type.name}</Text>
                        <View
                            style={{
                                flexDirection: "row",
                            }}
                        >
                            <Image source={{ uri: pokemon.image }} style={{ width: 150, height: 150 }} />
                            <Image source={{ uri: pokemon.imageBack }} style={{ width: 150, height: 150 }} />
                        </View>
                    </View>
                </Link>
            ))}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    name: {
        fontSize: 32,
        fontWeight: "bold",
        textAlign: "center",
    },
    type: {
        fontSize: 20,
        fontWeight: "bold",
        color: "grey",
        textAlign: "center",
    },
});
