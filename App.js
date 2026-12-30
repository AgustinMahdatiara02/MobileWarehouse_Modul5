
import React, { useState, useEffect } from 'react';

import {
  Text,
  View,
  ActivityIndicator,
  Alert,
  Pressable,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  NavigationContainer,
} from '@react-navigation/native';

import {
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';

import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';

import HomeScreen from './screens/HomeScreen';
import ProductScreen from './screens/ProductScreen';
import TransactionScreen from './screens/TransactionScreen';
import ProfileScreen from './screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const LOGIN_KEY = '@student_app_logged_in';
const USER_KEY = '@student_app_user';

// =====================================
// BOTTOM TAB NAVIGATION
// =====================================

function MainNavigator({ onLogout, user }) {

  return (
    <NavigationContainer>

      <Tab.Navigator
        screenOptions={{
          headerShown: false,

          tabBarStyle: {
            height: 70,
            paddingTop: 2,
            paddingBottom: 10,
          },

          tabBarActiveTintColor: '#7e57c2',
          tabBarInactiveTintColor: '#8a949e',

          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '700',
          },
        }}
      >

        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{
            tabBarLabel: 'Home',

            tabBarIcon: () => (
              <Text style={{ fontSize: 20 }}>
                🏠
              </Text>
            ),
          }}
        />

        <Tab.Screen
          name="Barang"
          component={ProductScreen}
          options={{
            tabBarLabel: 'Barang',

            tabBarIcon: () => (
              <Text style={{ fontSize: 20 }}>
                📦
              </Text>
            ),
          }}
        />

        <Tab.Screen
          name="Transaksi"
          component={TransactionScreen}
          options={{
            tabBarLabel: 'Transaksi',

            tabBarIcon: () => (
              <Text style={{ fontSize: 20 }}>
                🔄
              </Text>
            ),
          }}
        />

        <Tab.Screen
          name="Profil"
          options={{
            tabBarLabel: 'Profil',

            tabBarIcon: () => (
              <Text style={{ fontSize: 20 }}>
                👤
              </Text>
            ),
          }}
        >
          {props => (
            <ProfileScreen
              {...props}
              user={user}
              onLogout={onLogout}
            />
          )}
        </Tab.Screen>

      </Tab.Navigator>

    </NavigationContainer>
  );

}

// =====================================
// MAIN APP
// =====================================

export default function App() {

  const [isLoggedIn, setIsLoggedIn] =
    useState(false);

  const [showRegister, setShowRegister] =
    useState(false);

  const [user, setUser] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  // =====================================
  // CHECK LOGIN STATUS
  // =====================================

  useEffect(() => {
    checkLogin();
  }, []);

  const checkLogin = async () => {

    try {

      const status =
        await AsyncStorage.getItem(LOGIN_KEY);

      const storedUser =
        await AsyncStorage.getItem(USER_KEY);

      if (status === 'true' && storedUser) {

        setUser(JSON.parse(storedUser));

        setIsLoggedIn(true);

      }

    } catch (error) {

      console.log('Check Login Error:', error);

    } finally {

      setLoading(false);

    }

  };

  // =====================================
  // HANDLE LOGIN
  // =====================================

  const handleLogin = async (loggedUser) => {

    try {

      await AsyncStorage.setItem(
        LOGIN_KEY,
        'true'
      );

      setUser(loggedUser);

      setIsLoggedIn(true);

      setShowRegister(false);

    } catch (error) {

      Alert.alert(
        'Error',
        'Gagal menyimpan status login.'
      );

    }

  };

  // =====================================
  // HANDLE REGISTER
  // =====================================

  const handleRegisterSuccess = () => {

    setShowRegister(false);

  };

  // =====================================
  // HANDLE LOGOUT
  // =====================================

  const handleLogout = () => {

    Alert.alert(
      'Konfirmasi Logout',
      'Apakah kamu yakin ingin keluar dari aplikasi?',
      [
        {
          text: 'Batal',
          style: 'cancel',
        },
        {
          text: 'Logout',
          onPress: async () => {

            try {

              await AsyncStorage.removeItem(LOGIN_KEY);

              setIsLoggedIn(false);

              setShowRegister(false);

              setUser(null);

            } catch (error) {

              Alert.alert(
                'Error',
                'Gagal logout.'
              );

            }

          },
        },
      ]
    );

  };

  // =====================================
  // LOADING SCREEN
  // =====================================

  if (loading) {

    return (

      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#f5f7fb',
        }}
      >

        <ActivityIndicator
          size="large"
          color="#7e57c2"
        />

        <Text
          style={{
            marginTop: 10,
            color: '#7e57c2',
            fontWeight: '700',
          }}
        >
          Memuat Aplikasi...
        </Text>

      </View>

    );

  }

  // =====================================
  // REGISTER SCREEN
  // =====================================

  if (!isLoggedIn && showRegister) {

    return (

      <RegisterScreen

        onRegisterSuccess={
          handleRegisterSuccess
        }

        onBackToLogin={() =>
          setShowRegister(false)
        }

      />

    );

  }

  // =====================================
  // LOGIN SCREEN
  // =====================================

  if (!isLoggedIn) {

    return (

      <LoginScreen

        onLogin={handleLogin}

        onRegister={() =>
          setShowRegister(true)
        }

      />

    );

  }

  // =====================================
  // MAIN APPLICATION
  // =====================================

  return (

    <MainNavigator

      user={user}

      onLogout={handleLogout}

    />

  );

}
