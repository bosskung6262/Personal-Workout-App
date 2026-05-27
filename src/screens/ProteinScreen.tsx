import React, { useState, useMemo } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Plus, Trash2, Utensils } from 'lucide-react-native';
import { COLORS } from '../constants';
import { ProteinLog } from '../types';
import { setProteinLogDb } from '../db';

interface ProteinScreenProps {
  proteinLogs: ProteinLog[];
  setProteinLogs: React.Dispatch<React.SetStateAction<ProteinLog[]>>;
}



export default function ProteinScreen({ proteinLogs, setProteinLogs }: ProteinScreenProps) {
  const [weight, setWeight] = useState('70');
  const [height, setHeight] = useState('170');
  const [age, setAge] = useState('25');
  const [useAuto, setUseAuto] = useState(true);
  const [customTarget, setCustomTarget] = useState('140');
  const [customFoodName, setCustomFoodName] = useState('');
  const [customFoodAmount, setCustomFoodAmount] = useState('');

  const targetProtein = useMemo(() => {
    if (useAuto) {
      const w = parseFloat(weight) || 0;
      return Math.round(w * 2.0);
    }
    return parseInt(customTarget) || 0;
  }, [useAuto, weight, customTarget]);

  const totalConsumed = useMemo(() => {
    return proteinLogs.reduce((sum, log) => sum + log.amount, 0);
  }, [proteinLogs]);

  const progress = targetProtein > 0 ? Math.min((totalConsumed / targetProtein) * 100, 100) : 0;
  const remaining = Math.max(targetProtein - totalConsumed, 0);



  const handleAddCustom = () => {
    if (!customFoodName.trim() || !customFoodAmount.trim()) return;
    const amount = parseInt(customFoodAmount);
    if (isNaN(amount) || amount <= 0) return;

    const newLog: ProteinLog = {
      id: Date.now().toString(),
      name: customFoodName.trim(),
      amount: amount,
      timestamp: new Date(),
    };
    const newLogs = [...proteinLogs, newLog];
    setProteinLogs(newLogs);
    setProteinLogDb(newLogs);
    setCustomFoodName('');
    setCustomFoodAmount('');
  };

  const handleDeleteLog = (id: string) => {
    const newLogs = proteinLogs.filter((log) => log.id !== id);
    setProteinLogs(newLogs);
    setProteinLogDb(newLogs);
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Protein Tracker</Text>
        </View>

        <View style={styles.profileCard}>
          <Text style={styles.cardTitle}>Profile Details</Text>

          <View style={styles.inputRow}>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Weight (kg)</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={weight}
                onChangeText={setWeight}
                placeholder="70"
                placeholderTextColor={COLORS.textLight}
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Height (cm)</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={height}
                onChangeText={setHeight}
                placeholder="170"
                placeholderTextColor={COLORS.textLight}
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Age</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={age}
                onChangeText={setAge}
                placeholder="25"
                placeholderTextColor={COLORS.textLight}
              />
            </View>
          </View>

          <View style={styles.targetSection}>
            <View style={styles.targetToggleRow}>
              <Text style={styles.targetLabel}>Target: {targetProtein}g</Text>
              <TouchableOpacity onPress={() => setUseAuto(!useAuto)}>
                <Text style={styles.toggleText}>
                  {useAuto ? 'Auto' : 'Manual'}
                </Text>
              </TouchableOpacity>
            </View>

            {!useAuto && (
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={customTarget}
                onChangeText={setCustomTarget}
                placeholder="140"
                placeholderTextColor={COLORS.textLight}
              />
            )}
          </View>
        </View>

        <View style={styles.progressCard}>
          <View style={styles.progressTopRow}>
            <View>
              <Text style={styles.progressTitle}>Today's Intake</Text>
              <Text style={styles.progressValue}>{totalConsumed} / {targetProtein}g</Text>
            </View>
            <View style={styles.progressCircle}>
              <Text style={styles.progressPercent}>{Math.round(progress)}%</Text>
            </View>
          </View>
          <View style={styles.progressBarContainer}>
            <View style={[styles.progressBar, { width: `${progress}%` }]} />
          </View>
          {remaining > 0 && (
            <Text style={styles.remainingText}>Remaining: {remaining}g to reach your goal!</Text>
          )}
        </View>

<View style={styles.customAddSection}>
          <Text style={styles.sectionTitle}>Add Custom Food</Text>
          <View style={styles.customAddRow}>
            <TextInput
              style={[styles.input, { flex: 1, marginRight: 12 }]}
              value={customFoodName}
              onChangeText={setCustomFoodName}
              placeholder="Food name"
              placeholderTextColor={COLORS.textLight}
            />
            <TextInput
              style={[styles.input, { width: 100 }]}
              keyboardType="numeric"
              value={customFoodAmount}
              onChangeText={setCustomFoodAmount}
              placeholder="Protein (g)"
              placeholderTextColor={COLORS.textLight}
            />
            <TouchableOpacity
              style={styles.addButton}
              onPress={handleAddCustom}
            >
              <Plus size={20} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.historySection}>
          <Text style={styles.sectionTitle}>Today's Log</Text>
          {proteinLogs.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No food logged yet!</Text>
            </View>
          ) : (
            proteinLogs.map((log) => (
              <View key={log.id} style={styles.logItem}>
                <View style={styles.logLeft}>
                  <View style={styles.logIcon}>
                    <Utensils size={16} color={COLORS.white} />
                  </View>
                  <View>
                    <Text style={styles.logName}>{log.name}</Text>
                    <Text style={styles.logTime}>
                      {log.timestamp.toLocaleTimeString('en-US', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </Text>
                  </View>
                </View>
                <View style={styles.logRight}>
                  <Text style={styles.logAmount}>+{log.amount}g</Text>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDeleteLog(log.id)}
                  >
                    <Trash2 size={16} color={COLORS.danger} />
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: 50,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  profileCard: {
    marginHorizontal: 24,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 16,
  },
  inputRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  inputContainer: {
    flex: 1,
    marginRight: 12,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textLight,
    marginBottom: 6,
  },
  input: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: COLORS.surfaceVariant,
    borderRadius: 12,
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  targetSection: {
    marginTop: 8,
  },
  targetToggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  targetLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  progressCard: {
    marginHorizontal: 24,
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
  },
  progressTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  progressTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: `${COLORS.white}E6`,
    marginBottom: 4,
  },
  progressValue: {
    fontSize: 32,
    fontWeight: '700',
    color: COLORS.white,
  },
  progressCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: `${COLORS.white}20`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressPercent: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.white,
  },
  progressBarContainer: {
    height: 10,
    borderRadius: 5,
    backgroundColor: `${COLORS.white}30`,
    marginBottom: 12,
  },
  progressBar: {
    height: '100%',
    borderRadius: 5,
    backgroundColor: COLORS.white,
  },
  remainingText: {
    fontSize: 14,
    fontWeight: '500',
    color: `${COLORS.white}E6`,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },

  customAddSection: {
    marginHorizontal: 24,
    marginBottom: 20,
  },
  customAddRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  historySection: {
    marginHorizontal: 24,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textLight,
  },
  logItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  logLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  logName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  logTime: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textLight,
  },
  logRight: {
    alignItems: 'flex-end',
  },
  logAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 4,
  },
  deleteButton: {
    padding: 4,
  },
  bottomPadding: {
    height: 140,
  },
});
