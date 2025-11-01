import React, { useMemo, useState, useCallback, useRef, useEffect } from "react";
import {
  View,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Dimensions,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  FlatList,
  Animated,
  Platform,
  KeyboardAvoidingView,
} from "react-native";

import FilterSidebar from "../components/FilterSidebar";
import PropertyCard from "../components/PropertyCard";
import PropertyDetails from "../components/PropertyDetails";
import CurrencyToggle from "../components/CurrencyToggle";
import ProfilePanel from "../components/ProfilePanel";
import propertiesData from "../data/properties.json";
import realEstateIcon from "../assets/images/real-estate.png";
import heartOutline from "../assets/images/heart.png";
import heartFilled from "../assets/images/heart (1).png";
import profileIcon from "../assets/images/profile.png";

// Імпортуємо наші функції для роботи з даними
import {
  saveUsers,
  loadUsers,
  saveCurrentUser,
  loadCurrentUser,
  removeCurrentUser,
  saveFavorites,
  loadFavorites
} from "../utils/userStorage";

const RATES = { UAH: 1, USD: 40 };

// 🔸 Мобільний хедер
const MobileHeader = ({
  currency,
  setCurrency,
  search,
  setSearch,
  toggleFilters,
  showFilters,
  onOpenMobileMenu,
  onLogoPress,
  currentUser,
}) => (
  <View style={styles.mHeader}>
    <View style={styles.mTopRow}>
      <TouchableOpacity style={styles.mBrandWrap} onPress={onLogoPress}>
        <Image source={realEstateIcon} style={styles.mLogo} resizeMode="contain" />
        <Text style={styles.mBrand}>ML.Estate</Text>
      </TouchableOpacity>
      <CurrencyToggle currency={currency} setCurrency={setCurrency} />
    </View>

    <View style={styles.mBottomRow}>
      <TouchableOpacity onPress={onOpenMobileMenu} style={styles.mMenuBtn}>
        <Text style={styles.mMenuIcon}>≡</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={toggleFilters}
        style={[
          styles.mFilterBtn,
          showFilters && { backgroundColor: "#ff990022", borderColor: "#ff9900" },
        ]}
      >
        <Text
          style={[
            styles.mFilterBtnText,
            showFilters && { color: "#ff9900", fontWeight: "800" },
          ]}
        >
          Фільтри
        </Text>
      </TouchableOpacity>

      <TextInput
        placeholder="Пошук..."
        placeholderTextColor="#777"
        value={search}
        onChangeText={setSearch}
        style={styles.mSearch}
        returnKeyType="search"
      />
    </View>
  </View>
);

// 🔸 Десктопний хедер
const DesktopHeader = ({
  currency,
  setCurrency,
  search,
  setSearch,
  setShowFilters,
  showFilters,
  favoritesMode,
  onOpenFavorites,
  onOpenProfile,
  currentUser,
}) => (
  <View style={styles.header}>
    <View style={styles.headerLeft}>
      <Image source={realEstateIcon} style={styles.logo} resizeMode="contain" />
      <Text style={styles.brand}>ML.Estate</Text>
    </View>

    <View style={styles.headerCenter}>
      <TouchableOpacity
        style={styles.filterButton}
        onPress={() => setShowFilters((v) => !v)}
      >
        <Text style={styles.filterButtonText}>
          {showFilters ? "← Сховати фільтри" : "Показати фільтри →"}
        </Text>
      </TouchableOpacity>

      <TextInput
        placeholder="Пошук..."
        placeholderTextColor="#777"
        value={search}
        onChangeText={setSearch}
        style={styles.searchInput}
      />
    </View>

    <View style={styles.headerRight}>
      <TouchableOpacity onPress={onOpenFavorites} style={styles.heartButton}>
        <Image
          source={favoritesMode ? heartFilled : heartOutline}
          style={styles.heartIcon}
          resizeMode="contain"
        />
      </TouchableOpacity>

      <TouchableOpacity onPress={onOpenProfile} style={styles.profileBtn}>
        {currentUser ? (
          <View style={styles.userAvatarSmall}>
            <Text style={styles.userAvatarText}>
              {currentUser.name.split(' ').map(n => n[0]).join('')}
            </Text>
          </View>
        ) : (
          <Image
            source={profileIcon}
            style={{ width: 32, height: 32 }}
            resizeMode="contain"
          />
        )}
      </TouchableOpacity>

      <CurrencyToggle currency={currency} setCurrency={setCurrency} />
    </View>
  </View>
);

export default function HomeScreen() {
  const [filters, setFilters] = useState({});
  const [currency, setCurrency] = useState("UAH");
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [favorites, setFavorites] = useState(() => new Set());
  const [favoritesMode, setFavoritesMode] = useState(false);
  const [profilePanelOpen, setProfilePanelOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const menuAnim = useRef(new Animated.Value(0)).current;

  const width = Dimensions.get("window").width;
  const isWide = width > 900;
  const numColumns = isWide ? (showFilters ? 2 : 3) : 1;
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isWide) setShowFilters(true);
  }, [isWide]);

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: showFilters ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [showFilters]);

  // Завантаження поточного користувача та улюблених при старті
  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      const [user, favs] = await Promise.all([
        loadCurrentUser(),
        loadFavorites()
      ]);
      
      if (user) {
        setCurrentUser(user);
      }
      if (favs) {
        setFavorites(favs);
      }
    } catch (error) {
      console.error("Error initializing app:", error);
    }
  };

  const openMobileMenu = () => {
    setShowMobileMenu(true);
    Animated.timing(menuAnim, { toValue: 1, duration: 250, useNativeDriver: true }).start();
  };
  
  const closeMobileMenu = () => {
    Animated.timing(menuAnim, { toValue: 0, duration: 250, useNativeDriver: true }).start(() =>
      setShowMobileMenu(false)
    );
  };

  const handleSetFilters = useCallback((newFilters) => setFilters(newFilters), []);
  const toggleFilters = () => setShowFilters((prev) => !prev);

  const formatPrice = useCallback(
    (uah) => {
      const val = currency === "UAH" ? uah : Math.round(uah / RATES.USD);
      const label = currency === "UAH" ? "₴" : "$";
      return `${label} ${val.toLocaleString("uk-UA")}`;
    },
    [currency]
  );

  const filteredAll = useMemo(() => {
    const q = search.trim().toLowerCase();
    return propertiesData.filter((item) => {
      const { city, type, rooms, yearPlanned, minPrice, maxPrice, minArea, maxArea } = filters;
      const cityOk = !city || item.city === city;
      const typeOk = !type || item.type === type;
      const roomsOk = !rooms || (rooms === "4+" ? item.rooms >= 4 : item.rooms === parseInt(rooms));
      const yearOk =
        !yearPlanned ||
        (yearPlanned === "2028+" ? item.year >= 2028 : item.year === parseInt(yearPlanned));
      const priceOk =
        (!minPrice && !maxPrice) ||
        (item.price >= (minPrice || 0) && item.price <= (maxPrice || Infinity));
      const areaOk =
        (!minArea && !maxArea) ||
        (item.area >= (minArea || 0) && item.area <= (maxArea || Infinity));
      const searchOk =
        !q || item.title.toLowerCase().includes(q) || item.city.toLowerCase().includes(q);
      return cityOk && typeOk && roomsOk && yearOk && priceOk && areaOk && searchOk;
    });
  }, [filters, search]);

  const listData = favoritesMode
    ? filteredAll.filter((p) => favorites.has(p.id))
    : filteredAll;

  const onToggleFavorite = useCallback(async (id) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      // Зберігаємо улюблені
      saveFavorites(next);
      return next;
    });
  }, []);

  // Функція для оновлення користувача
  const handleUserUpdate = async (user) => {
    setCurrentUser(user);
    await saveCurrentUser(user);
  };

  // Функція для виходу
  const handleLogout = async () => {
    setCurrentUser(null);
    await removeCurrentUser();
  };

  // ВИПРАВЛЕНА ЛОГІКА: Правильний розподіл простору для веб-версії
  const getListFlex = () => {
    if (!isWide) return 1;
    
    if (showFilters && profilePanelOpen) return 0.8;
    if (showFilters && !profilePanelOpen) return 0.9;
    if (!showFilters && profilePanelOpen) return 0.9;
    return 1;
  };

  if (selectedProperty) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
        <StatusBar barStyle="dark-content" />
        <PropertyDetails
          property={selectedProperty}
          onBack={() => setSelectedProperty(null)}
          currency={currency}
          setCurrency={setCurrency}
          formatPrice={formatPrice}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <StatusBar barStyle="dark-content" />

      {isWide ? (
        <DesktopHeader
          currency={currency}
          setCurrency={setCurrency}
          search={search}
          setSearch={setSearch}
          setShowFilters={setShowFilters}
          showFilters={showFilters}
          favoritesMode={favoritesMode}
          onOpenFavorites={() => setFavoritesMode((v) => !v)}
          onOpenProfile={() => setProfilePanelOpen(true)}
          currentUser={currentUser}
        />
      ) : (
        <MobileHeader
          currency={currency}
          setCurrency={setCurrency}
          search={search}
          setSearch={setSearch}
          toggleFilters={toggleFilters}
          showFilters={showFilters}
          onOpenMobileMenu={openMobileMenu}
          onLogoPress={() => {
            if (favoritesMode) setFavoritesMode(false);
            setShowFilters(false);
          }}
          currentUser={currentUser}
        />
      )}

      {/* Мобільне меню */}
      {showMobileMenu && (
        <Animated.View style={[styles.mobileMenuOverlay, { opacity: menuAnim }]}>
          <TouchableOpacity style={{ flex: 1 }} onPress={closeMobileMenu} />
          <Animated.View
            style={[
              styles.mobileMenuSheet,
              {
                transform: [
                  {
                    translateY: menuAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [300, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            {favoritesMode ? (
              <TouchableOpacity
                style={styles.mobileMenuItem}
                onPress={() => {
                  setFavoritesMode(false);
                  closeMobileMenu();
                }}
              >
                <Text style={styles.mobileMenuText}>🏠 На головну</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.mobileMenuItem}
                onPress={() => {
                  setFavoritesMode(true);
                  closeMobileMenu();
                }}
              >
                <Text style={styles.mobileMenuText}>💛 Вибране ({favorites.size})</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={styles.mobileMenuItem}
              onPress={() => {
                setProfilePanelOpen(true);
                closeMobileMenu();
              }}
            >
              <Text style={styles.mobileMenuText}>
                {currentUser ? `👤 ${currentUser.name}` : "👤 Профіль"}
              </Text>
            </TouchableOpacity>

            {currentUser && (
              <TouchableOpacity
                style={[styles.mobileMenuItem, styles.logoutMobile]}
                onPress={() => {
                  handleLogout();
                  closeMobileMenu();
                }}
              >
                <Text style={styles.mobileMenuTextLogout}>🚪 Вийти</Text>
              </TouchableOpacity>
            )}
          </Animated.View>
        </Animated.View>
      )}

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <View
          style={[
            styles.page,
            { 
              flexDirection: isWide ? "row" : "column", 
              paddingTop: isWide ? 16 : 10,
              paddingHorizontal: isWide ? 0 : 16,
            },
          ]}
        >
          {/* Фільтри зліва (тільки для десктопу) */}
          {isWide && showFilters && (
            <View style={[styles.sidebar, { flex: 0.12 }]}>
              <FilterSidebar
                filters={filters}
                setFilters={handleSetFilters}
                currency={currency}
                formatPrice={formatPrice}
                data={propertiesData}
              />
            </View>
          )}

          {/* Список оголошень по центру */}
          <View style={[
            styles.list, 
            { 
              flex: getListFlex(),
              paddingHorizontal: isWide ? 16 : 0,
            }
          ]}>
            {favoritesMode && (
              <View style={styles.favoritesHeader}>
                <Text style={styles.favoritesTitle}>💛 Улюблені оголошення</Text>
                <Text style={styles.favoritesCount}>
                  {favorites.size} {favorites.size === 1 ? 'оголошення' : 
                    favorites.size > 1 && favorites.size < 5 ? 'оголошення' : 'оголошень'}
                </Text>
                {favorites.size === 0 && (
                  <Text style={styles.noFavoritesText}>
                    У вас ще немає улюблених оголошень. Додавайте їх, натискаючи ❤️ на картках.
                  </Text>
                )}
              </View>
            )}
            <FlatList
              data={listData}
              keyExtractor={(item) => String(item.id)}
              numColumns={numColumns}
              key={`cols-${numColumns}-${favoritesMode ? "fav" : "all"}`}
              renderItem={({ item }) => (
                <View style={styles.cardCol}>
                  <PropertyCard
                    property={item}
                    currency={currency}
                    formatPrice={formatPrice}
                    onPress={() => setSelectedProperty(item)}
                    isFavorite={favorites.has(item.id)}
                    onToggleFavorite={() => onToggleFavorite(item.id)}
                  />
                </View>
              )}
              showsVerticalScrollIndicator
              contentContainerStyle={{ paddingBottom: 24 }}
              columnWrapperStyle={
                numColumns > 1 ? { justifyContent: "space-between" } : undefined
              }
              ListEmptyComponent={
                <View style={styles.emptyState}>
                  <Text style={styles.emptyStateText}>
                    {favoritesMode 
                      ? "Немає улюблених оголошень" 
                      : "Не знайдено оголошень за вашими критеріями"
                    }
                  </Text>
                </View>
              }
            />
          </View>

          {/* Мобільні фільтри */}
          {!isWide && showFilters && (
            <Animated.View
              style={[
                styles.mobileFilterWrapper,
                {
                  transform: [
                    {
                      translateY: slideAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1000, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.mobileFilterBox}>
                <FilterSidebar
                  filters={filters}
                  setFilters={handleSetFilters}
                  currency={currency}
                  formatPrice={formatPrice}
                  data={propertiesData}
                />
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setShowFilters(false)}
                >
                  <Text style={styles.closeText}>Закрити</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          )}

          {/* Профільна панель справа (тільки для десктопу) */}
          {isWide && profilePanelOpen && (
            <View style={[styles.profileSidebar, { flex: 0.15 }]}>
              <ProfilePanel
                isOpen={profilePanelOpen}
                onClose={() => setProfilePanelOpen(false)}
                onUserUpdate={handleUserUpdate}
                onLogout={handleLogout}
                currentUser={currentUser}
                formatPrice={formatPrice}
                currency={currency}
              />
            </View>
          )}
        </View>
      </KeyboardAvoidingView>

      {/* Профільна панель для мобільних */}
      {!isWide && profilePanelOpen && (
        <ProfilePanel
          isOpen={profilePanelOpen}
          onClose={() => setProfilePanelOpen(false)}
          onUserUpdate={handleUserUpdate}
          onLogout={handleLogout}
          currentUser={currentUser}
          formatPrice={formatPrice}
          currency={currency}
        />
      )}
    </SafeAreaView>
  );
}

// Стилі залишаються такими ж як у попередній версії
const styles = StyleSheet.create({
  // ... (стилі з попередньої версії)
  header: {
    height: 70,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  logo: { width: 36, height: 36 },
  brand: { fontSize: 18, fontWeight: "700", color: "#111" },
  headerCenter: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    maxWidth: 520,
  },
  filterButton: {
    borderWidth: 1,
    borderColor: "#ff9900",
    borderRadius: 24,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  filterButtonText: { color: "#ff9900", fontWeight: "600" },
  searchInput: {
    flex: 1,
    height: 36,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 24,
    paddingHorizontal: 12,
    backgroundColor: "#fafafa",
  },
  headerRight: { 
    flexDirection: "row", 
    alignItems: "center", 
    gap: 10 
  },
  heartButton: {
    marginTop: 4,
  },
  heartIcon: { 
    width: 26, 
    height: 26 
  },
  profileBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  userAvatarSmall: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#ff9900",
    alignItems: "center",
    justifyContent: "center",
  },
  userAvatarText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },

  mHeader: {
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    paddingHorizontal: 10,
    paddingTop: Platform.OS === "android" ? 20 : 40,
    paddingBottom: 8,
  },
  mTopRow: {
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  mBrandWrap: { flexDirection: "row", alignItems: "center", gap: 6 },
  mLogo: { width: 26, height: 26 },
  mBrand: { fontSize: 16, fontWeight: "700", color: "#111" },
  mBottomRow: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  mMenuBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: "#ddd",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  mMenuIcon: { fontSize: 18, fontWeight: "700", color: "#333" },
  mFilterBtn: {
    paddingHorizontal: 14,
    height: 40,
    borderRadius: 22, 
    borderWidth: 1.5,
    borderColor: "#ff9900",
    justifyContent: "center",
    alignItems: "center",
  },
  mFilterBtnText: { color: "#ff9900", fontWeight: "700", fontSize: 14 },
  mSearch: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 22,
    paddingHorizontal: 12,
    backgroundColor: "#fafafa",
  },
  page: {
    flex: 1,
    backgroundColor: "#f8f8f8",
    paddingBottom: 20,
    gap: 16,
  },
  sidebar: { 
    minWidth: 260, 
    maxWidth: 320,
    marginLeft: 16,
  },
  profileSidebar: {
    minWidth: 350,
    maxWidth: 400,
    marginRight: 16,
  },
  list: { 
    flex: 1, 
    marginTop: -12,
  },
  cardCol: { 
    flex: 1, 
    paddingHorizontal: 8, 
    paddingVertical: 8 
  },
  favoritesHeader: {
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  favoritesTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111",
    marginBottom: 4,
  },
  favoritesCount: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  noFavoritesText: {
    fontSize: 14,
    color: "#777",
    fontStyle: "italic",
    lineHeight: 20,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },

  // mobile filter overlay
  mobileFilterWrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    zIndex: 50,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  mobileFilterBox: {
    flex: 1,
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 28,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: -3 },
    shadowRadius: 10,
    elevation: 10,
  },
  closeButton: {
    backgroundColor: "#ff9900",
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 16,
    marginBottom: 20,
  },
  closeText: { 
    textAlign: "center", 
    color: "#fff", 
    fontWeight: "700", 
    fontSize: 16 
  },

  // mobile dropdown menu
  mobileMenuOverlay: {
    position: "absolute",
    left: 0, right: 0, top: 0, bottom: 0,
    zIndex: 60,
    backgroundColor: "rgba(0,0,0,0.25)",
    justifyContent: "flex-end",
  },
  mobileMenuSheet: {
    backgroundColor: "#fff",
    padding: 16,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  mobileMenuItem: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  logoutMobile: {
    borderBottomWidth: 0,
    marginTop: 8,
  },
  mobileMenuText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  mobileMenuTextLogout: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ff4444",
  },
});