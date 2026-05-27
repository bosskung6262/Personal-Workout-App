import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { COLORS } from '../constants';

interface ErrorScreenProps {
  message: string;
  onRetry: () => void;
}

export default function ErrorScreen({ message, onRetry }: ErrorScreenProps) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, backgroundColor: COLORS.background }}>
      <Text style={{ fontSize: 18, textAlign: 'center', marginBottom: 16, color: COLORS.danger }}>
        {message}
      </Text>
      <TouchableOpacity
        style={{ paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, backgroundColor: COLORS.primary }}
        onPress={onRetry}
      >
        <Text style={{ fontWeight: 'bold', color: COLORS.background }}>
          ลองใหม่อีกครั้ง
        </Text>
      </TouchableOpacity>
    </View>
  );
}
