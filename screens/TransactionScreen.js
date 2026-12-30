import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  Modal,
  TextInput,
  Alert,
  ScrollView,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

const PRODUCT_KEY = '@mobile_warehouse_products';
const TRANSACTION_KEY = '@mobile_warehouse_transactions';

export default function TransactionScreen() {

  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);

  const [transactionType, setTransactionType] = useState('Masuk');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState('');

  // FINAL CHALLENGE
  const [historyFilter, setHistoryFilter] = useState('Semua');
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  // MEMBACA DATA DARI ASYNC STORAGE
  const loadData = async () => {
    try {
      const productData =
        await AsyncStorage.getItem(PRODUCT_KEY);

      const transactionData =
        await AsyncStorage.getItem(TRANSACTION_KEY);

      if (productData) {
        setProducts(JSON.parse(productData));
      }

      if (transactionData) {
        setTransactions(JSON.parse(transactionData));
      }

    } catch (error) {
      console.log(error);
    }
  };

  // MENYIMPAN DATA BARANG
  const saveProducts = async (data) => {
    await AsyncStorage.setItem(
      PRODUCT_KEY,
      JSON.stringify(data)
    );
  };

  // MENYIMPAN RIWAYAT TRANSAKSI
  const saveTransactions = async (data) => {
    await AsyncStorage.setItem(
      TRANSACTION_KEY,
      JSON.stringify(data)
    );
  };

  // MEMBUKA FORM TRANSAKSI
  const handleOpenTransaction = (type) => {
    setTransactionType(type);
    setSelectedProduct(null);
    setQuantity('');
    setModalVisible(true);
  };

  // PROSES TRANSAKSI BARANG
  const handleTransaction = async () => {

    if (!selectedProduct) {
      Alert.alert(
        'Validasi',
        'Pilih barang terlebih dahulu.'
      );
      return;
    }

    if (quantity.trim() === '') {
      Alert.alert(
        'Validasi',
        'Jumlah wajib diisi.'
      );
      return;
    }

    const qty = Number(quantity);

    if (
      isNaN(qty) ||
      qty <= 0 ||
      !Number.isInteger(qty)
    ) {
      Alert.alert(
        'Validasi',
        'Jumlah harus berupa bilangan bulat lebih dari 0.'
      );
      return;
    }

    const currentStock = Number(selectedProduct.stock || 0);

    // VALIDASI STOK TIDAK CUKUP
    if (
      transactionType === 'Keluar' &&
      qty > currentStock
    ) {
      Alert.alert(
        'Stok Tidak Cukup',
        `Stok tersedia hanya ${currentStock}.`
      );
      return;
    }

    // MEMPERBARUI STOK BARANG
    const updatedProducts = products.map((product) => {

      if (product.id === selectedProduct.id) {

        return {
          ...product,
          stock:
            transactionType === 'Masuk'
              ? Number(product.stock || 0) + qty
              : Number(product.stock || 0) - qty,
        };

      }

      return product;
    });

    // DATA TRANSAKSI BARU
    const newTransaction = {

      id: Date.now().toString(),

      type: transactionType,

      productId: selectedProduct.id,

      productCode: selectedProduct.code,

      productName: selectedProduct.name,

      quantity: qty,

      // TANGGAL TERSTRUKTUR
      date: new Date().toISOString(),

    };

    const updatedTransactions = [
      newTransaction,
      ...transactions,
    ];

    try {

      await saveProducts(updatedProducts);
      await saveTransactions(updatedTransactions);

      setProducts(updatedProducts);
      setTransactions(updatedTransactions);

      setModalVisible(false);
      setSelectedProduct(null);
      setQuantity('');

      Alert.alert(
        'Berhasil',
        `Transaksi barang ${transactionType.toLowerCase()} berhasil disimpan.`
      );

    } catch (error) {

      console.log(error);

      Alert.alert(
        'Error',
        'Transaksi gagal disimpan.'
      );

    }
  };

  // FORMAT TANGGAL TRANSAKSI
  const formatDate = (date) => {

    if (!date) {
      return '-';
    }

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  };

  // FILTER DAN PENCARIAN RIWAYAT
  const filteredTransactions = transactions.filter((item) => {

    const matchesFilter =
      historyFilter === 'Semua' ||
      item.type === historyFilter;

    const keyword = searchText.toLowerCase().trim();

    const matchesSearch =
      (item.productCode || '')
        .toLowerCase()
        .includes(keyword) ||

      (item.productName || '')
        .toLowerCase()
        .includes(keyword);

    return matchesFilter && matchesSearch;

  });

  // MENAMPILKAN RIWAYAT TRANSAKSI
  const renderTransaction = ({ item }) => (

    <View style={styles.transactionCard}>

      <View style={styles.transactionHeader}>

        <View>

          <Text style={styles.transactionCode}>
            {item.productCode}
          </Text>

          <Text style={styles.transactionName}>
            {item.productName}
          </Text>

        </View>

        <View
          style={[
            styles.typeBadge,
            item.type === 'Masuk'
              ? styles.inBadge
              : styles.outBadge,
          ]}
        >

          <Text
            style={[
              styles.typeText,
              item.type === 'Masuk'
                ? styles.inText
                : styles.outText,
            ]}
          >
            {item.type}
          </Text>

        </View>

      </View>

      <View style={styles.transactionInfo}>

        <Text style={styles.dateText}>
          {formatDate(item.date)}
        </Text>

        <Text style={styles.quantityText}>
          {item.type === 'Masuk' ? '+' : '-'}
          {item.quantity}
        </Text>

      </View>

    </View>

  );

  return (

    <View style={styles.container}>

      <Text style={styles.title}>
        Transaksi
      </Text>

      <Text style={styles.subtitle}>
        Kelola barang masuk dan keluar
      </Text>

      {/* TOMBOL TRANSAKSI */}

      <View style={styles.actionRow}>

        <Pressable
          style={styles.inButton}
          onPress={() =>
            handleOpenTransaction('Masuk')
          }
        >

          <Text style={styles.actionIcon}>
            ↓
          </Text>

          <Text style={styles.actionTitle}>
            Barang Masuk
          </Text>

          <Text style={styles.actionSubtitle}>
            Tambah stok
          </Text>

        </Pressable>

        <Pressable
          style={styles.outButton}
          onPress={() =>
            handleOpenTransaction('Keluar')
          }
        >

          <Text style={styles.actionIcon}>
            ↑
          </Text>

          <Text style={styles.actionTitle}>
            Barang Keluar
          </Text>

          <Text style={styles.actionSubtitle}>
            Kurangi stok
          </Text>

        </Pressable>

      </View>

      {/* RIWAYAT TRANSAKSI */}

      <Text style={styles.historyTitle}>
        Riwayat Transaksi
      </Text>

      {/* PENCARIAN BARANG */}

      <TextInput
        style={styles.searchInput}
        placeholder="Cari kode atau nama barang..."
        placeholderTextColor="#9b8bb5"
        value={searchText}
        onChangeText={setSearchText}
      />

      {/* FILTER TRANSAKSI */}

      <View style={styles.filterContainer}>

        {['Semua', 'Masuk', 'Keluar'].map((filter) => (

          <Pressable
            key={filter}
            style={[
              styles.filterButton,
              historyFilter === filter &&
              styles.filterButtonActive,
            ]}
            onPress={() => setHistoryFilter(filter)}
          >

            <Text
              style={[
                styles.filterText,
                historyFilter === filter &&
                styles.filterTextActive,
              ]}
            >
              {filter}
            </Text>

          </Pressable>

        ))}

      </View>

      <Text style={styles.resultText}>
        {filteredTransactions.length} transaksi ditemukan
      </Text>

      {/* DAFTAR RIWAYAT */}

      <FlatList
        data={filteredTransactions}
        keyExtractor={(item) => item.id}
        renderItem={renderTransaction}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"

        ListEmptyComponent={

          <View style={styles.empty}>

            <Text style={styles.emptyIcon}>
              🔄
            </Text>

            <Text style={styles.emptyTitle}>
              Tidak Ada Transaksi
            </Text>

            <Text style={styles.emptyText}>
              Data transaksi yang dicari tidak ditemukan.
            </Text>

          </View>

        }

      />

      {/* MODAL FORM TRANSAKSI */}

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() =>
          setModalVisible(false)
        }
      >

        <View style={styles.modalOverlay}>

          <View style={styles.modalContainer}>

            <ScrollView
              showsVerticalScrollIndicator={false}
            >

              <View style={styles.modalHeader}>

                <Text style={styles.modalTitle}>
                  Barang {transactionType}
                </Text>

                <Pressable
                  onPress={() =>
                    setModalVisible(false)
                  }
                >

                  <Text style={styles.close}>
                    ✕
                  </Text>

                </Pressable>

              </View>

              <Text style={styles.label}>
                Pilih Barang
              </Text>

              {/* PILIH BARANG */}

              {products.map((product) => (

                <Pressable
                  key={product.id}
                  onPress={() =>
                    setSelectedProduct(product)
                  }
                  style={[
                    styles.productOption,
                    selectedProduct?.id === product.id &&
                    styles.productOptionActive,
                  ]}
                >

                  <View>

                    <Text style={styles.optionCode}>
                      {product.code}
                    </Text>

                    <Text style={styles.optionName}>
                      {product.name}
                    </Text>

                  </View>

                  <Text style={styles.optionStock}>
                    Stok: {product.stock}
                  </Text>

                </Pressable>

              ))}

              <Text style={styles.label}>
                Jumlah
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Masukkan jumlah"
                keyboardType="numeric"
                value={quantity}
                onChangeText={setQuantity}
              />

              {/* SIMPAN TRANSAKSI */}

              <Pressable
                style={styles.saveButton}
                onPress={handleTransaction}
              >

                <Text style={styles.saveText}>
                  Simpan Transaksi
                </Text>

              </Pressable>

              <Pressable
                style={styles.cancelButton}
                onPress={() =>
                  setModalVisible(false)
                }
              >

                <Text style={styles.cancelText}>
                  Batal
                </Text>

              </Pressable>

            </ScrollView>

          </View>

        </View>

      </Modal>

    </View>

  );

}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#f7f4fc',
    paddingHorizontal: 16,
    paddingTop: 55,
  },

  title: {
    fontSize: 25,
    fontWeight: '800',
    color: '#3a2a5c',
  },

  subtitle: {
    color: '#8b7ba8',
    fontSize: 13,
    marginTop: 4,
    marginBottom: 20,
  },

  actionRow: {
    flexDirection: 'row',
    marginBottom: 25,
  },

  inButton: {
    flex: 1,
    backgroundColor: '#e5f5e9',
    borderRadius: 15,
    padding: 16,
    marginRight: 6,
  },

  outButton: {
    flex: 1,
    backgroundColor: '#fce8e8',
    borderRadius: 15,
    padding: 16,
    marginLeft: 6,
  },

  actionIcon: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 5,
  },

  actionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#3a2a5c',
  },

  actionSubtitle: {
    fontSize: 11,
    color: '#8b7ba8',
    marginTop: 3,
  },

  historyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#3a2a5c',
    marginBottom: 12,
  },

  // SEARCH RIWAYAT

  searchInput: {
    height: 46,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#ded3ef',
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 13,
    color: '#3a2a5c',
    marginBottom: 12,
  },

  // FILTER RIWAYAT

  filterContainer: {
    flexDirection: 'row',
    marginBottom: 10,
    gap: 10,
  },

  filterButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#efe9fa',
    alignItems: 'center',
  },

  filterButtonActive: {
    backgroundColor: '#7e57c2',
  },

  filterText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#7e57c2',
  },

  filterTextActive: {
    color: '#ffffff',
  },

  resultText: {
    fontSize: 11,
    color: '#8b7ba8',
    marginBottom: 10,
  },

  transactionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e5e0ed',
  },

  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  transactionCode: {
    fontSize: 11,
    color: '#7e57c2',
    fontWeight: '800',
  },

  transactionName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#3a2a5c',
    marginTop: 3,
  },

  typeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },

  inBadge: {
    backgroundColor: '#dcfce7',
  },

  outBadge: {
    backgroundColor: '#fee2e2',
  },

  typeText: {
    fontSize: 11,
    fontWeight: '800',
  },

  inText: {
    color: '#15803d',
  },

  outText: {
    color: '#dc2626',
  },

  transactionInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },

  dateText: {
    color: '#8b7ba8',
    fontSize: 11,
    flex: 1,
    marginRight: 8,
  },

  quantityText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#3a2a5c',
  },

  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },

  emptyIcon: {
    fontSize: 45,
    marginBottom: 10,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#3a2a5c',
  },

  emptyText: {
    color: '#8b7ba8',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 5,
    lineHeight: 18,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },

  modalContainer: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 20,
    maxHeight: '90%',
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },

  modalTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#3a2a5c',
  },

  close: {
    fontSize: 22,
    color: '#8b7ba8',
  },

  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#3a2a5c',
    marginBottom: 8,
    marginTop: 10,
  },

  productOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 13,
    borderWidth: 1,
    borderColor: '#e5e0ed',
    borderRadius: 10,
    marginBottom: 8,
  },

  productOptionActive: {
    borderColor: '#7e57c2',
    backgroundColor: '#f3edfc',
  },

  optionCode: {
    fontSize: 11,
    color: '#7e57c2',
    fontWeight: '800',
  },

  optionName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#3a2a5c',
    marginTop: 3,
  },

  optionStock: {
    fontSize: 11,
    color: '#8b7ba8',
  },

  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#ded3ef',
    borderRadius: 10,
    paddingHorizontal: 14,
    color: '#3a2a5c',
  },

  saveButton: {
    height: 50,
    backgroundColor: '#7e57c2',
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },

  saveText: {
    color: '#ffffff',
    fontWeight: '800',
  },

  cancelButton: {
    height: 48,
    backgroundColor: '#efe9fa',
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },

  cancelText: {
    color: '#7e57c2',
    fontWeight: '700',
  },

});