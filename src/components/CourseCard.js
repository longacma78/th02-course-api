import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function CourseCard({ course }) {
  return (
    <View style={styles.card}>
      <Text style={styles.meta}>Bài #{course.id}</Text>
      <Text style={styles.title}>{course.title}</Text>
      <Text style={styles.body} numberOfLines={3}>
        {course.desc || 'Chưa có mô tả'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e6dfd5',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  meta: {
    fontSize: 11,
    color: '#787067',
    marginBottom: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1e1b18',
    marginBottom: 6,
    textTransform: 'capitalize',
  },
  body: {
    fontSize: 13,
    lineHeight: 19,
    color: '#534c45',
  },
});
