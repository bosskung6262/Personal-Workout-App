import React, { useState, useRef, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, TextInput, Modal, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { Plus, Trash2, Edit3, Play, Pause, RotateCcw, Dumbbell } from 'lucide-react-native';
import { COLORS } from '../constants';
import { DailyRoutine } from '../types';
import RestTimerOverlay from '../components/RestTimerOverlay';
import VictoryPopup from '../components/VictoryPopup';

interface WorkoutScreenProps {
  currentRoutine: DailyRoutine;
  setCurrentRoutine: (routine: DailyRoutine | ((prev: DailyRoutine) => DailyRoutine)) => void;
  currentDate: string;
  setCurrentDate: (date: string) => void;
  currentRoutineName: string;
  setCurrentRoutineName: (name: string) => void;
  loadRoutineByIndex: (index: number) => void;
}

export default function WorkoutScreen({ 
  currentRoutine, 
  setCurrentRoutine, 
  currentDate, 
  setCurrentDate,
  currentRoutineName,
  setCurrentRoutineName,
  loadRoutineByIndex
}: WorkoutScreenProps) {
  const [showRoutineDropdown, setShowRoutineDropdown] = useState(false);
  
  const routineOptions = [
    'Day 1 – Upper A (V-Taper Width)',
    'Day 2 – Lower A (Lean Legs)',
    'Day 3 – Rest / Cardio',
    'Day 4 – Upper B (Thickness + Delts)',
    'Day 5 – Lower B (Glute + Hamstring)',
  ];
  const [timerMinutes, setTimerMinutes] = useState('45');
  const [timerSeconds, setTimerSeconds] = useState('00');
  
  const [countdownDuration, setCountdownDuration] = useState(45 * 60);
  const [countdownRemaining, setCountdownRemaining] = useState(45 * 60);
  const [countdownRunning, setCountdownRunning] = useState(false);
  
  const [showEditNameModal, setShowEditNameModal] = useState(false);
  const [tempName, setTempName] = useState('');
  
  const [showTimerModal, setShowTimerModal] = useState(false);
  
  const [showAddExerciseModal, setShowAddExerciseModal] = useState(false);
  const [newExerciseName, setNewExerciseName] = useState('');
  const [newExerciseSets, setNewExerciseSets] = useState('3');
  const [newExerciseReps, setNewExerciseReps] = useState('10-12');
  const [newExerciseType, setNewExerciseType] = useState<'compound' | 'isolation'>('isolation');
  
  const [showCoaching, setShowCoaching] = useState(false);
  const [restTimer, setRestTimer] = useState<number | null>(null);
  const [showVictory, setShowVictory] = useState(false);
  
  const [showEditExerciseModal, setShowEditExerciseModal] = useState(false);
  const [editingExerciseId, setEditingExerciseId] = useState<string | null>(null);
  const [editExerciseName, setEditExerciseName] = useState('');
  const [editExerciseSets, setEditExerciseSets] = useState('');
  const [editExerciseReps, setEditExerciseReps] = useState('');
  const [editExerciseType, setEditExerciseType] = useState<'compound' | 'isolation'>('isolation');
  const [editExerciseWeight, setEditExerciseWeight] = useState('');
  
  const [showRestTimer, setShowRestTimer] = useState(false);
  const [restTimerDuration, setRestTimerDuration] = useState(60);
  const [restTimerRemaining, setRestTimerRemaining] = useState(60);
  const [restTimerRunning, setRestTimerRunning] = useState(false);
  const [currentRestExerciseName, setCurrentRestExerciseName] = useState('');
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const restIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (countdownRunning && countdownRemaining > 0) {
      intervalRef.current = setInterval(() => {
        setCountdownRemaining((prev) => {
          if (prev <= 1) {
            setCountdownRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [countdownRunning, countdownRemaining]);

  useEffect(() => {
    if (restTimerRunning && restTimerRemaining > 0) {
      restIntervalRef.current = setInterval(() => {
        setRestTimerRemaining((prev) => {
          if (prev <= 1) {
            setRestTimerRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (restIntervalRef.current) {
        clearInterval(restIntervalRef.current);
      }
    }
    return () => {
      if (restIntervalRef.current) {
        clearInterval(restIntervalRef.current);
      }
    };
  }, [restTimerRunning, restTimerRemaining]);

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleSetToggle = (workoutId: string, setIndex: number) => {
    setCurrentRoutine((prev) => {
      const workout = prev.workouts.find(w => w.id === workoutId);
      if (workout) {
        const newSets = [...workout.sets];
        const wasCompleted = newSets[setIndex];
        newSets[setIndex] = !newSets[setIndex];
        
        if (!wasCompleted && newSets[setIndex]) {
          const restTime = workout.exerciseType === 'compound' ? 90 : 60;
          setCurrentRestExerciseName(workout.name);
          setRestTimerDuration(restTime);
          setRestTimerRemaining(restTime);
          setShowRestTimer(true);
          setRestTimerRunning(true);
        }
        
        return {
          ...prev,
          workouts: prev.workouts.map(w => w.id !== workoutId ? w : { ...w, sets: newSets }),
        };
      }
      return prev;
    });
  };

  const handleWeightChange = (workoutId: string, setIndex: number, value: string) => {
    setCurrentRoutine((prev) => {
      const workout = prev.workouts.find(w => w.id === workoutId);
      if (workout) {
        const newWeights = [...(workout.weights || [])];
        newWeights[setIndex] = value;
        return {
          ...prev,
          workouts: prev.workouts.map(w => w.id !== workoutId ? w : { ...w, weights: newWeights }),
        };
      }
      return prev;
    });
  };

  const handleAddSet = (workoutId: string) => {
    setCurrentRoutine((prev) => ({
      ...prev,
      workouts: prev.workouts.map(w => {
        if (w.id !== workoutId) return w;
        return { ...w, sets: [...w.sets, false], weights: [...(w.weights || []), ''] };
      }),
    }));
  };

  const handleRemoveWorkout = (workoutId: string) => {
    setCurrentRoutine((prev) => ({
      ...prev,
      workouts: prev.workouts.filter(w => w.id !== workoutId),
    }));
  };

  const handleOpenEditExercise = (workoutId: string) => {
    const workout = currentRoutine.workouts.find(w => w.id === workoutId);
    if (workout) {
      setEditingExerciseId(workoutId);
      setEditExerciseName(workout.name);
      setEditExerciseSets(workout.sets.length.toString());
      setEditExerciseReps(workout.reps || '10-12');
      setEditExerciseType(workout.exerciseType || 'isolation');
      setEditExerciseWeight((workout.weights && workout.weights[0]) || '');
      setShowEditExerciseModal(true);
    }
  };

  const handleSaveEditExercise = () => {
    if (!editingExerciseId || !editExerciseName.trim()) return;
    const setsNum = Math.max(1, parseInt(editExerciseSets) || 1);
    
    const newWeights = new Array(setsNum).fill(editExerciseWeight);
    
    setCurrentRoutine((prev) => ({
      ...prev,
      workouts: prev.workouts.map(w => {
        if (w.id !== editingExerciseId) return w;
        return {
          ...w,
          name: editExerciseName.trim(),
          sets: new Array(setsNum).fill(false),
          weights: newWeights,
          reps: editExerciseReps,
          exerciseType: editExerciseType,
        };
      }),
    }));
    setShowEditExerciseModal(false);
    setEditingExerciseId(null);
    setEditExerciseName('');
    setEditExerciseSets('');
    setEditExerciseReps('');
    setEditExerciseType('isolation');
    setEditExerciseWeight('');
  };

  const handleResetWorkout = () => {
    setShowVictory(false);
    setCurrentRoutine((prev) => ({
      ...prev,
      workouts: prev.workouts.map(w => ({
        ...w,
        sets: new Array(w.sets.length).fill(false),
      })),
    }));
  };

  const handleAddExercise = () => {
    if (!newExerciseName.trim()) return;
    const setsNum = parseInt(newExerciseSets) || 3;
    const newWorkout = {
      id: Date.now().toString(),
      name: newExerciseName.trim(),
      sets: new Array(setsNum).fill(false),
      weights: new Array(setsNum).fill(''),
      reps: newExerciseReps,
      gifUrl: '',
      exerciseType: newExerciseType,
    };
    setCurrentRoutine((prev) => ({
      ...prev,
      workouts: [...prev.workouts, newWorkout],
    }));
    setShowAddExerciseModal(false);
    setNewExerciseName('');
    setNewExerciseSets('3');
    setNewExerciseReps('10-12');
    setNewExerciseType('isolation');
  };

  const handleSaveName = () => {
    if (tempName.trim()) {
      setCurrentRoutineName(tempName.trim());
    }
    setShowEditNameModal(false);
    setTempName('');
  };

  const handleOpenEditName = () => {
    setTempName(currentRoutineName);
    setShowEditNameModal(true);
  };

  const handleSaveTimer = () => {
    const mins = Math.max(0, Math.min(180, parseInt(timerMinutes) || 0));
    const secs = Math.max(0, Math.min(59, parseInt(timerSeconds) || 0));
    const newDuration = mins * 60 + secs;
    if (newDuration > 0) {
      setCountdownDuration(newDuration);
      setCountdownRemaining(newDuration);
    }
    setShowTimerModal(false);
  };

  const handleFinishWorkout = () => {
    setCountdownRunning(false);
    setShowVictory(true);
  };

  const totalCompletedSets = currentRoutine.workouts.reduce((sum, w) => 
    sum + w.sets.filter(s => s).length, 0
  );

  const totalSets = currentRoutine.workouts.reduce((sum, w) => 
    sum + w.sets.length, 0
  );

  const progress = totalSets > 0 ? Math.round((totalCompletedSets / totalSets) * 100) : 0;

  useEffect(() => {
    if (progress === 100 && !showVictory) {
      setCountdownRunning(false);
      setShowVictory(true);
    }
  }, [progress]);

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={styles.headerTitle}>Workout</Text>
            </View>
          </View>

          <View style={styles.routineNameCard}>
            <View style={styles.routineNameContent}>
              <Text style={styles.routineNameLabel}>Routine</Text>
              <TouchableOpacity onPress={() => setShowRoutineDropdown(true)} style={styles.routineNameSelector}>
                <Text style={styles.routineName}>{currentRoutineName}</Text>
                <View style={styles.dropdownArrow}>
                  <Text style={styles.dropdownArrowText}>▼</Text>
                </View>
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={styles.editNameButton} onPress={handleOpenEditName}>
              <Edit3 size={20} color={COLORS.white} />
            </TouchableOpacity>
          </View>

          <View style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Today's Progress</Text>
              <Text style={styles.progressPercent}>{progress}%</Text>
            </View>
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBar, { width: `${progress}%` }]} />
            </View>
          </View>

          <View style={styles.timerCard}>
            <TouchableOpacity style={styles.timerHeader} onPress={() => setShowTimerModal(true)}>
              <Text style={styles.timerLabel}>Timer</Text>
              <Edit3 size={18} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.timerValue}>{formatTime(countdownRemaining)}</Text>
            <View style={styles.timerControls}>
              <TouchableOpacity
                style={styles.timerButton}
                onPress={() => setCountdownRunning(!countdownRunning)}
              >
                {countdownRunning ? (
                  <Pause size={20} color={COLORS.white} />
                ) : (
                  <Play size={20} color={COLORS.white} />
                )}
                <Text style={styles.timerButtonText}>
                  {countdownRunning ? 'Pause' : 'Start'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.timerButton, styles.timerButtonReset]}
                onPress={() => {
                  setCountdownRemaining(countdownDuration);
                  setCountdownRunning(false);
                }}
              >
                <RotateCcw size={20} color={COLORS.textPrimary} />
                <Text style={styles.timerButtonTextReset}>Reset</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Exercises</Text>
            <TouchableOpacity onPress={() => setShowAddExerciseModal(true)}>
              <Text style={styles.addButtonText}>Add</Text>
            </TouchableOpacity>
          </View>

          {currentRoutine.workouts.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No exercises yet!</Text>
              <Text style={styles.emptySubtext}>Tap Add to get started</Text>
            </View>
          ) : (
            currentRoutine.workouts.map((workout) => {
              const completedSets = workout.sets.filter(s => s).length;
              const totalSetsForWorkout = workout.sets.length;
              return (
                <View key={workout.id} style={styles.exerciseCard}>
                  <View style={styles.exerciseHeader}>
                    <View style={styles.exerciseHeaderLeft}>
                      <View style={[
                        styles.exerciseIcon,
                        completedSets === totalSetsForWorkout && styles.exerciseIconComplete
                      ]}>
                        <Dumbbell 
                          size={20} 
                          color={completedSets === totalSetsForWorkout ? COLORS.white : COLORS.primary} 
                        />
                      </View>
                      <View style={styles.exerciseInfo}>
                        <Text style={styles.exerciseName}>{workout.name}</Text>
                        <View style={styles.exerciseMetaRow}>
                          <Text style={styles.exerciseSets}>
                            {completedSets} / {totalSetsForWorkout} sets
                          </Text>
                          <View style={styles.repsBadge}>
                            <Text style={styles.repsBadgeText}>
                            × {workout.reps}
                            </Text>
                          </View>
                          <View style={styles.weightBadge}>
                            <Text style={styles.weightBadgeText}>
                              {workout.weights && workout.weights[0] 
                                ? `${workout.weights[0]} kg` 
                                : '-- kg'}
                            </Text>
                          </View>
                        </View>
                      </View>
                    </View>
                    <View style={styles.exerciseActions}>
                      <TouchableOpacity onPress={() => handleOpenEditExercise(workout.id)} style={styles.exerciseActionButton}>
                        <Edit3 size={18} color={COLORS.primary} />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => handleRemoveWorkout(workout.id)} style={styles.exerciseActionButton}>
                        <Trash2 size={18} color={COLORS.textLight} />
                      </TouchableOpacity>
                    </View>
                  </View>
                  <View style={styles.exerciseSetsContainer}>
                    {workout.sets.map((completed, setIndex) => (
                      <TouchableOpacity
                        key={setIndex}
                        style={[styles.setChip, completed && styles.setChipComplete]}
                        onPress={() => handleSetToggle(workout.id, setIndex)}
                      >
                        <Text style={[styles.setChipText, completed && styles.setChipTextComplete]}>
                          Set {setIndex + 1}
                        </Text>
                      </TouchableOpacity>
                    ))}
                    <TouchableOpacity
                      style={styles.addSetChip}
                      onPress={() => handleAddSet(workout.id)}
                    >
                      <Plus size={16} color={COLORS.primary} />
                      <Text style={styles.addSetChipText}>Add Set</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}

          <View style={styles.bottomPadding} />
        </View>
      </ScrollView>

      {currentRoutine.workouts.length > 0 && (
        <View style={styles.finishButtonContainer}>
          {progress === 100 ? (
            <TouchableOpacity
              style={styles.resetButton}
              onPress={handleResetWorkout}
              activeOpacity={0.8}
            >
              <RotateCcw size={20} color={COLORS.white} style={{ marginRight: 8 }} />
              <Text style={styles.resetButtonText}>RESET WORKOUT</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.finishButton, (totalCompletedSets === 0) && styles.finishButtonDisabled]}
              onPress={handleFinishWorkout}
              disabled={totalCompletedSets === 0}
              activeOpacity={0.8}
            >
              <Text style={styles.finishButtonText}>FINISH WORKOUT</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <Modal transparent visible={showEditNameModal} animationType="fade" statusBarTranslucent>
        <Pressable style={styles.modalOverlay} onPress={() => setShowEditNameModal(false)} />
        <View style={styles.modalWrapper}>
          <KeyboardAvoidingView
            style={{ width: '100%' }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          >
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <TouchableOpacity onPress={() => setShowEditNameModal(false)}>
                  <Text style={styles.modalCancel}>Cancel</Text>
                </TouchableOpacity>
                <Text style={styles.modalTitle}>Routine Name</Text>
                <TouchableOpacity onPress={handleSaveName}>
                  <Text style={styles.modalSave}>Save</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.modalBody}>
                <TextInput
                  style={styles.modalInput}
                  value={tempName}
                  onChangeText={setTempName}
                  placeholder="Enter routine name"
                  placeholderTextColor={COLORS.textLight}
                  autoFocus
                />
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      <Modal transparent visible={showTimerModal} animationType="fade" statusBarTranslucent>
        <Pressable style={styles.modalOverlay} onPress={() => setShowTimerModal(false)} />
        <View style={styles.modalWrapper}>
          <KeyboardAvoidingView
            style={{ width: '100%' }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          >
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <TouchableOpacity onPress={() => setShowTimerModal(false)}>
                  <Text style={styles.modalCancel}>Cancel</Text>
                </TouchableOpacity>
                <Text style={styles.modalTitle}>Set Timer</Text>
                <TouchableOpacity onPress={handleSaveTimer}>
                  <Text style={styles.modalSave}>Save</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.modalBody}>
                <View style={styles.timerInputsContainer}>
                  <View style={styles.timerInputGroup}>
                    <Text style={styles.timerInputLabel}>Minutes</Text>
                    <TextInput
                      style={styles.timerNumberInput}
                      keyboardType="numeric"
                      value={timerMinutes}
                      onChangeText={(text) => {
                        const num = parseInt(text) || 0;
                        if (num >= 0 && num <= 180) {
                          setTimerMinutes(text);
                        }
                      }}
                      placeholder="45"
                      placeholderTextColor={COLORS.textLight}
                      maxLength={3}
                    />
                  </View>
                  <Text style={styles.timerSeparator}>:</Text>
                  <View style={styles.timerInputGroup}>
                    <Text style={styles.timerInputLabel}>Seconds</Text>
                    <TextInput
                      style={styles.timerNumberInput}
                      keyboardType="numeric"
                      value={timerSeconds}
                      onChangeText={(text) => {
                        const num = parseInt(text) || 0;
                        if (num >= 0 && num <= 59) {
                          setTimerSeconds(text.padStart(2, '0'));
                        }
                      }}
                      placeholder="00"
                      placeholderTextColor={COLORS.textLight}
                      maxLength={2}
                    />
                  </View>
                </View>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      <Modal transparent visible={showAddExerciseModal} animationType="fade" statusBarTranslucent>
        <Pressable style={styles.modalOverlay} onPress={() => setShowAddExerciseModal(false)} />
        <View style={styles.modalWrapper}>
          <KeyboardAvoidingView
            style={{ width: '100%' }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          >
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <TouchableOpacity onPress={() => setShowAddExerciseModal(false)}>
                  <Text style={styles.modalCancel}>Cancel</Text>
                </TouchableOpacity>
                <Text style={styles.modalTitle}>Add Exercise</Text>
                <TouchableOpacity onPress={handleAddExercise}>
                  <Text style={[styles.modalSave, !newExerciseName.trim() && styles.modalSaveDisabled]}>Add</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.modalBody}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Exercise Name</Text>
                  <TextInput
                    style={styles.modalInput}
                    value={newExerciseName}
                    onChangeText={setNewExerciseName}
                    placeholder="e.g., Barbell Squat"
                    placeholderTextColor={COLORS.textLight}
                  />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Number of Sets</Text>
                  <TextInput
                    style={styles.modalInput}
                    keyboardType="numeric"
                    value={newExerciseSets}
                    onChangeText={setNewExerciseSets}
                    placeholder="3"
                    placeholderTextColor={COLORS.textLight}
                  />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Reps</Text>
                  <TextInput
                    style={styles.modalInput}
                    value={newExerciseReps}
                    onChangeText={setNewExerciseReps}
                    placeholder="10-12"
                    placeholderTextColor={COLORS.textLight}
                  />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Exercise Type</Text>
                  <View style={styles.exerciseTypeContainer}>
                    <TouchableOpacity
                      style={[styles.exerciseTypeButton, newExerciseType === 'compound' && styles.exerciseTypeButtonSelected]}
                      onPress={() => setNewExerciseType('compound')}
                    >
                      <Text style={[styles.exerciseTypeButtonText, newExerciseType === 'compound' && styles.exerciseTypeButtonTextSelected]}>
                        Compound
                      </Text>
                      <Text style={styles.exerciseTypeSubtext}>90 sec rest</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.exerciseTypeButton, newExerciseType === 'isolation' && styles.exerciseTypeButtonSelected]}
                      onPress={() => setNewExerciseType('isolation')}
                    >
                      <Text style={[styles.exerciseTypeButtonText, newExerciseType === 'isolation' && styles.exerciseTypeButtonTextSelected]}>
                        Isolation
                      </Text>
                      <Text style={styles.exerciseTypeSubtext}>60 sec rest</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      <Modal transparent visible={showEditExerciseModal} animationType="fade" statusBarTranslucent>
        <Pressable style={styles.modalOverlay} onPress={() => setShowEditExerciseModal(false)} />
        <View style={styles.modalWrapper}>
          <KeyboardAvoidingView
            style={{ width: '100%' }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          >
            <ScrollView style={{ maxHeight: '80%' }} showsVerticalScrollIndicator={false}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <TouchableOpacity onPress={() => setShowEditExerciseModal(false)}>
                    <Text style={styles.modalCancel}>Cancel</Text>
                  </TouchableOpacity>
                  <Text style={styles.modalTitle}>Edit Exercise</Text>
                  <TouchableOpacity onPress={handleSaveEditExercise}>
                    <Text style={[styles.modalSave, !editExerciseName.trim() && styles.modalSaveDisabled]}>Save</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.modalBody}>
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Exercise Name</Text>
                    <TextInput
                      style={styles.modalInput}
                      value={editExerciseName}
                      onChangeText={setEditExerciseName}
                      placeholder="Enter exercise name"
                      placeholderTextColor={COLORS.textLight}
                      autoFocus
                    />
                  </View>
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Number of Sets</Text>
                    <TextInput
                      style={styles.modalInput}
                      keyboardType="numeric"
                      value={editExerciseSets}
                      onChangeText={(text) => {
                        const num = parseInt(text) || 0;
                        if (num >= 0 && num <= 20) {
                          setEditExerciseSets(text);
                        }
                      }}
                      placeholder="3"
                      placeholderTextColor={COLORS.textLight}
                    />
                  </View>
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Reps</Text>
                    <TextInput
                      style={styles.modalInput}
                      value={editExerciseReps}
                      onChangeText={setEditExerciseReps}
                      placeholder="10-12"
                      placeholderTextColor={COLORS.textLight}
                    />
                  </View>
                  
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Weight (kg)</Text>
                    <View style={styles.singleWeightEditRow}>
                      <TextInput
                        style={styles.singleWeightEditInput}
                        keyboardType="numeric"
                        placeholder="0"
                        placeholderTextColor={COLORS.textLight}
                        value={editExerciseWeight}
                        onChangeText={setEditExerciseWeight}
                      />
                      <Text style={styles.singleWeightEditUnit}>kg</Text>
                    </View>
                    <Text style={styles.weightHint}>This weight will apply to all sets</Text>
                  </View>
                  
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Exercise Type</Text>
                    <View style={styles.exerciseTypeContainer}>
                      <TouchableOpacity
                        style={[styles.exerciseTypeButton, editExerciseType === 'compound' && styles.exerciseTypeButtonSelected]}
                        onPress={() => setEditExerciseType('compound')}
                      >
                        <Text style={[styles.exerciseTypeButtonText, editExerciseType === 'compound' && styles.exerciseTypeButtonTextSelected]}>
                          Compound
                        </Text>
                        <Text style={styles.exerciseTypeSubtext}>90 sec rest</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.exerciseTypeButton, editExerciseType === 'isolation' && styles.exerciseTypeButtonSelected]}
                        onPress={() => setEditExerciseType('isolation')}
                      >
                        <Text style={[styles.exerciseTypeButtonText, editExerciseType === 'isolation' && styles.exerciseTypeButtonTextSelected]}>
                          Isolation
                        </Text>
                        <Text style={styles.exerciseTypeSubtext}>60 sec rest</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      <CoachingBottomSheet 
        visible={showCoaching} 
        onClose={() => setShowCoaching(false)}
        allExercises={allExercises}
      />
      
      {showRestTimer && (
        <RestTimerOverlay 
          timeLeft={restTimerRemaining} 
          totalTime={restTimerDuration} 
          exerciseName={currentRestExerciseName}
          isRunning={restTimerRunning}
          onDismiss={() => {
            setShowRestTimer(false);
            setRestTimerRunning(false);
          }}
          onTogglePause={() => setRestTimerRunning(!restTimerRunning)}
        />
      )}

      <Modal transparent visible={showRoutineDropdown} animationType="fade" statusBarTranslucent>
        <Pressable style={styles.modalOverlay} onPress={() => setShowRoutineDropdown(false)} />
        <View style={styles.modalWrapper}>
          <View style={[styles.modalContent, styles.dropdownModal]}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowRoutineDropdown(false)}>
                <Text style={styles.modalCancel}>Cancel</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Select Routine</Text>
              <View style={{ width: 60 }} />
            </View>
            <View style={styles.dropdownList}>
              {routineOptions.map((option, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.dropdownItem,
                    currentRoutineName === option && styles.dropdownItemSelected
                  ]}
                  onPress={() => {
                    loadRoutineByIndex(index);
                    setShowRoutineDropdown(false);
                  }}
                >
                  <Text style={[
                    styles.dropdownItemText,
                    currentRoutineName === option && styles.dropdownItemTextSelected
                  ]}>
                    {option}
                  </Text>
                  {currentRoutineName === option && (
                    <Text style={styles.checkMark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {showVictory && (
        <VictoryPopup 
          onClose={() => setShowVictory(false)}
          totalWorkouts={currentRoutine.workouts.length}
          completedSets={totalCompletedSets}
          duration={countdownDuration - countdownRemaining}
        />
      )}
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
  content: {
    paddingTop: 20,
    paddingBottom: 160,
  },
  header: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  routineNameCard: {
    marginHorizontal: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  routineNameContent: {
    flex: 1,
  },
  routineNameLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textLight,
    marginBottom: 4,
  },
  routineName: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  progressCard: {
    marginHorizontal: 24,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textLight,
  },
  progressPercent: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
  },
  progressBarContainer: {
    width: '100%',
    height: 8,
    backgroundColor: COLORS.surfaceVariant,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  exerciseActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  exerciseActionButton: {
    padding: 8,
    marginLeft: 8,
  },
  exerciseTypeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  exerciseTypeButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.borderLight,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
  },
  exerciseTypeButtonSelected: {
    borderColor: COLORS.primary,
    backgroundColor: `${COLORS.primary}10`,
  },
  exerciseTypeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  exerciseTypeButtonTextSelected: {
    color: COLORS.primary,
  },
  exerciseTypeSubtext: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 4,
  },
  editNameButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 16,
  },
  routineNameSelector: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dropdownArrow: {
    marginLeft: 8,
  },
  dropdownArrowText: {
    fontSize: 12,
    color: COLORS.primary,
  },
  dropdownModal: {
    maxHeight: '70%',
  },
  dropdownList: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 24,
  },
  dropdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: COLORS.surfaceVariant,
  },
  dropdownItemSelected: {
    backgroundColor: `${COLORS.primary}10`,
  },
  dropdownItemText: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.textPrimary,
    flex: 1,
  },
  dropdownItemTextSelected: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  timerCard: {
    marginHorizontal: 24,
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    alignItems: 'center',
  },
  timerHeader: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  timerLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: `${COLORS.white}E6`,
  },
  timerValue: {
    fontSize: 56,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: 20,
  },
  timerControls: {
    flexDirection: 'row',
    width: '100%',
  },
  timerButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: `${COLORS.white}20`,
    borderRadius: 12,
    paddingVertical: 12,
    marginRight: 12,
  },
  timerButtonReset: {
    backgroundColor: COLORS.white,
    marginRight: 0,
  },
  timerButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.white,
    marginLeft: 8,
  },
  timerButtonTextReset: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginLeft: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.primary,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textLight,
  },
  exerciseCard: {
    marginHorizontal: 20,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  exerciseHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  exerciseIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  exerciseIconComplete: {
    backgroundColor: COLORS.primary,
  },
  checkMark: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.white,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  exerciseMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  exerciseSets: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textLight,
  },
  repsBadge: {
    backgroundColor: `${COLORS.secondary}20`,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: `${COLORS.secondary}40`,
  },
  repsBadgeText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  weightBadge: {
    backgroundColor: `${COLORS.primary}20`,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: `${COLORS.primary}40`,
  },
  weightBadgeText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  exerciseSetsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  setChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceVariant,
    marginRight: 12,
    marginBottom: 12,
  },
  setChipComplete: {
    backgroundColor: COLORS.primary,
  },
  setChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  setChipTextComplete: {
    color: COLORS.white,
  },
  addSetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: `${COLORS.primary}10`,
    marginRight: 12,
    marginBottom: 12,
  },
  addSetChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
    marginLeft: 6,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modalContent: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    paddingTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  modalCancel: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  modalSave: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
  },
  modalSaveDisabled: {
    color: COLORS.textLight,
  },
  modalBody: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textLight,
    marginBottom: 8,
  },
  singleWeightEditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceVariant,
    borderRadius: 12,
    padding: 16,
  },
  singleWeightEditInput: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginRight: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  singleWeightEditUnit: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textLight,
  },
  weightHint: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textLight,
    marginTop: 8,
    fontStyle: 'italic',
  },
  modalInput: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: COLORS.surfaceVariant,
    borderRadius: 12,
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  timerInputsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  timerInputGroup: {
    flex: 1,
    alignItems: 'center',
  },
  timerInputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textLight,
    marginBottom: 8,
  },
  timerNumberInput: {
    width: 120,
    paddingHorizontal: 16,
    paddingVertical: 20,
    backgroundColor: COLORS.surfaceVariant,
    borderRadius: 16,
    fontSize: 40,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  timerSeparator: {
    fontSize: 40,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginHorizontal: 8,
    marginBottom: 8,
  },
  finishButtonContainer: {
    position: 'absolute',
    bottom: 20,
    left: 24,
    right: 24,
  },
  finishButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 32,
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  finishButtonDisabled: {
    backgroundColor: COLORS.textLight,
    shadowOpacity: 0,
    elevation: 0,
  },
  finishButtonText: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.secondary,
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 32,
    shadowColor: COLORS.secondary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  bottomPadding: {
    height: 140,
  },
});
