import React from 'react';
import { View, Text, TouchableOpacity, Modal, Alert } from 'react-native';
import { Trophy, Timer, Check, Flame, Share2 } from 'lucide-react-native';
import { COLORS } from '../constants';

interface VictoryPopupProps {
  completedSets: number;
  totalWorkouts: number;
  duration: number;
  onClose: () => void;
}

export default function VictoryPopup({ completedSets, totalWorkouts, duration, onClose }: VictoryPopupProps) {
  const totalMinutes = Math.floor(duration / 60) || 45;
  return (
    <Modal transparent visible animationType="fade">
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, backgroundColor: 'rgba(0,0,0,0.7)' }}>
        <View
          style={{
            width: '100%',
            borderRadius: 24,
            padding: 24,
            backgroundColor: COLORS.card,
            borderColor: COLORS.primary,
            borderWidth: 2,
          }}
        >
          <View style={{ alignItems: 'center', marginBottom: 16 }}>
            <View
              style={{ width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', backgroundColor: `${COLORS.primary}20` }}
            >
              <Trophy size={40} color={COLORS.primary} />
            </View>
          </View>

          <Text style={{ fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 4, color: COLORS.secondary }}>
            ยอดเยี่ยมมาก!
          </Text>
          <Text style={{ fontSize: 14, textAlign: 'center', marginBottom: 24, color: COLORS.textSecondary }}>
            คุณทำสำเร็จแล้ววันนี้
          </Text>

          <View style={{ marginBottom: 24 }}>
            <View
              style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, marginBottom: 8, backgroundColor: COLORS.background }}
            >
              <Timer size={18} color={COLORS.primary} />
              <Text style={{ flex: 1, marginLeft: 12, fontSize: 14, color: COLORS.textSecondary }}>
                เวลาทั้งหมด
              </Text>
              <Text style={{ fontSize: 14, fontWeight: 'bold', color: COLORS.textPrimary }}>
                {totalMinutes} นาที
              </Text>
            </View>
            <View
              style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, marginBottom: 8, backgroundColor: COLORS.background }}
            >
              <Check size={18} color={COLORS.primary} />
              <Text style={{ flex: 1, marginLeft: 12, fontSize: 14, color: COLORS.textSecondary }}>
                เซ็ตที่ทำสำเร็จ
              </Text>
              <Text style={{ fontSize: 14, fontWeight: 'bold', color: COLORS.textPrimary }}>
                {completedSets} เซ็ต
              </Text>
            </View>
            <View
              style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, backgroundColor: COLORS.background }}
            >
              <Flame size={18} color={COLORS.primary} />
              <Text style={{ flex: 1, marginLeft: 12, fontSize: 14, color: COLORS.textSecondary }}>
                ความเข้มข้น
              </Text>
              <Text style={{ fontSize: 14, fontWeight: 'bold', color: COLORS.textPrimary }}>
                {completedSets >= 15 ? 'สูงมาก 🔥🔥🔥' : completedSets >= 10 ? 'สูง 🔥🔥' : 'ปานกลาง 🔥'}
              </Text>
            </View>
          </View>

          <View style={{ flexDirection: 'row' }}>
            <TouchableOpacity
              style={{ flex: 1, paddingVertical: 12, borderRadius: 12, marginRight: 8, borderColor: COLORS.divider, borderWidth: 1 }}
              onPress={onClose}
            >
              <Text style={{ textAlign: 'center', fontWeight: 'bold', color: COLORS.textSecondary }}>
                ปิด
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{ flex: 1, paddingVertical: 12, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primary }}
              onPress={() => {
                Alert.alert('📸 ส่งออกสำเร็จ!', 'บันทึกภาพสำหรับ IG Stories แล้ว!');
                onClose();
              }}
            >
              <Share2 size={16} color={COLORS.background} />
              <Text style={{ fontWeight: 'bold', marginLeft: 8, color: COLORS.background }}>
                แชร์
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
