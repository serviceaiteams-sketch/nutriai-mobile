import React, { useMemo, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import axios from 'axios';
import API_CONFIG from '../config/api';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';

type RecognizedFood = {
  name: string;
  confidence?: number;
  quantity?: number;
  unit?: string;
  description?: string;
  nutrition?: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    sugar: number;
    sodium: number;
    fiber: number;
  };
};

export default function FoodRecognitionScreen() {
  type Step = 'upload' | 'preview' | 'analyzing' | 'results' | 'no_food';
  const [step, setStep] = useState<Step>('upload');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [recognized, setRecognized] = useState<RecognizedFood[]>([]);
  const [total, setTotal] = useState<RecognizedFood['nutrition'] | null>(null);
  const [overallClassification, setOverallClassification] = useState<'healthy' | 'junk' | null>(null);
  const [healthIndicators, setHealthIndicators] = useState<Array<{ name: string; isHealthy: boolean; description: string }>>([]);
  const [recommendations, setRecommendations] = useState<Array<{ title: string; description: string }>>([]);

  const pickImage = async () => {
    const result = await launchImageLibrary({ mediaType: 'photo', quality: 0.8 });
    if (result.didCancel) return;
    const asset = result.assets && result.assets[0];
    if (!asset?.uri) return;
    setImageUri(asset.uri);
    setRecognized([]);
    setTotal(null);
    setOverallClassification(null);
    setHealthIndicators([]);
    setRecommendations([]);
    setStep('preview');
  };

  const takePhoto = async () => {
    const result = await launchCamera({ mediaType: 'photo', quality: 0.8 });
    if (result.didCancel) return;
    const asset = result.assets && result.assets[0];
    if (!asset?.uri) return;
    setImageUri(asset.uri);
    setRecognized([]);
    setTotal(null);
    setOverallClassification(null);
    setHealthIndicators([]);
    setRecommendations([]);
    setStep('preview');
  };

  const uploadForRecognition = async () => {
    if (!imageUri) {
      Alert.alert('No image', 'Please select or capture an image first.');
      return;
    }

    try {
      setUploading(true);
      setStep('analyzing');
      const form = new FormData();
      // @ts-ignore - React Native FormData file type
      form.append('image', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'meal.jpg',
      });

      const response = await axios.post(
        API_CONFIG.ENDPOINTS.AI_FOOD_RECOGNIZE,
        form,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      const data = response.data || {};
      const nutritionData: RecognizedFood[] = data.nutritionData || data.recognizedFoods || [];
      setRecognized(nutritionData);
      setTotal(data.totalNutrition || null);

      // If no food detected, show friendly state matching web behavior
      if (data?.success === false || nutritionData.length === 0) {
        setOverallClassification(null);
        setHealthIndicators([]);
        setRecommendations([]);
        setStep('no_food');
        return;
      }

      // Classify meal health using server endpoint to mirror web
      try {
        const cls = await axios.post(API_CONFIG.ENDPOINTS.AI_CLASSIFY_MEAL, {
          nutritionData: nutritionData.map((f) => ({ name: f.name, nutrition: f.nutrition })),
        });
        setOverallClassification((cls.data?.overallClassification as any) || null);
      } catch (_) {
        setOverallClassification(null);
      }

      // Build health indicators similar to web cards
      const totals = data.totalNutrition || {};
      const indicators: Array<{ name: string; isHealthy: boolean; description: string }> = [];
      if (typeof totals.calories === 'number') {
        indicators.push({ name: 'Calories', isHealthy: totals.calories <= 700, description: totals.calories <= 700 ? 'Within moderate range' : 'A bit high; consider portion control' });
      }
      if (typeof totals.sugar === 'number') {
        indicators.push({ name: 'Added Sugar', isHealthy: totals.sugar <= 25, description: totals.sugar <= 25 ? 'Sugar is reasonable' : 'High sugar; reduce sweet additions' });
      }
      if (typeof totals.sodium === 'number') {
        indicators.push({ name: 'Sodium', isHealthy: totals.sodium <= 1200, description: totals.sodium <= 1200 ? 'Sodium looks okay' : 'High sodium; limit salty condiments' });
      }
      if (typeof totals.fiber === 'number') {
        indicators.push({ name: 'Fiber', isHealthy: totals.fiber >= 5, description: totals.fiber >= 5 ? 'Good fiber for satiety' : 'Add veggies/legumes for more fiber' });
      }
      setHealthIndicators(indicators);

      // Simple recommendations aligned with web copy
      const recs: Array<{ title: string; description: string }> = [];
      if ((totals.fiber || 0) < 5) {
        recs.push({ title: 'Add More Vegetables', description: 'Include leafy greens or a side salad for extra fiber' });
      }
      recs.push({ title: 'Hydration Reminder', description: "Have a glass of water with your meal" });
      setRecommendations(recs);

      setStep('results');
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.error || 'Recognition failed');
      setStep('upload');
    } finally {
      setUploading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        <View style={styles.header}>
          <Text style={styles.title}>🍽️ Food Recognition</Text>
          <Text style={styles.subtitle}>Analyze a meal photo to get nutrition</Text>
        </View>

        <View style={styles.section}>
          <View style={styles.row}>
            <TouchableOpacity style={styles.button} onPress={pickImage}>
              <Text style={styles.buttonText}>Pick from Gallery</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.button, styles.secondary]} onPress={takePhoto}>
              <Text style={styles.buttonText}>Take Photo</Text>
            </TouchableOpacity>
          </View>

          {imageUri && (
            <Image source={{ uri: imageUri }} style={styles.preview} resizeMode="cover" />
          )}

          <TouchableOpacity
            style={[styles.button, !imageUri && styles.disabled]}
            onPress={uploadForRecognition}
            disabled={!imageUri || uploading}
          >
            {uploading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Analyze Image</Text>}
          </TouchableOpacity>
        </View>

        {/* Results */}
        {(step === 'results') && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Results</Text>
            {overallClassification && (
              <Text style={[styles.badge, overallClassification === 'healthy' ? styles.badgeGood : styles.badgeWarn]}>
                {overallClassification === 'healthy' ? 'Overall: Healthy' : 'Overall: Needs Improvement'}
              </Text>
            )}
            {total && (
              <View style={styles.totals}>
                <Text style={styles.totalPill}>Calories: {Math.round(total.calories)}</Text>
                <Text style={styles.totalPill}>Protein: {Math.round(total.protein)} g</Text>
                <Text style={styles.totalPill}>Carbs: {Math.round(total.carbs)} g</Text>
                <Text style={styles.totalPill}>Fat: {Math.round(total.fat)} g</Text>
              </View>
            )}
            {recognized.map((f, i) => (
              <View key={`${f.name}-${i}`} style={styles.foodCard}>
                <Text style={styles.foodTitle}>{f.name} {f.quantity ? `• ${f.quantity} ${f.unit || ''}` : ''}</Text>
                {f.description ? <Text style={styles.foodDesc}>{f.description}</Text> : null}
                {f.nutrition && (
                  <View style={styles.foodRow}>
                    <Text style={styles.foodChip}>Cal {f.nutrition.calories}</Text>
                    <Text style={styles.foodChip}>P {f.nutrition.protein}g</Text>
                    <Text style={styles.foodChip}>C {f.nutrition.carbs}g</Text>
                    <Text style={styles.foodChip}>F {f.nutrition.fat}g</Text>
                  </View>
                )}
              </View>
            ))}

            {/* Health Indicators */}
            {healthIndicators.length > 0 && (
              <View style={{ marginTop: 8 }}>
                <Text style={styles.sectionSubTitle}>Health Indicators</Text>
                {healthIndicators.map((h, idx) => (
                  <View key={`${h.name}-${idx}`} style={styles.healthRow}>
                    <Text style={[styles.healthDot, h.isHealthy ? styles.healthDotGood : styles.healthDotWarn]} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.healthTitle}>{h.name}</Text>
                      <Text style={styles.healthDesc}>{h.description}</Text>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {/* Recommendations */}
            {recommendations.length > 0 && (
              <View style={{ marginTop: 8 }}>
                <Text style={styles.sectionSubTitle}>Recommendations</Text>
                {recommendations.map((r, idx) => (
                  <View key={`${r.title}-${idx}`} style={styles.recoCard}>
                    <Text style={styles.recoTitle}>{r.title}</Text>
                    <Text style={styles.recoDesc}>{r.description}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        {/* No food detected */}
        {step === 'no_food' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>We couldn't detect food</Text>
            <Text style={{ color: '#6b7280', marginTop: 4 }}>Please try another photo with the meal clearly visible.</Text>
          </View>
        )}
      </ScrollView>

      {/* Analyzing overlay */}
      {step === 'analyzing' && (
        <View style={styles.overlay}> 
          <View style={styles.overlayCard}>
            <ActivityIndicator size="large" color="#10b981" />
            <Text style={styles.overlayTitle}>Analyzing your food…</Text>
            <Text style={styles.overlayDesc}>Recognizing items and calculating nutrition</Text>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { backgroundColor: '#0ea5e9', padding: 22, alignItems: 'center', borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  title: { fontSize: 22, fontWeight: '900', color: 'white', marginBottom: 6 },
  subtitle: { fontSize: 13, color: '#e0f2fe' },
  section: {
    backgroundColor: 'white',
    margin: 15,
    padding: 15,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  button: { backgroundColor: '#7c3aed', padding: 12, borderRadius: 10, alignItems: 'center', justifyContent: 'center', flex: 1, marginBottom: 10, marginRight: 8 },
  secondary: { backgroundColor: '#0ea5e9', marginRight: 0 },
  disabled: { opacity: 0.6 },
  buttonText: { color: 'white', fontWeight: 'bold' },
  preview: { width: '100%', height: 220, borderRadius: 10, marginVertical: 10 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#111827', marginBottom: 8 },
  totals: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  totalPill: { backgroundColor: '#e0f2fe', color: '#0c4a6e', padding: 8, borderRadius: 999, marginRight: 6, marginBottom: 6 },
  foodCard: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, padding: 10, marginBottom: 10 },
  foodTitle: { fontSize: 15, fontWeight: '600', color: '#111827' },
  foodDesc: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  foodRow: { flexDirection: 'row', marginTop: 6 },
  foodChip: { backgroundColor: '#f3f4f6', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, marginRight: 6, color: '#374151', fontSize: 12 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, marginBottom: 8, color: '#fff', fontWeight: '700' },
  badgeGood: { backgroundColor: '#16a34a' },
  badgeWarn: { backgroundColor: '#f59e0b' },
  sectionSubTitle: { fontSize: 15, fontWeight: '600', color: '#111827', marginBottom: 6 },
  healthRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 6 },
  healthDot: { width: 10, height: 10, borderRadius: 999, marginRight: 10, marginTop: 6 },
  healthDotGood: { backgroundColor: '#10b981' },
  healthDotWarn: { backgroundColor: '#ef4444' },
  healthTitle: { fontSize: 14, fontWeight: '600', color: '#111827' },
  healthDesc: { fontSize: 12, color: '#6b7280' },
  recoCard: { backgroundColor: '#f9fafb', borderRadius: 8, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: '#e5e7eb' },
  recoTitle: { color: '#111827', fontWeight: '700' },
  recoDesc: { color: '#6b7280', marginTop: 2, fontSize: 12 },
  overlay: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(17,24,39,0.6)', alignItems: 'center', justifyContent: 'center' },
  overlayCard: { backgroundColor: '#fff', padding: 20, borderRadius: 16, width: '82%', alignItems: 'center', borderLeftWidth: 6, borderLeftColor: '#7c3aed' },
  overlayTitle: { marginTop: 10, fontSize: 16, fontWeight: '900', color: '#111827' },
  overlayDesc: { marginTop: 4, fontSize: 13, color: '#6b7280', textAlign: 'center' },
});


