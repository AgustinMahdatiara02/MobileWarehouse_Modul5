
import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';

export default function ProfileScreen({ onLogout }) {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            A
          </Text>
        </View>

        <Text style={styles.name}>
          Agustin Mahdatiara
        </Text>

        <Text style={styles.nim}>
          202413002
        </Text>

        <Text style={styles.prodi}>
          Sistem Informasi
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Informasi Akun
        </Text>

        <View style={styles.row}>
          <Text style={styles.label}>Nama</Text>
          <Text style={styles.value}>
            Agustin Mahdatiara
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>NIM</Text>
          <Text style={styles.value}>
            202413002
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Program Studi</Text>
          <Text style={styles.value}>
            Sistem Informasi
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Tentang Aplikasi
        </Text>

        <Text style={styles.description}>
          Mobile Warehouse Management System
          merupakan aplikasi pembelajaran
          React Native yang dikembangkan
          secara bertahap.
        </Text>
      </View>

      {/* Tombol Logout */}
      <Pressable
        style={styles.logoutButton}
        onPress={onLogout}
      >
        <Text style={styles.logoutText}>
          Logout
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f4fc',
  },

  profileHeader: {
    alignItems: 'center',
    paddingVertical: 30,
  },

  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#7e57c2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },

  avatarText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#ffffff',
  },

  name: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#3a2a5c',
  },

  nim: {
    fontSize: 14,
    color: '#777777',
    marginTop: 5,
  },

  prodi: {
    fontSize: 14,
    color: '#777777',
    marginTop: 3,
  },

  card: {
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginBottom: 15,
    padding: 18,
    borderRadius: 12,
    elevation: 2,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#3a2a5c',
    marginBottom: 15,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },

  label: {
    fontSize: 14,
    color: '#777777',
  },

  value: {
    fontSize: 14,
    color: '#3a2a5c',
    fontWeight: '500',
  },

  description: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 22,
  },

  logoutButton: {
    backgroundColor: '#7e57c2',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 5,
    marginBottom: 30,
  },

  logoutText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
