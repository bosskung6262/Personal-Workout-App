import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Home, Dumbbell, Utensils } from 'lucide-react-native';
import { COLORS } from '../constants';

interface FloatingBottomNavBarProps {
  activeTab: number;
  onTabChange: (index: number) => void;
}

export default function FloatingBottomNavBar({ activeTab, onTabChange }: FloatingBottomNavBarProps) {
  const tabs = [
    { icon: Dumbbell, label: 'Workout' },
    { icon: Utensils, label: 'Nutrition' },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.navBar}>
        {tabs.map((tab, index) => {
          const isActive = activeTab === index;
          const IconComponent = tab.icon;
          return (
            <TouchableOpacity
              key={index}
              style={[styles.tabButton, isActive && styles.tabButtonActive]}
              onPress={() => onTabChange(index)}
              activeOpacity={0.8}
            >
              <View style={[styles.iconContainer, isActive && styles.iconContainerActive]}>
                <IconComponent
                  size={22}
                  color={isActive ? COLORS.white : COLORS.textSecondary}
                  fill={isActive ? COLORS.white : 'transparent'}
                />
              </View>
              <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 8,
    left: 16,
    right: 16,
  },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: COLORS.surface,
    borderRadius: 28,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 32,
    elevation: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 20,
  },
  tabButtonActive: {
    backgroundColor: COLORS.primary + '10',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  iconContainerActive: {
    backgroundColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 6,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textLight,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  tabLabelActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
});
