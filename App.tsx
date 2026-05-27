import React, { useState, useEffect, useCallback } from 'react';
import { View, TouchableOpacity, Text, StatusBar, StyleSheet } from 'react-native';
import { COLORS, mockApiDelay } from './src/constants';
import { WorkoutItem, ProteinLog, DailyRoutine, CardioItem } from './src/types';
import { getProteinLogDb } from './src/db';
import WorkoutScreen from './src/screens/WorkoutScreen';
import ProteinScreen from './src/screens/ProteinScreen';
import FloatingBottomNavBar from './src/components/FloatingBottomNavBar';
import LoadingScreen from './src/components/LoadingScreen';
import ErrorScreen from './src/components/ErrorScreen';

const getTodayDate = () => new Date().toISOString().split('T')[0];

const defaultCardio: CardioItem[] = [
  { id: 'cardio-1', name: 'Incline Walk', duration: 30, isCompleted: false },
  { id: 'cardio-2', name: 'Bike', duration: 30, isCompleted: false },
];

const createWorkout = (name: string, sets: number, reps: string, exerciseType: 'compound' | 'isolation' = 'isolation'): WorkoutItem => ({
  id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
  name,
  sets: new Array(sets).fill(false),
  weights: new Array(sets).fill(''),
  reps,
  gifUrl: '',
  exerciseType,
});

const day1Routine: DailyRoutine = {
  date: '',
  workouts: [
    createWorkout('Machine Incline Press', 3, '8-12', 'compound'),
    createWorkout('Machine Chest Press', 2, '10-12', 'compound'),
    createWorkout('Wide Grip Lat Pulldown', 4, '10-12', 'compound'),
    createWorkout('Chest Supported Row Machine', 2, '10-12', 'compound'),
    createWorkout('Cable Lateral Raise', 4, '12-15', 'isolation'),
    createWorkout('Rear Delt Fly Machine', 2, '15', 'isolation'),
    createWorkout('Rope Pushdown', 2, '10-12', 'isolation'),
    createWorkout('Machine Curl', 2, '10-12', 'isolation'),
    createWorkout('Hanging Knee Raise', 2, '15', 'isolation'),
  ],
  cardio: [],
};

const day2Routine: DailyRoutine = {
  date: '',
  workouts: [
    createWorkout('Leg Press', 3, '10-12', 'compound'),
    createWorkout('Leg Extension', 2, '12-15', 'isolation'),
    createWorkout('Seated Leg Curl', 3, '12-15', 'isolation'),
    createWorkout('Standing Calf Raise', 3, '12-20', 'isolation'),
    createWorkout('Plank', 2, '60 sec', 'isolation'),
  ],
  cardio: [],
};

const day3Routine: DailyRoutine = {
  date: '',
  workouts: [],
  cardio: [
    { id: 'cardio-day3-1', name: 'Incline Walk', duration: 30, isCompleted: false },
    { id: 'cardio-day3-2', name: 'Bike', duration: 20, isCompleted: false },
  ],
};

const day4Routine: DailyRoutine = {
  date: '',
  workouts: [
    createWorkout('Machine Incline Press', 2, '10', 'compound'),
    createWorkout('Machine Chest Press', 2, '10', 'compound'),
    createWorkout('Close Grip Lat Pulldown', 3, '10-12', 'compound'),
    createWorkout('Seated Cable Row', 3, '10-12', 'compound'),
    createWorkout('Straight Arm Pulldown', 2, '12-15', 'isolation'),
    createWorkout('Machine Shoulder Press', 2, '10-12', 'compound'),
    createWorkout('Cable Lateral Raise', 4, '12-15', 'isolation'),
    createWorkout('Rear Delt Fly', 2, '15', 'isolation'),
    createWorkout('Overhead Rope Extension', 2, '12', 'isolation'),
    createWorkout('Preacher Curl Machine', 2, '12', 'isolation'),
  ],
  cardio: [],
};

const day5Routine: DailyRoutine = {
  date: '',
  workouts: [
    createWorkout('Hack Squat', 3, '8-10', 'compound'),
    createWorkout('Romanian Deadlift Machine', 3, '10-12', 'compound'),
    createWorkout('Leg Curl', 2, '12-15', 'isolation'),
    createWorkout('Back Extension', 2, '15', 'isolation'),
    createWorkout('Seated Calf Raise', 3, '15-20', 'isolation'),
    createWorkout('Hanging Knee Raise', 2, '15', 'isolation'),
  ],
  cardio: [],
};

const routines = [
  { name: 'Day 1 – Upper A', routine: day1Routine },
  { name: 'Day 2 – Lower A', routine: day2Routine },
  { name: 'Day 3 – Rest / Cardio', routine: day3Routine },
  { name: 'Day 4 – Upper B', routine: day4Routine },
  { name: 'Day 5 – Lower B', routine: day5Routine },
];

export default function App() {
  const [activeTab, setActiveTab] = useState(0);
  const [isReady, setIsReady] = useState(false);

  const [dailyRoutines, setDailyRoutines] = useState<Record<string, DailyRoutine>>({});
  const [routineNames, setRoutineNames] = useState<Record<string, string>>({});
  const [currentDate, setCurrentDate] = useState(getTodayDate());
  const [currentRoutineState, setCurrentRoutineState] = useState<DailyRoutine | null>(null);
  const [proteinLogs, setProteinLogs] = useState<ProteinLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadRoutineByIndex = (index: number) => {
    const selectedRoutine = routines[index];
    const newRoutine: DailyRoutine = {
      date: currentDate,
      workouts: selectedRoutine.routine.workouts.map(w => ({
        ...w,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        sets: new Array(w.sets.length).fill(false),
        weights: new Array(w.sets.length).fill(''),
        reps: w.reps,
      })),
      cardio: selectedRoutine.routine.cardio.map(c => ({
        ...c,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        isCompleted: false,
      })),
    };
    setCurrentRoutineState(newRoutine);
    setDailyRoutines((prev) => ({
      ...prev,
      [currentDate]: newRoutine,
    }));
    setCurrentRoutineName(selectedRoutine.name);
  };

  const getCurrentRoutine = () => {
    if (dailyRoutines[currentDate]) {
      return {
        ...dailyRoutines[currentDate],
        workouts: dailyRoutines[currentDate].workouts.map(w => ({
          ...w,
          weights: w.weights || new Array(w.sets.length).fill(''),
          reps: w.reps,
        })),
      };
    }
    
    const date = new Date(currentDate);
    const dayIndex = (date.getDay() + 6) % 7;
    const routineIndex = dayIndex % routines.length;
    const selectedRoutine = routines[routineIndex];
    
    return {
      date: currentDate,
      workouts: selectedRoutine.routine.workouts.map(w => ({
        ...w,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        sets: new Array(w.sets.length).fill(false),
        weights: new Array(w.sets.length).fill(''),
        reps: w.reps,
      })),
      cardio: selectedRoutine.routine.cardio.map(c => ({
        ...c,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        isCompleted: false,
      })),
    };
  };

  const getCurrentRoutineNameFromDate = () => {
    const date = new Date(currentDate);
    const dayIndex = (date.getDay() + 6) % 7;
    const routineIndex = dayIndex % routines.length;
    return routines[routineIndex].name;
  };

  const fetchAllData = useCallback(async () => {
    try {
      setIsLoading(true);
      await mockApiDelay(300);
      setProteinLogs(getProteinLogDb());
      setIsReady(true);
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  useEffect(() => {
    if (!dailyRoutines[currentDate]) {
      setCurrentRoutineState(getCurrentRoutine());
    } else {
      setCurrentRoutineState(dailyRoutines[currentDate]);
    }
  }, [currentDate, dailyRoutines]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  const currentRoutine = currentRoutineState || getCurrentRoutine();
  const getCurrentRoutineName = () => {
    return routineNames[currentDate] || getCurrentRoutineNameFromDate();
  };
  const setCurrentRoutineName = (name: string) => {
    setRoutineNames((prev) => ({
      ...prev,
      [currentDate]: name,
    }));
  };

  const setCurrentRoutine = (routine: DailyRoutine | ((prev: DailyRoutine) => DailyRoutine)) => {
    const newRoutine = typeof routine === 'function' 
      ? routine(currentRoutineState || { date: currentDate, workouts: [], cardio: [...defaultCardio] })
      : routine;
    setCurrentRoutineState(newRoutine);
    setDailyRoutines((prev) => ({
      ...prev,
      [currentDate]: newRoutine,
    }));
  };

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: COLORS.background }]}>
      <StatusBar 
        barStyle="dark-content" 
        backgroundColor={COLORS.background} 
        translucent={true}
      />
      
      <View style={{ flex: 1 }}>
        {activeTab === 0 && (
          <View style={{ flex: 1 }}>
            <WorkoutScreen
              currentRoutine={currentRoutine}
              setCurrentRoutine={setCurrentRoutine}
              currentDate={currentDate}
              setCurrentDate={setCurrentDate}
              currentRoutineName={getCurrentRoutineName()}
              setCurrentRoutineName={setCurrentRoutineName}
              loadRoutineByIndex={loadRoutineByIndex}
            />
          </View>
        )}
        {activeTab === 1 && (
          <View style={{ flex: 1 }}>
            <ProteinScreen
              proteinLogs={proteinLogs}
              setProteinLogs={setProteinLogs}
            />
          </View>
        )}
      </View>

      <FloatingBottomNavBar activeTab={activeTab} onTabChange={setActiveTab} />
    </View>
  );
}
