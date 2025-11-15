import { Stack, useLocalSearchParams, useNavigation } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from "react-native";

interface PokemonDetails {
    name: string;
    id: number;
    height: number;
    weight: number;
    sprites: {
        front_default: string;
        back_default: string;
        front_shiny: string;
        back_shiny: string;
    };
    types: {
        type: {
            name: string;
        };
    }[];
    stats: {
        base_stat: number;
        stat: {
            name: string;
        };
    }[];
    abilities: {
        ability: {
            name: string;
        };
    }[];
}

const colorsByType: { [key: string]: string } = {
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

export default function Details() {
    const params = useLocalSearchParams();
    const name = params.name as string;
    const navigation = useNavigation();
    const [pokemon, setPokemon] = useState<PokemonDetails | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (name) {
            fetchPokemonDetails();
        }
    }, [name, navigation]);

    async function fetchPokemonDetails() {
        try {
            const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
            const data = await response.json();
            setPokemon(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#0000ff" />
            </View>
        );
    }

    if (!pokemon) {
        return (
            <View style={styles.loadingContainer}>
                <Text style={styles.errorText}>포켓몬 정보를 불러올 수 없습니다.</Text>
            </View>
        );
    }

    const mainType = pokemon.types[0].type.name;
    const backgroundColor = colorsByType[mainType] || "#A8A878";

    return (
        <>
            <Stack.Screen options={{ title: params.name as string }} />
            <ScrollView
                style={[styles.container, { backgroundColor: backgroundColor + "30" }]}
                contentContainerStyle={styles.contentContainer}
            >
                <View style={styles.header}>
                    <Text style={styles.pokemonId}>#{pokemon.id.toString().padStart(3, "0")}</Text>
                    <Text style={styles.pokemonName}>
                        {pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}
                    </Text>
                </View>

                <View style={styles.imagesContainer}>
                    <Image source={{ uri: pokemon.sprites.front_default }} style={styles.image} />
                    <Image source={{ uri: pokemon.sprites.back_default }} style={styles.image} />
                </View>

                <View style={styles.imagesContainer}>
                    <View>
                        <Text style={styles.shinyLabel}>Shiny</Text>
                        <Image source={{ uri: pokemon.sprites.front_shiny }} style={styles.imageSmall} />
                    </View>
                    <View>
                        <Text style={styles.shinyLabel}>Shiny (Back)</Text>
                        <Image source={{ uri: pokemon.sprites.back_shiny }} style={styles.imageSmall} />
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>타입</Text>
                    <View style={styles.typesContainer}>
                        {pokemon.types.map((typeInfo, index) => (
                            <View
                                key={index}
                                style={[
                                    styles.typeTag,
                                    { backgroundColor: colorsByType[typeInfo.type.name] || "#A8A878" },
                                ]}
                            >
                                <Text style={styles.typeText}>{typeInfo.type.name}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>기본 정보</Text>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>높이:</Text>
                        <Text style={styles.infoValue}>{pokemon.height / 10}m</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>무게:</Text>
                        <Text style={styles.infoValue}>{pokemon.weight / 10}kg</Text>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>능력치</Text>
                    {pokemon.stats.map((statInfo, index) => (
                        <View key={index} style={styles.statRow}>
                            <Text style={styles.statName}>{statInfo.stat.name.replace("-", " ").toUpperCase()}</Text>
                            <View style={styles.statBarContainer}>
                                <View
                                    style={[
                                        styles.statBar,
                                        {
                                            width: `${Math.min((statInfo.base_stat / 255) * 100, 100)}%`,
                                            backgroundColor: backgroundColor,
                                        },
                                    ]}
                                />
                            </View>
                            <Text style={styles.statValue}>{statInfo.base_stat}</Text>
                        </View>
                    ))}
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>특성</Text>
                    {pokemon.abilities.map((abilityInfo, index) => (
                        <Text key={index} style={styles.abilityText}>
                            • {abilityInfo.ability.name.replace("-", " ")}
                        </Text>
                    ))}
                </View>
            </ScrollView>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    contentContainer: {
        padding: 20,
        gap: 20,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    errorText: {
        fontSize: 18,
        color: "red",
    },
    header: {
        alignItems: "center",
        marginBottom: 10,
    },
    pokemonId: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#666",
    },
    pokemonName: {
        fontSize: 36,
        fontWeight: "bold",
        textTransform: "capitalize",
    },
    imagesContainer: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 20,
    },
    image: {
        width: 150,
        height: 150,
    },
    imageSmall: {
        width: 100,
        height: 100,
    },
    shinyLabel: {
        textAlign: "center",
        fontSize: 12,
        color: "#666",
        marginBottom: 5,
    },
    section: {
        backgroundColor: "white",
        borderRadius: 15,
        padding: 15,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 10,
    },
    typesContainer: {
        flexDirection: "row",
        gap: 10,
    },
    typeTag: {
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
    },
    typeText: {
        color: "white",
        fontWeight: "bold",
        textTransform: "capitalize",
    },
    infoRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 5,
    },
    infoLabel: {
        fontSize: 16,
        fontWeight: "600",
        color: "#666",
    },
    infoValue: {
        fontSize: 16,
        fontWeight: "bold",
    },
    statRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10,
    },
    statName: {
        flex: 1,
        fontSize: 12,
        fontWeight: "600",
        color: "#666",
    },
    statBarContainer: {
        flex: 2,
        height: 8,
        backgroundColor: "#e0e0e0",
        borderRadius: 4,
        overflow: "hidden",
        marginHorizontal: 10,
    },
    statBar: {
        height: "100%",
        borderRadius: 4,
    },
    statValue: {
        width: 40,
        textAlign: "right",
        fontWeight: "bold",
    },
    abilityText: {
        fontSize: 16,
        paddingVertical: 5,
        textTransform: "capitalize",
    },
});
