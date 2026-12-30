
import React, { useState, useCallback } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

const PRODUCT_KEY = '@mobile_warehouse_products';
const TRANSACTION_KEY = '@mobile_warehouse_transactions';

export default function HomeScreen() {
  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const loadDashboardData = async () => {
    try {
      const storedProducts = await AsyncStorage.getItem(PRODUCT_KEY);
      const storedTransactions = await AsyncStorage.getItem(TRANSACTION_KEY);

      setProducts(
        storedProducts ? JSON.parse(storedProducts) : []
      );

      setTransactions(
        storedTransactions ? JSON.parse(storedTransactions) : []
      );
    } catch (error) {
      console.log('Gagal memuat data dashboard:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
    }, [])
  );

  // PERHITUNGAN DASHBOARD
  const totalBarang = products.length;

  const totalStok = products.reduce(
    (total, item) => total + Number(item.stock || 0),
    0
  );

  const totalMasuk = transactions.filter(
    item => item.type === 'Masuk'
  ).length;

  const totalKeluar = transactions.filter(
    item => item.type === 'Keluar'
  ).length;

  const handleNotification = () => {
    Alert.alert(
      'Notifikasi',
      'Belum ada notifikasi baru.'
    );
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.smallText}>
            PT_202413002
          </Text>
          <Text style={styles.title}>
            Dashboard
          </Text>
        </View>

        <Pressable
          style={styles.notification}
          onPress={handleNotification}
        >
          <Text style={styles.notificationIcon}>
            🔔
          </Text>
        </Pressable>
      </View>

      <View style={styles.welcomeCard}>
        <Text style={styles.welcome}>
          Halo, Agustin! 👋
        </Text>

        <Text style={styles.welcomeDescription}>
          Selamat datang di Mobile Warehouse
          Management System.
        </Text>

        <Text style={styles.welcomeDescription}>
          NIM 202413002 • Sistem Informasi
        </Text>
      </View>

      <Text style={styles.sectionTitle}>
        Ringkasan Gudang
      </Text>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statIcon}>📦</Text>
          <Text style={styles.statNumber}>
            {totalBarang}
          </Text>
          <Text style={styles.statLabel}>
            Total Barang
          </Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statIcon}>📊</Text>
          <Text style={styles.statNumber}>
            {totalStok}
          </Text>
          <Text style={styles.statLabel}>
            Total Stok
          </Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statIcon}>📥</Text>
          <Text style={styles.statNumber}>
            {totalMasuk}
          </Text>
          <Text style={styles.statLabel}>
            Barang Masuk
          </Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statIcon}>📤</Text>
          <Text style={styles.statNumber}>
            {totalKeluar}
          </Text>
          <Text style={styles.statLabel}>
            Barang Keluar
          </Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>
        Menu Utama
      </Text>

      <View style={styles.menuContainer}>
        <Pressable style={styles.menuCard}>
          <Text style={styles.menuIcon}>📦</Text>
          <View>
            <Text style={styles.menuTitle}>Data Barang</Text>
            <Text style={styles.menuDescription}>
              Kelola data barang gudang
            </Text>
          </View>
        </Pressable>

        <Pressable style={styles.menuCard}>
          <Text style={styles.menuIcon}>🔄</Text>
          <View>
            <Text style={styles.menuTitle}>Transaksi</Text>
            <Text style={styles.menuDescription}>
              Kelola barang masuk dan keluar
            </Text>
          </View>
        </Pressable>

        <Pressable style={styles.menuCard}>
          <Text style={styles.menuIcon}>🕘</Text>
          <View>
            <Text style={styles.menuTitle}>Riwayat</Text>
            <Text style={styles.menuDescription}>
              Lihat riwayat transaksi
            </Text>
          </View>
        </Pressable>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>
          Informasi
        </Text>

        <Text style={styles.infoText}>
          Gunakan aplikasi ini untuk mengelola
          data barang dan aktivitas gudang
          secara lebih terstruktur.
        </Text>
      </View>

      <Text style={styles.footer}>
        Mobile Warehouse Management System
      </Text>

      <Text style={styles.version}>
        Modul 2 • React Native + Expo
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f4fc',
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 55,
    marginBottom: 20,
  },
  smallText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#7e57c2',
    letterSpacing: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#3a2a5c',
    marginTop: 3,
  },
  notification: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationIcon: {
    fontSize: 20,
  },
  welcomeCard: {
    backgroundColor: '#7e57c2',
    borderRadius: 18,
    padding: 22,
    marginBottom: 25,
  },
  welcome: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 8,
  },
  welcomeDescription: {
    color: '#efe9fa',
    fontSize: 13,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#3a2a5c',
    marginBottom: 14,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  statCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 15,
    paddingVertical: 20,
    alignItems: 'center',
    marginBottom: 12,
  },
  statIcon: {
    fontSize: 24,
    marginBottom: 6,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: '#7e57c2',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
    textAlign: 'center',
  },
  menuContainer: {
    marginBottom: 20,
  },
  menuCard: {
    backgroundColor: '#ffffff',
    borderRadius: 15,
    padding: 17,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    fontSize: 27,
    marginRight: 15,
  },
  menuTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#3a2a5c',
  },
  menuDescription: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 3,
  },
  infoCard: {
    backgroundColor: '#ffffff',
    borderRadius: 15,
    padding: 18,
    marginBottom: 25,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#3a2a5c',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 20,
  },
  footer: {
    textAlign: 'center',
    color: '#7b8794',
    fontSize: 12,
  },
  version: {
    textAlign: 'center',
    color: '#a0a9b2',
    fontSize: 11,
    marginTop: 5,
    marginBottom: 30,
  },
});
