import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { COLORS } from '../constants';

export default function LoadingScreen() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background }}>
      <ActivityIndicator size="large" color={COLORS.primary} />
      <Text style={{ marginTop: 16, fontSize: 16, color: COLORS.textSecondary }}>
        กำลังโหลดข้อมูล...
      </Text>
    </View>
  );
}
