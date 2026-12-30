import React, { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  Pressable,
  Alert,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@mobile_warehouse_products';

const initialProducts = [
  { id: '1', code: 'BRG001', name: 'Laptop Lenovo', category: 'Elektronik', stock: 15 },
  { id: '2', code: 'BRG002', name: 'Keyboard Mechanical', category: 'Aksesoris', stock: 30 },
  { id: '3', code: 'BRG003', name: 'Mouse Wireless', category: 'Aksesoris', stock: 45 },
  { id: '4', code: 'BRG004', name: 'Monitor 24 Inch', category: 'Elektronik', stock: 12 },
  { id: '5', code: 'BRG005', name: 'Printer Epson', category: 'Elektronik', stock: 10 },
  { id: '6', code: 'BRG006', name: 'Kertas A4', category: 'ATK', stock: 100 },
  { id: '7', code: 'BRG007', name: 'Pulpen', category: 'ATK', stock: 150 },
  { id: '8', code: 'BRG008', name: 'Flashdisk 64GB', category: 'Aksesoris', stock: 25 },
];

export default function ProductScreen() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Semua');
  const [stockFilter, setStockFilter] = useState('Semua');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [productCategory, setProductCategory] = useState('Elektronik');
  const [stock, setStock] = useState('');

  useFocusEffect(
  useCallback(() => {
    loadProducts();
  }, [])
);

  // MENGAMBIL DATA

  const loadProducts = async () => {
    try {
      const storedData = await AsyncStorage.getItem(STORAGE_KEY);

      if (storedData !== null) {
        setProducts(JSON.parse(storedData));
      } else {
        setProducts(initialProducts);
        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(initialProducts)
        );
      }
    } catch (error) {
      console.log('Gagal mengambil data:', error);
      Alert.alert('Error', 'Gagal mengambil data barang.');
    }
  };

  // MENYIMPAN DATA

  const saveProducts = async (data) => {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(data)
      );
    } catch (error) {
      console.log('Gagal menyimpan data:', error);
      Alert.alert('Error', 'Gagal menyimpan data barang.');
    }
  };

  // RESET FORM

  const resetForm = () => {
    setCode('');
    setName('');
    setProductCategory('Elektronik');
    setStock('');
    setEditingProduct(null);
  };

  // TAMBAH BARANG

  const handleAdd = () => {
    resetForm();
    setModalVisible(true);
  };

  // EDIT BARANG

  const handleEdit = (product) => {
    setEditingProduct(product);
    setCode(product.code);
    setName(product.name);
    setProductCategory(product.category);
    setStock(String(product.stock));
    setModalVisible(true);
  };

  // SIMPAN BARANG

  const handleSave = async () => {
    if (
      code.trim() === '' ||
      name.trim() === '' ||
      stock.trim() === ''
    ) {
      Alert.alert('Validasi', 'Semua field harus diisi.');
      return;
    }

    const stockNumber = Number(stock);

    if (isNaN(stockNumber)) {
      Alert.alert('Validasi', 'Stok harus berupa angka.');
      return;
    }

    if (stockNumber < 0) {
      Alert.alert('Validasi', 'Stok tidak boleh kurang dari 0.');
      return;
    }

    // UPDATE BARANG

    if (editingProduct) {
      const updatedProducts = products.map((item) => {
        if (item.id === editingProduct.id) {
          return {
            ...item,
            code: code.trim(),
            name: name.trim(),
            category: productCategory,
            stock: stockNumber,
          };
        }

        return item;
      });

      setProducts(updatedProducts);
      await saveProducts(updatedProducts);

      setModalVisible(false);
      resetForm();

      Alert.alert('Berhasil', 'Data barang berhasil diperbarui.');
      return;
    }

    // CEK KODE BARANG

    const codeExists = products.some(
      (item) =>
        item.code.toLowerCase() === code.trim().toLowerCase()
    );

    if (codeExists) {
      Alert.alert('Validasi', 'Kode barang sudah digunakan.');
      return;
    }

    // TAMBAH DATA BARU

    const newProduct = {
      id: Date.now().toString(),
      code: code.trim(),
      name: name.trim(),
      category: productCategory,
      stock: stockNumber,
    };

    const updatedProducts = [...products, newProduct];

    setProducts(updatedProducts);
    await saveProducts(updatedProducts);

    setModalVisible(false);
    resetForm();

    Alert.alert('Berhasil', 'Barang berhasil ditambahkan.');
  };

  // HAPUS BARANG

  const handleDelete = (product) => {
    Alert.alert(
      'Hapus Barang',
      `Apakah Anda yakin ingin menghapus ${product.name}?`,
      [
        {
          text: 'Batal',
          style: 'cancel',
        },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            const updatedProducts = products.filter(
              (item) => item.id !== product.id
            );

            setProducts(updatedProducts);
            await saveProducts(updatedProducts);

            Alert.alert('Berhasil', 'Barang berhasil dihapus.');
          },
        },
      ]
    );
  };

  // DETAIL BARANG

  const handleDetail = (product) => {
    Alert.alert(
      product.name,
      `Kode Barang : ${product.code}\n` +
      `Kategori    : ${product.category}\n` +
      `Stok        : ${product.stock}`
    );
  };

  // INDIKATOR KONDISI STOK

const getStockStatus = (stock) => {
  if (stock === 0) {
    return 'Stok Habis';
  } else if (stock <= 20) {
    return 'Stok Menipis';
  } else {
    return 'Stok Aman';
  }
};

  // SEARCH DAN FILTER

  const filteredProducts = products.filter((product) => {
    const keyword = search.toLowerCase();

    const matchesSearch =
      product.name.toLowerCase().includes(keyword) ||
      product.code.toLowerCase().includes(keyword);

    const matchesCategory =
  category === 'Semua' ||
  product.category === category;

    const matchesStock =
  stockFilter === 'Semua' ||
  getStockStatus(product.stock) === stockFilter;

  return matchesSearch && matchesCategory && matchesStock;
  });

  const categories = [
    'Semua',
    'Elektronik',
    'Aksesoris',
    'ATK',
  ];

  // PILIHAN FILTER STOK
const stockFilters = [
  'Semua',
  'Stok Aman',
  'Stok Menipis',
  'Stok Habis',
];

  // TAMPILAN ITEM BARANG

  const renderProduct = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.productInfo}>
          <Text style={styles.code}>
            {item.code}
          </Text>

          <Text style={styles.name}>
            {item.name}
          </Text>
        </View>

        <View style={styles.stockBox}>
          <Text style={styles.stockLabel}>
            Stok
          </Text>

          <Text style={styles.stockValue}>
            {item.stock}
          </Text>
        </View>
      </View>

      <Text style={styles.categoryText}>
        {item.category}
      </Text>
      {/* INDIKATOR KONDISI STOK */}
<View style={[
  styles.stockStatus,
  item.stock === 0
    ? styles.stockHabis
    : item.stock <= 20
    ? styles.stockMenipis
    : styles.stockAman
]}>
  <Text style={[
    styles.stockStatusText,
    item.stock === 0
      ? styles.stockHabisText
      : item.stock <= 20
      ? styles.stockMenipisText
      : styles.stockAmanText
  ]}>
    {getStockStatus(item.stock)}
  </Text>
</View>

      <View style={styles.actionRow}>
        <Pressable
          style={styles.detailButton}
          onPress={() => handleDetail(item)}
        >
          <Text style={styles.detailText}>Detail</Text>
        </Pressable>

        <Pressable
          style={styles.editButton}
          onPress={() => handleEdit(item)}
        >
          <Text style={styles.editText}>Edit</Text>
        </Pressable>

        <Pressable
          style={styles.deleteButton}
          onPress={() => handleDelete(item)}
        >
          <Text style={styles.deleteText}>Hapus</Text>
        </Pressable>
      </View>
    </View>
  );

  // DATA KOSONG

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>📦</Text>

      <Text style={styles.emptyTitle}>
        Data Tidak Ditemukan
      </Text>

      <Text style={styles.emptyText}>
        Belum ada barang yang sesuai dengan pencarian atau filter.
      </Text>
    </View>
  );

  // TAMPILAN UTAMA

  return (
    <View style={styles.container}>

      {/* HEADER */}

      <View style={styles.header}>
        <View>
          <Text style={styles.title}>
            Data Barang
          </Text>

          <Text style={styles.subtitle}>
            Kelola inventori gudang
          </Text>
        </View>

        <Pressable
          style={styles.addButton}
          onPress={handleAdd}
        >
          <Text style={styles.addButtonText}>
            + Tambah
          </Text>
        </Pressable>
      </View>

      {/* SEARCH */}

      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>

        <TextInput
          style={styles.searchInput}
          placeholder="Cari kode atau nama barang"
          placeholderTextColor="#9ca3af"
          value={search}
          onChangeText={setSearch}
          selectionColor="#7e57c2"
        />
      </View>

      {/* FILTER KATEGORI */}

      <Text style={styles.filterTitle}>
        Filter Kategori
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryContent}
      >
        {categories.map((item) => (
          <Pressable
            key={item}
            onPress={() => setCategory(item)}
            style={[
              styles.categoryButton,
              category === item && styles.categoryButtonActive,
            ]}
          >
            <Text
              style={[
                styles.categoryButtonText,
                category === item && styles.categoryButtonTextActive,
              ]}
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

    {/* FILTER KONDISI STOK */}
    <Text style={styles.filterTitle}>
     Filter Kondisi Stok
    </Text>

    <ScrollView
     horizontal
     showsHorizontalScrollIndicator={false}
    style={styles.categoryScroll}
    contentContainerStyle={styles.categoryContent}
    >
  {stockFilters.map((item) => (
    <Pressable
      key={item}
      onPress={() => setStockFilter(item)}
      style={[
        styles.categoryButton,
        stockFilter === item && styles.categoryButtonActive,
      ]}
    >
      <Text
        style={[
          styles.categoryButtonText,
          stockFilter === item && styles.categoryButtonTextActive,
        ]}
      >
        {item}
      </Text>
    </Pressable>
  ))}
</ScrollView>

      {/* JUMLAH BARANG */}

      <Text style={styles.resultText}>
        {filteredProducts.length} barang ditemukan
      </Text>

      {/* LIST BARANG */}

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        renderItem={renderProduct}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          filteredProducts.length === 0
            ? styles.emptyList
            : styles.listContent
        }
      />

      {/* MODAL FORM */}

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setModalVisible(false);
          resetForm();
        }}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalContainer}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >

              {/* HEADER MODAL */}

              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {editingProduct ? 'Edit Barang' : 'Tambah Barang'}
                </Text>

                <Pressable
                  onPress={() => {
                    setModalVisible(false);
                    resetForm();
                  }}
                >
                  <Text style={styles.closeButton}>✕</Text>
                </Pressable>
              </View>

              {/* KODE BARANG */}

              <Text style={styles.label}>
                Kode Barang
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Contoh: BRG009"
                placeholderTextColor="#9ca3af"
                value={code}
                onChangeText={setCode}
                autoCapitalize="characters"
                selectionColor="#7e57c2"
              />

              {/* NAMA BARANG */}

              <Text style={styles.label}>
                Nama Barang
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Contoh: Smartphone Samsung"
                placeholderTextColor="#9ca3af"
                value={name}
                onChangeText={setName}
                selectionColor="#7e57c2"
              />

              {/* KATEGORI */}

              <Text style={styles.label}>
                Kategori
              </Text>

              <View style={styles.formCategoryRow}>
                {['Elektronik', 'Aksesoris', 'ATK'].map((item) => (
                  <Pressable
                    key={item}
                    onPress={() => setProductCategory(item)}
                    style={[
                      styles.formCategoryButton,
                      productCategory === item &&
                        styles.formCategoryButtonActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.formCategoryText,
                        productCategory === item &&
                          styles.formCategoryTextActive,
                      ]}
                    >
                      {item}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {/* STOK */}

              <Text style={styles.label}>
                Stok
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Contoh: 25"
                placeholderTextColor="#9ca3af"
                value={stock}
                onChangeText={setStock}
                keyboardType="numeric"
                selectionColor="#7e57c2"
              />

              {/* TOMBOL SIMPAN */}

              <Pressable
                style={styles.saveButton}
                onPress={handleSave}
              >
                <Text style={styles.saveButtonText}>
                  {editingProduct ? 'Simpan Perubahan' : 'Tambah Barang'}
                </Text>
              </Pressable>

              {/* TOMBOL BATAL */}

              <Pressable
                style={styles.cancelButton}
                onPress={() => {
                  setModalVisible(false);
                  resetForm();
                }}
              >
                <Text style={styles.cancelButtonText}>
                  Batal
                </Text>
              </Pressable>

            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

    </View>
  );
}

// =====================================
// STYLE WARNA UNGU SOFT / LAVENDER
// =====================================

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#f7f4fc',
    paddingHorizontal: 20,
    paddingTop: 55,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },

  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#3a2a5c',
  },

  subtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 5,
    marginBottom: 18,
  },

  addButton: {
    backgroundColor: '#7e57c2',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 12,
  },

  addButtonText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 13,
  },

  // SEARCH

  searchContainer: {
    height: 50,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#efe9fa',
  },

  searchIcon: {
    fontSize: 18,
    marginRight: 10,
  },

  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#3a2a5c',
    paddingVertical: 10,
    includeFontPadding: true,
  },

  // FILTER

  filterTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#3a2a5c',
    marginBottom: 10,
  },

  categoryScroll: {
    flexGrow: 0,
    marginBottom: 12,
  },

  categoryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingRight: 5,
  },

  categoryButton: {
    minHeight: 38,
    paddingHorizontal: 17,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: '#efe9fa',
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },

  categoryButtonActive: {
    backgroundColor: '#7e57c2',
  },

  categoryButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#3a2a5c',
    includeFontPadding: true,
  },

  categoryButtonTextActive: {
    color: '#ffffff',
    fontWeight: '800',
  },

  resultText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#3a2a5c',
    marginBottom: 10,
  },

  // CARD BARANG

  listContent: {
    paddingBottom: 30,
  },

  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#efe9fa',
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },

  productInfo: {
    flex: 1,
  },

  code: {
    fontSize: 12,
    color: '#7e57c2',
    fontWeight: '800',
  },

  name: {
    fontSize: 17,
    color: '#3a2a5c',
    fontWeight: '800',
    marginTop: 4,
  },

  categoryText: {
    color: '#6b7280',
    fontSize: 12,
    marginTop: 8,
  },

  // STOK

  stockBox: {
    minWidth: 55,
    backgroundColor: '#efe9fa',
    borderRadius: 10,
    paddingVertical: 7,
    paddingHorizontal: 10,
    alignItems: 'center',
    marginLeft: 10,
  },

  stockLabel: {
    fontSize: 10,
    color: '#6b7280',
  },

  stockValue: {
    fontSize: 18,
    color: '#7e57c2',
    fontWeight: '800',
    marginTop: 2,
  },

  // INDIKATOR KONDISI STOK
stockStatus: {
  alignSelf: 'flex-start',
  paddingHorizontal: 12,
  paddingVertical: 6,
  borderRadius: 8,
  marginTop: 8,
},
stockAman: {
  backgroundColor: '#dcfce7',
},
stockMenipis: {
  backgroundColor: '#fef3c7',
},
stockHabis: {
  backgroundColor: '#fee2e2',
},
stockStatusText: {
  fontSize: 11,
  fontWeight: '700',
},
stockAmanText: {
  color: '#15803d',
},
stockMenipisText: {
  color: '#b45309',
},
stockHabisText: {
  color: '#dc2626',
},

  // TOMBOL AKSI

  actionRow: {
    flexDirection: 'row',
    marginTop: 15,
  },

  detailButton: {
    flex: 1,
    backgroundColor: '#efe9fa',
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: 'center',
    marginRight: 6,
  },

  detailText: {
    color: '#7e57c2',
    fontWeight: '700',
    fontSize: 12,
  },

  editButton: {
    flex: 1,
    backgroundColor: '#f3edfc',
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: 'center',
    marginRight: 6,
  },

  editText: {
    color: '#7e57c2',
    fontWeight: '700',
    fontSize: 12,
  },

  deleteButton: {
    flex: 1,
    backgroundColor: '#fee2e2',
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: 'center',
  },

  deleteText: {
    color: '#dc2626',
    fontWeight: '700',
    fontSize: 12,
  },

  // DATA KOSONG

  emptyList: {
    flexGrow: 1,
  },

  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },

  emptyIcon: {
    fontSize: 50,
    marginBottom: 12,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#3a2a5c',
  },

  emptyText: {
    textAlign: 'center',
    color: '#6b7280',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 6,
  },

  // MODAL

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },

  modalContainer: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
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

  closeButton: {
    fontSize: 22,
    color: '#6b7280',
    fontWeight: '600',
  },

  // INPUT FORM

  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#3a2a5c',
    marginBottom: 7,
    marginTop: 8,
  },

  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#d8c9ed',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: '#3a2a5c',
    backgroundColor: '#ffffff',
    textAlignVertical: 'center',
    includeFontPadding: true,
  },

  // KATEGORI FORM

  formCategoryRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },

  formCategoryButton: {
    flex: 1,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: '#d8c9ed',
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
    backgroundColor: '#ffffff',
  },

  formCategoryButtonActive: {
    backgroundColor: '#7e57c2',
    borderColor: '#7e57c2',
  },

  formCategoryText: {
    fontSize: 11,
    color: '#3a2a5c',
    fontWeight: '700',
  },

  formCategoryTextActive: {
    color: '#ffffff',
  },

  // SIMPAN

  saveButton: {
    height: 50,
    backgroundColor: '#7e57c2',
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },

  saveButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },

  // BATAL

  cancelButton: {
    height: 48,
    backgroundColor: '#efe9fa',
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },

  cancelButtonText: {
    color: '#3a2a5c',
    fontSize: 14,
    fontWeight: '700',
  },

});