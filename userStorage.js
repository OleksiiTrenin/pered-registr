// src/utils/userStorage.js

// Для веб-версії використовуємо localStorage, для мобільної - AsyncStorage
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  USERS: 'ml_estate_users',
  CURRENT_USER: 'ml_estate_current_user',
  FAVORITES: 'ml_estate_favorites'
};

// Функція для збереження даних
export const saveData = async (key, data) => {
  try {
    const dataString = JSON.stringify(data);
    if (Platform.OS === 'web') {
      localStorage.setItem(key, dataString);
    } else {
      await AsyncStorage.setItem(key, dataString);
    }
    return true;
  } catch (error) {
    console.error('Error saving data:', error);
    return false;
  }
};

// Функція для завантаження даних
export const loadData = async (key) => {
  try {
    let data;
    if (Platform.OS === 'web') {
      data = localStorage.getItem(key);
    } else {
      data = await AsyncStorage.getItem(key);
    }
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error loading data:', error);
    return null;
  }
};

// Функції для користувачів
export const saveUsers = async (users) => {
  return await saveData(STORAGE_KEYS.USERS, users);
};

export const loadUsers = async () => {
  const users = await loadData(STORAGE_KEYS.USERS);
  return users || [];
};

// Функції для поточного користувача
export const saveCurrentUser = async (user) => {
  return await saveData(STORAGE_KEYS.CURRENT_USER, user);
};

export const loadCurrentUser = async () => {
  return await loadData(STORAGE_KEYS.CURRENT_USER);
};

export const removeCurrentUser = async () => {
  try {
    if (Platform.OS === 'web') {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    } else {
      await AsyncStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
    return true;
  } catch (error) {
    console.error('Error removing current user:', error);
    return false;
  }
};

// Функції для улюблених
export const saveFavorites = async (favorites) => {
  return await saveData(STORAGE_KEYS.FAVORITES, Array.from(favorites));
};

export const loadFavorites = async () => {
  const favorites = await loadData(STORAGE_KEYS.FAVORITES);
  return favorites ? new Set(favorites) : new Set();
};