import React from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, StatusBar } from 'react-native';
import { X, Play, Pause } from 'lucide-react-native';
import { COLORS } from '../constants';

interface RestTimerOverlayProps {
  timeLeft: number;
  totalTime: number;
  exerciseName: string;
  isRunning: boolean;
  onDismiss: () => void;
  onTogglePause: () => void;
}

export default function RestTimerOverlay({ 
  timeLeft, 
  totalTime, 
  exerciseName, 
  isRunning, 
  onDismiss, 
  onTogglePause 
}: RestTimerOverlayProps) {
  const isComplete = timeLeft === 0;
  const progress = totalTime > 0 ? (totalTime - timeLeft) / totalTime : 0;
  
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const circumference = 2 * Math.PI * 80;
  const strokeDashoffset = circumference - progress * circumference;

  return (
    <Modal
      visible={true}
      transparent={true}
      animationType="fade"
      statusBarTranslucent={true}
    >
      <StatusBar barStyle="light-content" />
      <View style={styles.overlay}>
        <View style={styles.container}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={onDismiss}
          >
            <X size={28} color={COLORS.white} />
          </TouchableOpacity>
          
          <Text style={[styles.statusText, { color: isComplete ? COLORS.secondary : COLORS.white }]}>
            {isComplete ? 'REST COMPLETE!' : 'REST TIME'}
          </Text>
          
          <Text style={styles.exerciseName} numberOfLines={2}>
            {exerciseName}
          </Text>
          
          <View style={styles.timerContainer}>
            <View style={styles.circleContainer}>
              <View style={[styles.progressCircle, { borderColor: isComplete ? COLORS.secondary : COLORS.primary }]}>
                <Text style={[styles.timerText, { color: isComplete ? COLORS.secondary : COLORS.white }]}>
                  {formatTime(timeLeft)}
                </Text>
              </View>
            </View>
          </View>
          
          <Text style={styles.messageText}>
            {isComplete 
              ? 'Ready to crush the next set! 💪' 
              : isRunning 
                ? 'Take a moment to recover' 
                : 'Tap resume when you are ready'
            }
          </Text>
          
          <TouchableOpacity
            style={[
              styles.actionButton,
              { backgroundColor: isComplete ? COLORS.secondary : COLORS.primary }
            ]}
            onPress={isComplete ? onDismiss : onTogglePause}
            activeOpacity={0.8}
          >
            {!isComplete && (
              isRunning ? <Pause size={20} color={COLORS.white} /> : <Play size={20} color={COLORS.white} />
            )}
            <Text style={styles.actionButtonText}>
              {isComplete ? 'CONTINUE WORKOUT' : isRunning ? 'PAUSE' : 'RESUME'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  container: {
    width: '100%',
    maxWidth: 340,
    padding: 32,
    borderRadius: 32,
    backgroundColor: 'rgba(44, 62, 47, 0.95)',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.5,
    shadowRadius: 40,
    elevation: 20,
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 3,
    marginBottom: 12,
  },
  exerciseName: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.white,
    textAlign: 'center',
    marginBottom: 32,
  },
  timerContainer: {
    marginBottom: 32,
  },
  circleContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  timerText: {
    fontSize: 44,
    fontWeight: '800',
    letterSpacing: 1,
  },
  messageText: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    marginBottom: 28,
    lineHeight: 22,
  },
  actionButton: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
});
