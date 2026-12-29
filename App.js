import React, { useEffect, useRef, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  ActivityIndicator,
  StyleSheet,
  StatusBar,
  Platform,
} from 'react-native';
import { fetchCourses } from './src/api/coursesApi';
import CourseCard from './src/components/CourseCard';

export default function App() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const abortControllerRef = useRef(null);

  const loadData = async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);
    setError('');
    try {
      const items = await fetchCourses({ signal: controller.signal });
      setData(items);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setError(
        err?.message || 'Không thể tải danh sách khóa học. Vui lòng kiểm tra kết nối mạng.'
      );
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    loadData();
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const normalized = searchQuery.trim().toLowerCase();
  const filteredCourses = data.filter(
    (item) =>
      item.title.toLowerCase().includes(normalized) ||
      item.desc.toLowerCase().includes(normalized)
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.heading}>Danh sách khóa học</Text>
          <Pressable
            onPress={() => {
              if (!loading) loadData();
            }}
            disabled={loading}
            style={[styles.retryBtn, loading && styles.disabledBtn]}
          >
            <Text style={styles.retryText}>
              {loading ? 'Đang tải...' : 'Tải lại'}
            </Text>
          </Pressable>
        </View>

        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Tìm theo tiêu đề hoặc mô tả..."
          style={styles.searchInput}
        />

        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color="#b85d34" />
            <Text style={styles.statusText}>Đang lấy dữ liệu từ REST API...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorTitle}>Không thể kết nối API</Text>
            <Text style={styles.errorDesc}>{error}</Text>
            <Pressable
              onPress={() => {
                if (!loading) loadData();
              }}
              disabled={loading}
              style={[styles.primaryRetry, loading && styles.disabledBtn]}
            >
              <Text style={styles.primaryRetryText}>Thử lại</Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={filteredCourses}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => <CourseCard course={item} />}
            ListEmptyComponent={
              <View style={styles.centerBox}>
                <Text style={styles.statusText}>Không có kết quả</Text>
              </View>
            }
            contentContainerStyle={{ paddingBottom: 24 }}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#faf8f4',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0,
  },
  content: { flex: 1, paddingHorizontal: 16, paddingTop: 12 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  heading: { fontSize: 22, fontWeight: '700', color: '#1e1b18' },
  retryBtn: {
    borderWidth: 1,
    borderColor: '#d5cbbe',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  disabledBtn: { opacity: 0.55 },
  retryText: { fontSize: 13, fontWeight: '600', color: '#1e1b18' },
  searchInput: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d5cbbe',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 14,
    color: '#1e1b18',
  },
  centerBox: { paddingVertical: 40, alignItems: 'center', gap: 10 },
  statusText: { fontSize: 14, color: '#787067' },
  errorBox: {
    backgroundColor: '#fdf0ef',
    borderWidth: 1,
    borderColor: '#f1c7c4',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
  },
  errorTitle: { fontSize: 15, fontWeight: '700', color: '#b4362d', marginBottom: 4 },
  errorDesc: { fontSize: 13, color: '#7c2d27', textAlign: 'center', marginBottom: 12 },
  primaryRetry: {
    backgroundColor: '#b85d34',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8,
  },
  primaryRetryText: { color: '#ffffff', fontWeight: '600', fontSize: 13 },
});
