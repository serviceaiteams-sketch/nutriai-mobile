import React, { useEffect, useState } from 'react';
import { SafeAreaView, ScrollView, View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator, Alert, Platform } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import axios from 'axios';
import API_CONFIG from '../config/api';

type Condition = { condition: string; severity: string };

export default function HealthAnalysisScreen() {
  const [conditions, setConditions] = useState<Condition[]>([]);
  const [newCondition, setNewCondition] = useState('');
  const [severity, setSeverity] = useState('mild');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState('');
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const res = await axios.get(API_CONFIG.ENDPOINTS.HA_CONDITIONS);
      setConditions(res.data?.conditions || []);
    } catch (e) {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const addCondition = async () => {
    const list = [...conditions, { condition: newCondition.trim(), severity }];
    try {
      setLoading(true);
      await axios.post(API_CONFIG.ENDPOINTS.HA_CONDITIONS_BULK, { conditions: list });
      setNewCondition('');
      setSeverity('mild');
      setConditions(list);
    } catch (e) {
      Alert.alert('Error', 'Failed to save conditions');
    } finally {
      setLoading(false);
    }
  };

  const analyze = async () => {
    try {
      setLoading(true);
      const res = await axios.post(API_CONFIG.ENDPOINTS.HA_ANALYZE_REPORTS, {});
      setAnalysis(res.data?.analysis || '');
    } catch (e) {
      Alert.alert('Error', 'Failed to analyze');
    } finally {
      setLoading(false);
    }
  };

  const foodRecs = async () => {
    try {
      setLoading(true);
      const res = await axios.post(API_CONFIG.ENDPOINTS.HA_FOOD_RECS, {});
      Alert.alert('Food Recommendations', res.data?.recommendations?.slice(0, 400) || '');
    } catch (e) {
      Alert.alert('Error', 'Failed to generate food recommendations');
    } finally {
      setLoading(false);
    }
  };

  const uploadReport = async () => {
    try {
      const res = await launchImageLibrary({ mediaType: 'mixed', selectionLimit: 1 });
      const asset = res.assets?.[0];
      if (!asset?.uri) return;
      const form = new FormData();
      // Accepts images and PDFs (if provided via file picker)
      const mime = asset.type || (asset.fileName?.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg');
      // @ts-ignore
      form.append('reports', { uri: asset.uri, name: asset.fileName || 'report.jpg', type: mime });
      setUploading(true);
      await axios.post(API_CONFIG.ENDPOINTS.HA_UPLOAD_REPORTS, form, { headers: { 'Content-Type': 'multipart/form-data' } });
      Alert.alert('Uploaded', 'Report uploaded successfully');
    } catch (e) {
      Alert.alert('Error', 'Failed to upload report');
    } finally {
      setUploading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      <ScrollView contentInsetAdjustmentBehavior="automatic" style={{ padding: 16 }}>
        <Text style={styles.title}>Health Analysis</Text>
        <Text style={styles.sub}>Track conditions and analyze reports</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Add Condition</Text>
          <TextInput placeholder="Condition (e.g., diabetes)" value={newCondition} onChangeText={setNewCondition} style={styles.input} />
          <TextInput placeholder="Severity (mild/moderate/severe)" value={severity} onChangeText={setSeverity} style={styles.input} />
          <TouchableOpacity style={styles.button} onPress={addCondition} disabled={loading || !newCondition.trim()}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Save</Text>}
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Your Conditions</Text>
          {conditions.length === 0 ? (
            <Text style={styles.empty}>No conditions yet.</Text>
          ) : (
            conditions.map((c, i) => (
              <Text key={i} style={styles.item}>• {c.condition} ({c.severity})</Text>
            ))
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Reports</Text>
          <TouchableOpacity style={styles.secondary} onPress={uploadReport} disabled={uploading}>
            <Text style={styles.secondaryText}>{uploading ? 'Uploading…' : 'Upload Report (PDF/JPG)'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={analyze} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Analyze Reports</Text>}
          </TouchableOpacity>
          {analysis ? (
            <Text style={styles.analysis}>{analysis}</Text>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Food Recommendations</Text>
          <TouchableOpacity style={styles.secondary} onPress={foodRecs} disabled={loading}>
            <Text style={styles.secondaryText}>Generate</Text>
          </TouchableOpacity>
        </View>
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
  empty: { color: '#6b7280' },
  item: { color: '#374151', marginBottom: 4 },
  analysis: { color: '#374151', marginTop: 8 },
  secondary: { backgroundColor: '#3b82f6', padding: 12, borderRadius: 8, alignItems: 'center' },
  secondaryText: { color: '#fff', fontWeight: '700' },
});


