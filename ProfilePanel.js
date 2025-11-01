import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
  Platform,
  Dimensions,
} from "react-native";
import PropertyCard from "./PropertyCard";
import propertiesData from "../data/properties.json";

// Dimensions має бути імпортований з react-native, а не require
const { width } = Dimensions.get("window");
const isMobile = width < 900;

export default function ProfilePanel({ 
  isOpen, 
  onClose, 
  formatPrice, 
  currency,
  currentUser,
  onUserUpdate,
  onLogout
}) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: ""
  });
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [loading, setLoading] = useState(false);

  // Завантажуємо дані при відкритті
  useEffect(() => {
    if (isOpen) {
      loadRecentlyViewed();
      if (currentUser) {
        setIsLogin(false);
      }
    }
  }, [isOpen, currentUser]);

  const loadRecentlyViewed = async () => {
    try {
      const recent = propertiesData.slice(0, 3);
      setRecentlyViewed(recent);
    } catch (error) {
      console.log("Error loading recently viewed");
    }
  };

  // Функція для збереження користувачів
  const saveUsers = async (users) => {
    try {
      // У реальному додатку тут був би запит до API
      // Для демо просто зберігаємо в localStorage
      if (Platform.OS === 'web') {
        localStorage.setItem('ml_estate_users', JSON.stringify(users));
      }
    } catch (error) {
      console.error("Error saving users:", error);
    }
  };

  // Функція для завантаження користувачів
  const loadUsers = async () => {
    try {
      if (Platform.OS === 'web') {
        const stored = localStorage.getItem('ml_estate_users');
        return stored ? JSON.parse(stored) : [];
      }
      return [];
    } catch (error) {
      console.error("Error loading users:", error);
      return [];
    }
  };

  // Проста хеш-функція для паролів (для демо)
  const hashPassword = (password) => {
    return btoa(password); // У реальному додатку використовуйте bcrypt
  };

  const handleLogin = async () => {
    if (!formData.email || !formData.password) {
      Alert.alert("Помилка", "Будь ласка, введіть email та пароль");
      return;
    }

    setLoading(true);
    try {
      const users = await loadUsers();
      const user = users.find(u => 
        u.email === formData.email && 
        u.password === hashPassword(formData.password)
      );

      if (user) {
        const { password, ...userWithoutPassword } = user;
        onUserUpdate(userWithoutPassword);
        setFormData({ name: "", email: "", phone: "", password: "" });
        setIsLogin(false);
        Alert.alert("Успіх", "Вхід виконано успішно!");
      } else {
        Alert.alert("Помилка", "Невірний email або пароль");
      }
    } catch (error) {
      Alert.alert("Помилка", "Сталася помилка при вході");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!formData.name || !formData.email || !formData.password) {
      Alert.alert("Помилка", "Будь ласка, заповніть всі обов'язкові поля");
      return;
    }

    if (formData.password.length < 6) {
      Alert.alert("Помилка", "Пароль має містити щонайменше 6 символів");
      return;
    }

    setLoading(true);
    try {
      const users = await loadUsers();
      
      // Перевіряємо чи email вже існує
      const existingUser = users.find(u => u.email === formData.email);
      if (existingUser) {
        Alert.alert("Помилка", "Користувач з таким email вже існує");
        return;
      }

      const newUser = {
        id: Date.now(),
        name: formData.name,
        email: formData.email,
        phone: formData.phone || "",
        password: hashPassword(formData.password),
        createdAt: new Date().toISOString()
      };

      const updatedUsers = [...users, newUser];
      await saveUsers(updatedUsers);

      const { password, ...userWithoutPassword } = newUser;
      onUserUpdate(userWithoutPassword);
      setFormData({ name: "", email: "", phone: "", password: "" });
      setIsLogin(false);
      Alert.alert("Успіх", "Реєстрація успішна! 🎉");
    } catch (error) {
      Alert.alert("Помилка", "Сталася помилка при реєстрації");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    onLogout();
    setIsLogin(true);
    setFormData({ name: "", email: "", phone: "", password: "" });
    Alert.alert("Вихід", "Ви вийшли з акаунту");
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (!isOpen) return null;

  return (
    <View style={[
      styles.container,
      isMobile ? styles.mobileContainer : styles.desktopContainer
    ]}>
      {/* Хедер */}
      <View style={styles.header}>
        <Text style={styles.title}>
          {currentUser ? "Особистий кабінет" : (isLogin ? "Вхід" : "Реєстрація")}
        </Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {currentUser ? (
          // Профіль користувача
          <View style={styles.profileSection}>
            <View style={styles.userInfo}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {currentUser.name.split(' ').map(n => n[0]).join('')}
                </Text>
              </View>
              <Text style={styles.userName}>{currentUser.name}</Text>
              <Text style={styles.userEmail}>{currentUser.email}</Text>
              {currentUser.phone && (
                <Text style={styles.userPhone}>{currentUser.phone}</Text>
              )}
              <Text style={styles.userSince}>
                Користувач з {new Date(currentUser.createdAt).toLocaleDateString('uk-UA')}
              </Text>
            </View>

            <TouchableOpacity 
              style={styles.logoutButton}
              onPress={handleLogout}
              disabled={loading}
            >
              <Text style={styles.logoutText}>
                {loading ? "Завантаження..." : "Вийти"}
              </Text>
            </TouchableOpacity>

            {/* Останні переглянуті */}
            {recentlyViewed.length > 0 && (
              <View style={styles.recentSection}>
                <Text style={styles.sectionTitle}>Останні переглянуті</Text>
                {recentlyViewed.map(property => (
                  <View key={property.id} style={styles.recentCard}>
                    <PropertyCard
                      property={property}
                      currency={currency}
                      formatPrice={formatPrice}
                      onPress={() => {}}
                    />
                  </View>
                ))}
              </View>
            )}
          </View>
        ) : (
          // Форма входу/реєстрації
          <View style={styles.authSection}>
            {/* Перемикач входу/реєстрації */}
            <View style={styles.toggleContainer}>
              <TouchableOpacity
                style={[styles.toggleButton, isLogin && styles.toggleActive]}
                onPress={() => setIsLogin(true)}
                disabled={loading}
              >
                <Text style={[styles.toggleText, isLogin && styles.toggleTextActive]}>
                  Вхід
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleButton, !isLogin && styles.toggleActive]}
                onPress={() => setIsLogin(false)}
                disabled={loading}
              >
                <Text style={[styles.toggleText, !isLogin && styles.toggleTextActive]}>
                  Реєстрація
                </Text>
              </TouchableOpacity>
            </View>

            {/* Форма */}
            {!isLogin && (
              <TextInput
                style={styles.input}
                placeholder="Ім'я та прізвище *"
                value={formData.name}
                onChangeText={(text) => handleInputChange('name', text)}
                editable={!loading}
              />
            )}

            <TextInput
              style={styles.input}
              placeholder="Електронна пошта *"
              keyboardType="email-address"
              autoCapitalize="none"
              value={formData.email}
              onChangeText={(text) => handleInputChange('email', text)}
              editable={!loading}
            />

            {!isLogin && (
              <TextInput
                style={styles.input}
                placeholder="Номер телефону (необов'язково)"
                keyboardType="phone-pad"
                value={formData.phone}
                onChangeText={(text) => handleInputChange('phone', text)}
                editable={!loading}
              />
            )}

            <TextInput
              style={styles.input}
              placeholder="Пароль *"
              secureTextEntry
              value={formData.password}
              onChangeText={(text) => handleInputChange('password', text)}
              editable={!loading}
            />

            {!isLogin && (
              <Text style={styles.passwordHint}>
                Пароль має містити щонайменше 6 символів
              </Text>
            )}

            <TouchableOpacity
              style={[styles.submitButton, loading && styles.submitButtonDisabled]}
              onPress={isLogin ? handleLogin : handleRegister}
              disabled={loading}
            >
              <Text style={styles.submitText}>
                {loading ? "Завантаження..." : (isLogin ? "Увійти" : "Зареєструватися")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.switchAuth}
              onPress={() => setIsLogin(!isLogin)}
              disabled={loading}
            >
              <Text style={styles.switchText}>
                {isLogin ? "Ще не маєте акаунту? " : "Вже маєте акаунт? "}
                <Text style={styles.switchLink}>
                  {isLogin ? "Зареєструватися" : "Увійти"}
                </Text>
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

// Стилі
const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    borderLeftWidth: 1,
    borderLeftColor: "#eee",
  },
  desktopContainer: {
    width: 380,
    height: "100%",
  },
  mobileContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111",
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
  },
  closeText: {
    fontSize: 16,
    color: "#666",
    fontWeight: "bold",
  },
  content: {
    flex: 1,
    padding: 20,
  },
  // Стилі для профілю
  profileSection: {
    flex: 1,
  },
  userInfo: {
    alignItems: "center",
    marginBottom: 24,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#ff9900",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
  },
  userName: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111",
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: "#666",
    marginBottom: 2,
  },
  userPhone: {
    fontSize: 14,
    color: "#666",
    marginBottom: 2,
  },
  userSince: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
  },
  logoutButton: {
    backgroundColor: "#f8f8f8",
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    marginBottom: 24,
  },
  logoutText: {
    color: "#ff4444",
    fontWeight: "600",
  },
  recentSection: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111",
    marginBottom: 12,
  },
  recentCard: {
    marginBottom: 12,
  },
  // Стилі для авторизації
  authSection: {
    flex: 1,
  },
  toggleContainer: {
    flexDirection: "row",
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    padding: 4,
    marginBottom: 20,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: "center",
  },
  toggleActive: {
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  toggleTextActive: {
    color: "#ff9900",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 12,
    backgroundColor: "#fafafa",
  },
  passwordHint: {
    fontSize: 12,
    color: "#666",
    marginBottom: 12,
    marginTop: -8,
  },
  submitButton: {
    backgroundColor: "#ff9900",
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 8,
    marginBottom: 16,
  },
  submitButtonDisabled: {
    backgroundColor: "#ccc",
  },
  submitText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  switchAuth: {
    alignItems: "center",
  },
  switchText: {
    color: "#666",
    fontSize: 14,
  },
  switchLink: {
    color: "#ff9900",
    fontWeight: "600",
  },
});