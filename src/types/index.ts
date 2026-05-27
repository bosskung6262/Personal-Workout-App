export interface Exercise {
  id: string;
  name: string;
  force: string;
  level: string;
  mechanic: string;
  equipment: string;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  instructions: string[];
  category: string;
  images: string[];
}

export interface WorkoutItem {
  id: string;
  name: string;
  sets: boolean[];
  weights: string[];
  reps: string;
  gifUrl: string;
  exerciseType: 'compound' | 'isolation';
}

export interface CardioItem {
  id: string;
  name: string;
  duration: number;
  isCompleted: boolean;
}

export interface DailyRoutine {
  date: string;
  workouts: WorkoutItem[];
  cardio: CardioItem[];
}

export interface ProteinLog {
  id: string;
  name: string;
  amount: number;
  timestamp: Date;
}

export interface WorkoutDay {
  date: string;
  completedSets: number;
  totalMinutes: number;
}
