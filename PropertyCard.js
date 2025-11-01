import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Pressable,
} from "react-native";

// 🔹 локальні фото
const images = {
  image: require("../assets/images/image.jpg"),
  image_012: require("../assets/images/image_012.jpg"),
  image_020: require("../assets/images/image_020.jpg"),
  image_3: require("../assets/images/image_3.jpg"),
  image_5: require("../assets/images/image_5.jpg"),
  image_8: require("../assets/images/image_8.jpg"),
  image_9: require("../assets/images/image_9.jpg"),
  image_10: require("../assets/images/image_10.jpg"),
  image_11: require("../assets/images/image_11.jpg"),
  placeholder: require("../assets/images/placeholder.jpg"),
};

// 🔹 Додаємо ваші зображення сердечка
const heartIcons = {
  outline: require("../assets/images/heart.png"),
  filled: require("../assets/images/heart (1).png"),
};

export default function PropertyCard({
  property,
  currency,
  formatPrice,
  onPress,
  isFavorite = false,
  onToggleFavorite,
}) {
  const [hovered, setHovered] = useState(false);

  const getImageSource = () => {
    if (property.image?.startsWith?.("http")) return { uri: property.image };
    const key = property.image?.replace(".jpg", "");
    return images[key] || images.placeholder;
  };

  const Wrapper = Platform.OS === "web" ? Pressable : TouchableOpacity;

  return (
    <Wrapper
      style={[
        styles.card,
        hovered && Platform.OS === "web" ? styles.cardHover : null,
      ]}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      onPress={() => onPress?.(property)}
    >
      {/* ❤️ кнопка улюбленого - тепер з вашими зображеннями */}
      <TouchableOpacity
        style={[styles.favBtn, isFavorite && styles.favBtnActive]}
        onPress={(e) => {
          e.stopPropagation();
          onToggleFavorite && onToggleFavorite();
        }}
      >
        <Image
          source={isFavorite ? heartIcons.filled : heartIcons.outline}
          style={styles.favIcon}
          resizeMode="contain"
        />
      </TouchableOpacity>

      {/* 📷 головне зображення */}
      <Image
        source={getImageSource()}
        style={[
          styles.image,
          hovered && Platform.OS === "web" ? styles.imageHover : null,
        ]}
        resizeMode="cover"
      />

      {/* ℹ️ інформація */}
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {property.title}
        </Text>
        <Text style={styles.sub}>
          {property.city} · {property.type} · {property.area} м² ·{" "}
          {property.rooms} кімн. · {property.year}
        </Text>
        <Text style={styles.price}>{formatPrice(property.price)}</Text>
      </View>
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    overflow: "hidden",
    marginVertical: 8,
    transition: "all 0.25s ease-in-out",
    boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
    position: "relative",
  },
  cardHover: {
    transform: "translateY(-4px)",
    boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
  },
  image: {
    width: "100%",
    height: 350,
    backgroundColor: "#eee",
    transition: "transform 0.3s ease",
  },
  imageHover: {
    transform: "scale(1.03)",
  },
  content: {
    padding: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111",
  },
  sub: {
    color: "#777",
    fontSize: 13,
    marginTop: 4,
  },
  price: {
    marginTop: 6,
    fontSize: 15,
    fontWeight: "700",
    color: "#ff9900",
  },
  
  favBtn: {
    position: "absolute",
    zIndex: 5,
    right: 10,
    top: 10,
    width: 32, // 👈 Зменшено з 36 до 32
    height: 32, // 👈 Зменшено з 36 до 32
    borderRadius: 16, // 👈 Зменшено з 18 до 16 (половина width/height)
    backgroundColor: "rgba(255,255,255,0.95)",
    borderWidth: 1,
    borderColor: "#eee",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.2s ease",
  },
  favBtnActive: {
    backgroundColor: "#fff7f2",
    borderColor: "#ffd7b3",
  },
  favIcon: {
    width: 20,
    height: 20,
    marginTop: 4, // 👈 Додано - опускає сердечко на 1px вниз
  },
});