import React from "react";
import { View, TouchableOpacity, Text, StyleSheet } from "react-native";

export default function CurrencyToggle({ currency, setCurrency }) {
  return (
    <View style={styles.wrapper}>
      <TouchableOpacity
        style={[
          styles.option,
          currency === "USD" ? styles.active : styles.inactive,
        ]}
        onPress={() => setCurrency("USD")}
      >
        <Text
          style={[
            styles.text,
            currency === "USD" ? styles.textActive : styles.textInactive,
          ]}
        >
          $ USD
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.option,
          currency === "UAH" ? styles.active : styles.inactive,
        ]}
        onPress={() => setCurrency("UAH")}
      >
        <Text
          style={[
            styles.text,
            currency === "UAH" ? styles.textActive : styles.textInactive,
          ]}
        >
          ₴ UAH
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 30,
    overflow: "hidden",
  },
  option: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 30,
  },
  active: {
    backgroundColor: "#ff9900",
  },
  inactive: {
    backgroundColor: "transparent",
  },
  text: {
    fontWeight: "700",
    fontSize: 14,
  },
  textActive: {
    color: "#fff",
  },
  textInactive: {
    color: "#555",
  },
});
