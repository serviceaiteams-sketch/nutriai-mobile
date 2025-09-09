import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import axios from 'axios';
import API_CONFIG from '../config/api';

type FoodItem = {
  name: string;
  quantity?: number;
  unit?: string;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  sugar?: number;
  sodium?: number;
  fiber?: number;
};

type Meal = {
  id: number;
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  created_at: string;
  total_calories?: number;
  total_protein?: number;
  total_carbs?: number;
  total_fat?: number;
  food_items: FoodItem[];
};

export default function MealsScreen() {
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [meals, setMeals] = useState<Meal[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const [mealType, setMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('breakfast');
  const [foodName, setFoodName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');

  useEffect(() => {
    fetchData();
  }, [date]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [mealsRes, sumRes] = await Promise.all([
        axios.get(API_CONFIG.ENDPOINTS.MEALS_DAILY(date)),
        axios.get(API_CONFIG.ENDPOINTS.MEALS_SUMMARY(date)),
      ]);
      setMeals(mealsRes.data?.meals || []);
      setSummary(sumRes.data || null);
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.error || 'Failed to load meals');
    } finally {
      setLoading(false);
    }
  };

  const logMeal = async () => {
    if (!foodName.trim()) {
      Alert.alert('Add food', 'Please enter a food name');
      return;
    }
    try {
      setLoading(true);
      const payload = {
        meal_type: mealType,
        date,
        food_items: [
          {
            name: foodName.trim(),
            calories: Number(calories) || 0,
            protein: Number(protein) || 0,
            carbs: Number(carbs) || 0,
            fat: Number(fat) || 0,
          },
        ],
      };
      await axios.post(API_CONFIG.ENDPOINTS.MEALS_LOG, payload, {
        headers: { 'Content-Type': 'application/json' },
      });
      setFoodName(''); setCalories(''); setProtein(''); setCarbs(''); setFat('');
      await fetchData();
      Alert.alert('Success', 'Meal logged successfully');
    } catch (e: any) {
      Alert.alert('Failed', e.response?.data?.error || 'Could not log meal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        <View style={styles.header}>
          <Text style={styles.title}>🍽️ Meal Tracking</Text>
          <Text style={styles.subtitle}>Track meals and daily nutrition</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select date (YYYY-MM-DD)</Text>
          <TextInput value={date} onChangeText={setDate} style={styles.input} placeholder="2025-09-08" />
          <TouchableOpacity style={styles.button} onPress={fetchData} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Refresh</Text>}
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick log a meal</Text>
          <View style={styles.row}>
            <TouchableOpacity style={[styles.pill, mealType==='breakfast' && styles.pillActive]} onPress={()=>setMealType('breakfast')}><Text style={styles.pillText}>Breakfast</Text></TouchableOpacity>
            <TouchableOpacity style={[styles.pill, mealType==='lunch' && styles.pillActive]} onPress={()=>setMealType('lunch')}><Text style={styles.pillText}>Lunch</Text></TouchableOpacity>
            <TouchableOpacity style={[styles.pill, mealType==='dinner' && styles.pillActive]} onPress={()=>setMealType('dinner')}><Text style={styles.pillText}>Dinner</Text></TouchableOpacity>
            <TouchableOpacity style={[styles.pill, mealType==='snack' && styles.pillActive]} onPress={()=>setMealType('snack')}><Text style={styles.pillText}>Snack</Text></TouchableOpacity>
          </View>
          <TextInput placeholder="Food name" value={foodName} onChangeText={setFoodName} style={styles.input} />
          <View style={styles.row}>
            <TextInput placeholder="Cal" value={calories} onChangeText={setCalories} keyboardType="numeric" style={[styles.inputHalf, {marginRight:8}]} />
            <TextInput placeholder="P" value={protein} onChangeText={setProtein} keyboardType="numeric" style={styles.inputHalf} />
          </View>
          <View style={styles.row}>
            <TextInput placeholder="C" value={carbs} onChangeText={setCarbs} keyboardType="numeric" style={[styles.inputHalf, {marginRight:8}]} />
            <TextInput placeholder="F" value={fat} onChangeText={setFat} keyboardType="numeric" style={styles.inputHalf} />
          </View>
          <TouchableOpacity style={styles.button} onPress={logMeal} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Log Meal</Text>}
          </TouchableOpacity>
        </View>

        {summary && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Daily Summary</Text>
            <View style={styles.totals}>
              <Text style={styles.totalPill}>Calories {Math.round(summary.summary?.total_calories || 0)}</Text>
              <Text style={styles.totalPill}>Protein {Math.round(summary.summary?.total_protein || 0)}g</Text>
              <Text style={styles.totalPill}>Carbs {Math.round(summary.summary?.total_carbs || 0)}g</Text>
              <Text style={styles.totalPill}>Fat {Math.round(summary.summary?.total_fat || 0)}g</Text>
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Meals</Text>
          {meals.map((m) => (
            <View key={m.id} style={styles.mealCard}>
              <Text style={styles.mealTitle}>{m.meal_type.toUpperCase()} • {new Date(m.created_at).toLocaleTimeString()}</Text>
              <View style={styles.foodList}>
                {m.food_items.map((f, idx) => (
                  <Text key={idx} style={styles.foodItem}>• {f.name} {f.calories ? `(${f.calories} cal)` : ''}</Text>
                ))}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { backgroundColor: '#0ea5e9', padding: 22, alignItems: 'center', borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  title: { fontSize: 24, fontWeight: '900', color: 'white', marginBottom: 6 },
  subtitle: { fontSize: 13, color: '#e0f2fe' },
  section: { backgroundColor: 'white', margin: 16, padding: 16, borderRadius: 14, shadowColor: '#000', shadowOffset: { width:0, height:3 }, shadowOpacity: 0.12, shadowRadius: 6, elevation: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '900', color: '#0f172a', marginBottom: 8 },
  input: { backgroundColor: 'white', borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 12, marginBottom: 10 },
  inputHalf: { backgroundColor: 'white', borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 12, marginBottom: 10, flex: 1 },
  button: { backgroundColor: '#7c3aed', padding: 12, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: 'white', fontWeight: 'bold' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  pill: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999, backgroundColor: '#e5e7eb', marginRight: 6 },
  pillActive: { backgroundColor: '#7dd3fc' },
  pillText: { color: '#0c4a6e', fontWeight: '700' },
  totals: { flexDirection: 'row', flexWrap: 'wrap' },
  totalPill: { backgroundColor: '#e0f2fe', color: '#0c4a6e', padding: 8, borderRadius: 999, marginRight: 6, marginBottom: 6 },
  mealCard: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, padding: 12, marginBottom: 12, shadowColor:'#000', shadowOffset:{width:0,height:2}, shadowOpacity:0.08, shadowRadius:4, elevation:3 },
  mealTitle: { fontSize: 14, fontWeight: '800', color: '#111827', marginBottom: 6 },
  foodList: {},
  foodItem: { fontSize: 13, color: '#374151', marginBottom: 2 },
});


