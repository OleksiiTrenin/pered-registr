import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Animated,
  Platform,
  FlatList,
} from "react-native";
import PropertyFeatures from "./PropertyFeatures";
import CurrencyToggle from "./CurrencyToggle";
import images from "../data/images";

// ✅ нова іконка "Назад"
import backIcon from "../assets/images/backward.png";
import arrowIcon from "../assets/images/free-icon-down-arrow-5093047.png";

const { width } = Dimensions.get("window");
const isMobile = width < 900;

export default function PropertyDetails({
  property,
  onBack,
  formatPrice,
  currency,
  setCurrency,
}) {
  if (!property) return null;

  const [activeIndex, setActiveIndex] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [hoveredArrow, setHoveredArrow] = useState(null);

  const getImage = (name) => {
    if (!name) return images.placeholder;
    const key = name.replace(".jpg", "");
    return images[key] || images.placeholder;
  };

  const photos = property.images?.length ? property.images : [property.image];
  const activePhoto = getImage(photos[activeIndex]);

  const nextPhoto = () => setActiveIndex((p) => (p + 1) % photos.length);
  const prevPhoto = () => setActiveIndex((p) => (p - 1 + photos.length) % photos.length);

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
  }, []);

  // Контент для основного скролу
  const renderContent = () => (
    <View style={styles.container}>
      {/* 🔹 Верхня панель */}
      {isMobile ? (
        <View style={styles.mobileTop}>
          <View style={{ height: 20 }} />
          <View style={styles.mobileTopRow}>
            <TouchableOpacity onPress={onBack} style={styles.backButton}>
              <Image source={backIcon} style={styles.backIcon} resizeMode="contain" />
              <Text style={styles.backText}>Назад</Text>
            </TouchableOpacity>
            <View style={styles.currencyRow}>
              <CurrencyToggle currency={currency} setCurrency={setCurrency} />
            </View>
          </View>
          <Text style={styles.mobileTitle}>{property.title}</Text>
        </View>
      ) : (
        <View style={styles.topBar}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Image source={backIcon} style={styles.backIcon} resizeMode="contain" />
            <Text style={styles.backText}>Назад</Text>
          </TouchableOpacity>
          <Text style={styles.title}>{property.title}</Text>
          <View style={styles.currencyRow}>
            <CurrencyToggle currency={currency} setCurrency={setCurrency} />
          </View>
        </View>
      )}

      {/* 🔹 Фото */}
      {isMobile ? (
        <View>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={(e) => {
              const x = e.nativeEvent.contentOffset.x;
              const index = Math.round(x / width);
              setActiveIndex(index);
            }}
            scrollEventThrottle={16}
          >
            {photos.map((img, i) => (
              <Image
                key={i}
                source={getImage(img)}
                style={{ width, height: 390 }}
                resizeMode="cover"
              />
            ))}
          </ScrollView>

          <View style={styles.dotsContainer}>
            {photos.map((_, i) => (
              <View
                key={i}
                style={[styles.dot, i === activeIndex ? styles.dotActive : styles.dotInactive]}
              />
            ))}
          </View>
        </View>
      ) : (
        <View style={styles.gallery}>
          <View style={styles.thumbs}>
            <ScrollView showsVerticalScrollIndicator={false}>
              {photos.map((img, i) => (
                <TouchableOpacity key={i} onPress={() => setActiveIndex(i)}>
                  <Image
                    source={getImage(img)}
                    style={[
                      styles.thumbImg,
                      i === activeIndex && { borderColor: "#ff9900", borderWidth: 2 },
                    ]}
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.mainImageWrapper}>
            <Animated.Image
              source={activePhoto}
              style={[styles.mainImage, { opacity: fadeAnim }]}
              resizeMode="cover"
            />

            {photos.length > 1 && (
              <>
                <TouchableOpacity
                  style={[
                    styles.arrowLeft,
                    hoveredArrow === "left" && { transform: [{ translateY: -27 }, { scale: 1.1 }] },
                  ]}
                  onPress={prevPhoto}
                  onMouseEnter={() => setHoveredArrow("left")}
                  onMouseLeave={() => setHoveredArrow(null)}
                >
                  <Image
                    source={arrowIcon}
                    style={[
                      styles.arrowImg,
                      hoveredArrow === "left" && { tintColor: "#ffaa33", opacity: 1 },
                      { transform: [{ rotate: "90deg" }] },
                    ]}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.arrowRight,
                    hoveredArrow === "right" && { transform: [{ translateY: -27 }, { scale: 1.1 }] },
                  ]}
                  onPress={nextPhoto}
                  onMouseEnter={() => setHoveredArrow("right")}
                  onMouseLeave={() => setHoveredArrow(null)}
                >
                  <Image
                    source={arrowIcon}
                    style={[
                      styles.arrowImg,
                      hoveredArrow === "right" && { tintColor: "#ffaa33", opacity: 1 },
                      { transform: [{ rotate: "-90deg" }] },
                    ]}
                  />
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      )}

      {/* 🔹 Інформація */}
      <View style={styles.infoSection}>
        <Text style={styles.price}>{formatPrice(property.price)}</Text>
      </View>

      {/* 🔹 Опис */}
      <View style={styles.description}>
        <Text style={styles.sectionTitle}>Опис об'єкта</Text>
        <Text style={styles.descText}>
          {property.description && property.description.trim() !== ""
            ? property.description
            : "Опис цього об'єкта буде додано пізніше."}
        </Text>
      </View>

      {/* 🔹 Характеристики */}
      <PropertyFeatures features={property.features || []} />
    </View>
  );

  // Використовуємо FlatList замість ScrollView для уникнення помилки
  return (
    <FlatList
      data={[{ key: 'content' }]}
      renderItem={() => renderContent()}
      keyExtractor={(item) => item.key}
      showsVerticalScrollIndicator={true}
      style={styles.pageScroll}
    />
  );
}

const styles = StyleSheet.create({
  pageScroll: { flex: 1, backgroundColor: "#fff" },
  container: { flex: 1, backgroundColor: "#fff", paddingBottom: 80 },

  // Верх
  topBar: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    paddingHorizontal: 16,
  },
  title: { flex: 1, textAlign: "center", fontSize: 18, fontWeight: "700" },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  backIcon: {
    width: 20,
    height: 20,
    tintColor: "#ff9900",
    marginRight: 4,
  },
  backText: { color: "#ff9900", fontWeight: "600", fontSize: 16 },

  mobileTop: {
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  mobileTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  mobileTitle: { textAlign: "center", fontSize: 18, fontWeight: "700", marginTop: 6 },

  currencyRow: { flexDirection: "row", alignItems: "center", justifyContent: "flex-end" },

  gallery: {
    flexDirection: "row",
    backgroundColor: "#fff",
    height: width > 900 ? 800 : 460,
    marginTop: 6,
  },
  thumbs: { width: 150, paddingVertical: 8, backgroundColor: "#fff" },
  thumbImg: {
    width: 130,
    height: 100,
    borderRadius: 10,
    marginVertical: 8,
    resizeMode: "cover",
  },
  mainImageWrapper: { flex: 1, position: "relative", marginLeft: -10 },
  mainImage: { width: "100%", height: "100%", borderRadius: 8 },

  arrowLeft: {
    position: "absolute",
    top: "50%",
    left: 26,
    transform: [{ translateY: -27 }],
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 50,
    width: 54,
    height: 54,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 5,
    elevation: 6,
    cursor: "pointer",
  },
  arrowRight: {
    position: "absolute",
    top: "50%",
    right: 26,
    transform: [{ translateY: -27 }],
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 50,
    width: 54,
    height: 54,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 5,
    elevation: 6,
    cursor: "pointer",
  },
  arrowImg: {
    width: 26,
    height: 26,
    tintColor: "#ff9900",
    opacity: 0.9,
  },

  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
    marginBottom: 4,
    gap: 6,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  dotActive: { backgroundColor: "#ff9900" },
  dotInactive: { backgroundColor: "#ddd" },

  infoSection: { padding: 16, borderBottomWidth: 1, borderBottomColor: "#eee" },
  price: { fontSize: 22, fontWeight: "700", color: "#ff9900" },

  description: { paddingHorizontal: 16, paddingTop: 16 },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: "#111", marginBottom: 8 },
  descText: { fontSize: 14, color: "#444", lineHeight: 20 },
}); 