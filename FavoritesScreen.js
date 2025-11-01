import React from "react";
import { View, Text, FlatList, StyleSheet, TouchableOpacity, SafeAreaView } from "react-native";
import PropertyCard from "../components/PropertyCard";

export default function FavoritesScreen({ route, navigation }) {
  const { favorites = [] } = route.params || {};
  const propertiesData = require("../data/properties.json");

  const favItems = propertiesData.filter((item) => favorites.includes(item.id));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Назад</Text>
        </TouchableOpacity>
        <Text style={styles.title}>❤️ Улюблені</Text>
        <View style={{ width: 60 }} />
      </View>

      {favItems.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Немає улюблених об’єктів 😔</Text>
        </View>
      ) : (
        <FlatList
          data={favItems}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <View style={styles.cardWrapper}>
              <PropertyCard property={item} />
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  back: { color: "#ff9900", fontWeight: "700", fontSize: 16 },
  title: { fontSize: 18, fontWeight: "700", color: "#111" },
  empty: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyText: { fontSize: 16, color: "#777" },
  cardWrapper: { padding: 8 },
});
