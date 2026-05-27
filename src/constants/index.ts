export const COLORS = {
  primary: '#4A7C59',
  primaryLight: '#8FC79A',
  primaryDark: '#2D5A3D',
  primaryContainer: '#8FC79A',
  onPrimary: '#FFFFFF',
  onPrimaryContainer: '#2D5A3D',
  secondary: '#D4A574',
  secondaryLight: '#E8C9A0',
  secondaryDark: '#B8864D',
  background: '#FAF8F5',
  surface: '#FFFFFF',
  surfaceVariant: '#F0EBE3',
  surfaceContainerLow: '#F7F4EF',
  surfaceContainer: '#F0EBE3',
  surfaceContainerHigh: '#E6E0D7',
  surfaceContainerHighest: '#DCD5CA',
  card: '#FFFFFF',
  textPrimary: '#2C3E2F',
  textSecondary: '#5A6B5E',
  textLight: '#8B9B8E',
  onSurface: '#2C3E2F',
  onSurfaceVariant: '#5A6B5E',
  border: '#D4D4D4',
  borderLight: '#E8E8E8',
  outline: '#8B9B8E',
  outlineVariant: '#D4D4D4',
  success: '#4A7C59',
  warning: '#E8A838',
  danger: '#D64545',
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
  divider: '#E8E8E8',
};

export const API_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist';
export const EXERCISES_API = `${API_BASE}/exercises.json`;

export const muscleGroupMap: Record<string, string> = {
  chest: 'อก',
  back: 'หลัง',
  legs: 'ขา',
  shoulders: 'ไหล่',
  biceps: 'หน้าแขน',
  triceps: 'หลังแขน',
  forearms: 'ปลายแขน',
  abs: 'หน้าท้อง',
  glutes: 'สะโพก',
};

export const MOTIVATIONAL_QUOTES = [
  'วันนี้คุณพร้อมจะชนะตัวเองในยิมหรือยัง? 🏋️',
  'ทุกเซ็ตที่คุณทำ คือการลงทุนในตัวเองที่ดีที่สุด 💪',
  'ความเจ็บปวดวันนี้ คือความแข็งแกร่งของพรุ่งนี้ 🔥',
  'อย่าหยุดเมื่อเหนื่อย หยุดเมื่อทำสำเร็จแล้ว 🏆',
  'ร่างกายที่แข็งแรงเริ่มต้นจากความตั้งใจที่แน่วแน่ 💯',
  'ทุกก้าวที่คุณเดินเข้ายิม คือชัยชนะเล็กๆ ที่ยิ่งใหญ่ ⭐',
];

export const mockApiDelay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
