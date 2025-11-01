import React, { useMemo, useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";

/**
 * props.features: Array<{ label: string, value: string, emoji?: string }>
 * Приклад:
 * [
 *   { label: "Поверховість", value: "6–8", emoji: "🏢" },
 *   { label: "Клас ЖК", value: "Комфорт", emoji: "🏷️" },
 *   { label: "Кількість будинків", value: "8", emoji: "🏠" },
 * ]
 */

const DEFAULT_EMOJI_BY_LABEL = {
  "поверховість": "🏢",
  "клас жк": "🏷️",
  "кількість будинків": "🏠",
  "кількість секцій": "🏗️",
  "кількість квартир": "📦",
  "технологія будівництва": "🧱",
  "стіни": "🧱",
  "утеплення": "🧵",
  "опалення": "🔥",
  "паркінг": "🚗",
  "висота стелі": "📏",
  "резервне живлення": "🔌",
  "укриття": "🛡️",
  "стан квартир": "🛠️",
};

function getEmojiForLabel(label = "", fallback = "🏷️") {
  const key = String(label).trim().toLowerCase();
  for (const k of Object.keys(DEFAULT_EMOJI_BY_LABEL)) {
    if (key.includes(k)) return DEFAULT_EMOJI_BY_LABEL[k];
  }
  return fallback;
}

export default function PropertyFeatures({ features = [] }) {
  const data = useMemo(
    () =>
      features.map((f, idx) => ({
        key: `${idx}-${f.label}`,
        label: f.label,
        value: f.value,
        emoji: f.emoji || getEmojiForLabel(f.label),
      })),
    [features]
  );

  // Легка анімація появи карток
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
  }, [anim]);

  const renderItem = (item, index) => {
    const translateY = anim.interpolate({
      inputRange: [0, 1],
      outputRange: [12, 0],
    });
    const opacity = anim.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 1],
    });

    return (
      <Animated.View
        key={item.key}
        style={[
          styles.card,
          {
            transform: [{ translateY }],
            opacity,
          },
        ]}
      >
        <View style={styles.iconBadge}>
          <Text style={styles.iconText}>{item.emoji}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>{item.label}</Text>
          <Text style={styles.value}>{item.value}</Text>
        </View>
      </Animated.View>
    );
  };

  if (!data.length) return null;

  // Розділяємо дані на два стовпці
  const leftColumn = data.filter((_, index) => index % 2 === 0);
  const rightColumn = data.filter((_, index) => index % 2 === 1);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.sectionTitle}>Характеристики</Text>
      <Text style={styles.sectionHint}>
        Інформація вказана згідно даних від забудовника
      </Text>

      <View style={styles.columnsContainer}>
        <View style={styles.column}>
          {leftColumn.map((item, index) => renderItem(item, index * 2))}
        </View>
        <View style={styles.column}>
          {rightColumn.map((item, index) => renderItem(item, index * 2 + 1))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111",
  },
  sectionHint: {
    marginTop: 4,
    marginBottom: 10,
    color: "#777",
    fontSize: 12,
  },
  columnsContainer: {
    flexDirection: "row",
    gap: 12,
  },
  column: {
    flex: 1,
    gap: 12,
  },
  card: {
    minHeight: 86,
    padding: 14,
    borderRadius: 14,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#eee",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#ff990022",
    borderWidth: 1,
    borderColor: "#ff9900",
    alignItems: "center",
    justifyContent: "center",
  },
  iconText: {
    fontSize: 20,
  },
  label: {
    fontSize: 12,
    color: "#666",
    marginBottom: 2,
  },
  value: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111",
  },
});