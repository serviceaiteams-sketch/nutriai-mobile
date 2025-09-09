import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

type RootStackParamList = {
  Auth: undefined;
  Dashboard: undefined;
  BeFit: { userName?: string } | undefined;
};

type Props = NativeStackScreenProps<RootStackParamList, 'BeFit'>;

type WorkoutExercise = {
  exercise: string;
  duration?: string;
  sets?: number;
  reps?: string;
  rest?: string;
  description?: string;
  focus?: string;
};

type WorkoutPlan = {
  planName: string;
  category: string;
  totalDuration: number;
  intensity: string;
  focus: string;
  warmUp: WorkoutExercise[];
  mainWorkout: WorkoutExercise[];
  coolDown: WorkoutExercise[];
};

const moodOptions = [
  {
    id: 'energetic',
    label: 'Energetic',
    description: 'Ready for intense training',
    intensity: 'high',
    duration: 60,
    focus: 'Strength and endurance',
  },
  {
    id: 'light',
    label: 'Light workout',
    description: 'Gentle, low-impact session',
    intensity: 'low',
    duration: 30,
    focus: 'Mobility and recovery',
  },
  {
    id: 'weight-loss',
    label: 'Weight loss',
    description: 'High-calorie burn focus',
    intensity: 'high',
    duration: 45,
    focus: 'Cardio & HIIT',
  },
  {
    id: 'muscle-gain',
    label: 'Muscle gain',
    description: 'Progressive resistance',
    intensity: 'high',
    duration: 75,
    focus: 'Hypertrophy',
  },
];

export default function BeFitScreen({ route, navigation }: Props) {
  const userName = route.params?.userName || 'User';
  const [selectedMoodId, setSelectedMoodId] = useState<string | null>(null);
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);

  const generateMockPlan = () => {
    const mood = moodOptions.find(m => m.id === selectedMoodId);
    if (!mood) {
      Alert.alert('Select mood', 'Please choose how you feel to personalize the plan.');
      return;
    }

    const base: WorkoutPlan = {
      planName: `AI Personalized Plan for ${userName} – ${mood.label}`,
      category: 'Custom',
      totalDuration: mood.duration,
      intensity: mood.intensity,
      focus: mood.focus,
      warmUp: [
        { exercise: 'Dynamic stretching', duration: '5', description: 'Full-body mobility' },
        { exercise: 'Arm circles + hip openers', duration: '3', description: 'Joint prep' },
      ],
      mainWorkout: [
        { exercise: 'Squats', sets: 3, reps: '12-15', rest: '60s', description: 'Lower body strength' },
        { exercise: 'Push-ups', sets: 3, reps: '10-12', rest: '60s', description: 'Upper body strength' },
        { exercise: 'Plank', sets: 3, reps: '30-45s', rest: '45s', description: 'Core stability' },
      ],
      coolDown: [
        { exercise: 'Hamstring stretch', duration: '2', description: 'Lower body release' },
        { exercise: 'Child’s pose + breathing', duration: '3', description: 'Relax and recover' },
      ],
    };

    // Simple adjustments based on mood
    if (mood.id === 'weight-loss') {
      base.mainWorkout.unshift({ exercise: 'Jumping jacks', sets: 3, reps: '45s', rest: '30s', description: 'Raise heart rate' });
    } else if (mood.id === 'muscle-gain') {
      base.mainWorkout.push({ exercise: 'Dumbbell rows', sets: 3, reps: '10-12', rest: '60s', description: 'Back strength' });
    }

    setPlan(base);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        <View style={styles.header}>
          <Text style={styles.title}>💪 BeFit</Text>
          <Text style={styles.subtitle}>Personalized workouts for {userName}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>How do you feel today?</Text>
          <View style={styles.moodGrid}>
            {moodOptions.map((m) => (
              <TouchableOpacity
                key={m.id}
                style={[styles.moodCard, selectedMoodId === m.id && styles.moodCardActive]}
                onPress={() => setSelectedMoodId(m.id)}
              >
                <Text style={styles.moodTitle}>{m.label}</Text>
                <Text style={styles.moodDesc}>{m.description}</Text>
                <Text style={styles.moodMeta}>{m.duration} min • {m.intensity}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.generateBtn} onPress={generateMockPlan}>
            <Text style={styles.generateBtnText}>Generate Plan</Text>
          </TouchableOpacity>
        </View>

        {plan && (
          <View style={styles.section}>
            <Text style={styles.planTitle}>{plan.planName}</Text>
            <View style={styles.planRow}>
              <Text style={styles.planPill}>{plan.category}</Text>
              <Text style={styles.planPill}>{plan.totalDuration} min</Text>
              <Text style={styles.planPill}>{plan.intensity}</Text>
            </View>

            <View style={styles.block}>
              <Text style={styles.blockTitle}>Warm Up</Text>
              {plan.warmUp.map((ex, idx) => (
                <Text key={`wu-${idx}`} style={styles.itemText}>• {ex.exercise} {ex.duration ? `– ${ex.duration} min` : ''}</Text>
              ))}
            </View>

            <View style={styles.block}>
              <Text style={styles.blockTitle}>Main Workout</Text>
              {plan.mainWorkout.map((ex, idx) => (
                <Text key={`mw-${idx}`} style={styles.itemText}>
                  • {ex.exercise} – {ex.sets || 3} x {ex.reps || '10-12'} {ex.rest ? `(rest ${ex.rest})` : ''}
                </Text>
              ))}
            </View>

            <View style={styles.block}>
              <Text style={styles.blockTitle}>Cool Down</Text>
              {plan.coolDown.map((ex, idx) => (
                <Text key={`cd-${idx}`} style={styles.itemText}>• {ex.exercise} {ex.duration ? `– ${ex.duration} min` : ''}</Text>
              ))}
            </View>
          </View>
        )}

        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>Back</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: { backgroundColor: '#0ea5e9', padding: 22, alignItems: 'center', borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: 'white',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#e0f2fe',
  },
  section: { backgroundColor: 'white', margin: 16, padding: 16, borderRadius: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.12, shadowRadius: 6, elevation: 4 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0f172a',
    marginBottom: 10,
  },
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  moodCard: { width: '48%', marginBottom: 12, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', backgroundColor: 'white' },
  moodCardActive: { borderColor: '#7c3aed', backgroundColor: '#ede9fe' },
  moodTitle: { fontSize: 16, fontWeight: '800', color: '#4c1d95', marginBottom: 4 },
  moodDesc: { fontSize: 12, color: '#6b7280', marginBottom: 6 },
  moodMeta: { fontSize: 12, color: '#7c3aed', fontWeight: '700' },
  generateBtn: { marginTop: 8, backgroundColor: '#7c3aed', padding: 12, borderRadius: 10, alignItems: 'center' },
  generateBtnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  planTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 10,
  },
  planRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  planPill: {
    marginRight: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#f3f4f6',
    borderRadius: 999,
    fontSize: 12,
    color: '#374151',
  },
  block: {
    marginTop: 8,
  },
  blockTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 6,
  },
  itemText: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 4,
  },
  backBtn: {
    alignSelf: 'center',
    backgroundColor: '#111827',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 20,
  },
  backBtnText: {
    color: 'white',
    fontWeight: '600',
  },
});


