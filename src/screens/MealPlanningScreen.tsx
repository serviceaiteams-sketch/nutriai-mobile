import React, { useState } from 'react';
import { SafeAreaView, ScrollView, View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator, Alert } from 'react-native';
import axios from 'axios';
import API_CONFIG from '../config/api';

export default function MealPlanningScreen() {
  const [weekStart, setWeekStart] = useState<string>(new Date().toISOString().slice(0,10));
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<any>(null);

  const generate = async () => {
    try {
      setLoading(true);
      const res = await axios.post(API_CONFIG.ENDPOINTS.MEAL_PLANNING_GENERATE_DYNAMIC, {
        weekStart,
        preferences: {
          mood: 'neutral',
          activityLevel: 'moderate',
          foodSourceRestriction: 'non_vegetarian',
          dietaryPattern: 'balanced',
          cuisinePreference: 'indian',
          healthConditions: [],
          calorieTarget: 2000,
          cookingTime: 'medium',
          servings: 2,
          budget: 'normal',
        }
      });
      setPlan(res.data?.mealPlan || res.data);
    } catch (e) {
      Alert.alert('Error', 'Failed to generate meal plan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      <ScrollView contentInsetAdjustmentBehavior="automatic" style={{ padding: 16 }}>
        <Text style={styles.title}>Meal Planning</Text>
        <Text style={styles.sub}>Generate a weekly plan</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Week Start (YYYY-MM-DD)</Text>
          <TextInput value={weekStart} onChangeText={setWeekStart} style={styles.input} />
          <TouchableOpacity style={styles.button} onPress={generate} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Generate</Text>}
          </TouchableOpacity>
        </View>

        {plan && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Plan</Text>
            {plan?.days?.map((d:any, i:number) => (
              <View key={i} style={styles.dayRow}>
                <Text style={styles.dayTitle}>{d.day} - {d.date}</Text>
                <Text style={styles.mealLine}>Breakfast: {d.meals?.breakfast?.name}</Text>
                <Text style={styles.mealLine}>Lunch: {d.meals?.lunch?.name}</Text>
                <Text style={styles.mealLine}>Dinner: {d.meals?.dinner?.name}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: 'bold', color: '#111827' },
  sub: { color: '#6b7280', marginBottom: 12 },
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 14, marginBottom: 12, borderColor: '#e5e7eb', borderWidth: 1 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#111827', marginBottom: 8 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 12, marginBottom: 8 },
  button: { backgroundColor: '#10b981', padding: 12, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700' },
  dayRow: { marginBottom: 10 },
  dayTitle: { fontWeight: '700', color: '#111827' },
  mealLine: { color: '#374151' },
});


