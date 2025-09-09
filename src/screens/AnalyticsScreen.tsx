import React, { useEffect, useState } from 'react';
import { SafeAreaView, View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import axios from 'axios';
import API_CONFIG from '../config/api';

type Dashboard = {
  nutrition: any;
  health: any;
  trends: { weeklyNutrition: Array<{day:string; calories:number; protein:number; carbs:number; fat:number}> };
  insights: Array<{ type:string; title:string; description:string; metric:string }>;
  achievements: Array<{ id:number; title:string; description:string; earned:boolean }>;
};

export default function AnalyticsScreen() {
  const [period, setPeriod] = useState<'week'|'month'|'quarter'>('week');
  const [data, setData] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const res = await axios.get(API_CONFIG.ENDPOINTS.ANALYTICS_DASHBOARD(period));
      setData(res.data);
    } catch (e) {
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [period]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>📊 Analytics</Text>
        <Text style={styles.subtitle}>Nutrition and health insights</Text>
      </View>
      <View style={styles.segmentRow}>
        {(['week','month','quarter'] as const).map(p => (
          <TouchableOpacity key={p} style={[styles.segment, period===p && styles.segmentActive]} onPress={()=>setPeriod(p)}>
            <Text style={[styles.segmentText, period===p && styles.segmentTextActive]}>{p.toUpperCase()}</Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity style={styles.refresh} onPress={load}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.refreshText}>Refresh</Text>}
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={{ padding: 12 }}>
        {!data && !loading && <Text style={styles.empty}>No data yet. Log meals to see analytics.</Text>}

        {data && (
          <>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Nutrition Averages</Text>
              <View style={styles.grid2}>
                {['calories','protein','carbs','fat','sugar','fiber'].map(k => (
                  <View key={k} style={styles.metricBox}>
                    <Text style={styles.metricLabel}>{k.toUpperCase()}</Text>
                    <Text style={styles.metricValue}>{data.nutrition?.[k]?.current ?? 0}</Text>
                    <Text style={styles.metricSub}>Target {data.nutrition?.[k]?.target}</Text>
                    <Text style={styles.metricTrend}>{String(data.nutrition?.[k]?.trend || 'stable')}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Weekly Nutrition</Text>
              <View>
                {data.trends?.weeklyNutrition?.map((d, i) => (
                  <View key={i} style={styles.rowBetween}>
                    <Text style={styles.rowLabel}>{d.day}</Text>
                    <Text style={styles.rowValue}>{d.calories} cal • P {d.protein} • C {d.carbs} • F {d.fat}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Insights</Text>
              {data.insights?.map((ins, idx) => (
                <View key={idx} style={styles.insightBox}>
                  <Text style={styles.insightTitle}>{ins.title}</Text>
                  <Text style={styles.insightDesc}>{ins.description}</Text>
                </View>
              ))}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Achievements</Text>
              {data.achievements?.map(a => (
                <View key={a.id} style={styles.rowBetween}>
                  <Text style={styles.rowLabel}>{a.title}</Text>
                  <Text style={[styles.badge, a.earned ? styles.badgeEarned : styles.badgePending]}>{a.earned ? 'Earned' : 'Pending'}</Text>
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { backgroundColor: '#0ea5e9', padding: 18, alignItems: 'center', borderBottomLeftRadius: 18, borderBottomRightRadius: 18 },
  title: { color: 'white', fontSize: 20, fontWeight: '900' },
  subtitle: { color: '#e0f2fe', fontSize: 12, marginTop: 2 },
  segmentRow: { flexDirection: 'row', alignItems: 'center', padding: 10 },
  segment: { paddingVertical: 6, paddingHorizontal: 10, backgroundColor: '#e5e7eb', borderRadius: 999, marginRight: 8 },
  segmentActive: { backgroundColor: '#7dd3fc' },
  segmentText: { color: '#0f172a', fontWeight: '700' },
  segmentTextActive: { color: '#0c4a6e' },
  refresh: { marginLeft: 'auto', backgroundColor: '#7c3aed', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  refreshText: { color: 'white', fontWeight: 'bold' },
  empty: { color: '#6b7280', textAlign: 'center', marginTop: 20 },
  card: { backgroundColor: 'white', borderRadius: 10, padding: 12, marginBottom: 12, borderColor: '#e5e7eb', borderWidth: 1 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#111827', marginBottom: 8 },
  grid2: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  metricBox: { width: '48%', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, padding: 10, marginBottom: 10 },
  metricLabel: { color: '#6b7280', fontSize: 12 },
  metricValue: { color: '#111827', fontSize: 18, fontWeight: 'bold' },
  metricSub: { color: '#6b7280', fontSize: 12 },
  metricTrend: { color: '#0ea5e9', fontSize: 12, fontWeight: '700' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  rowLabel: { color: '#374151' },
  rowValue: { color: '#6b7280' },
  insightBox: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, padding: 10, marginBottom: 8 },
  insightTitle: { fontWeight: '600', color: '#111827' },
  insightDesc: { color: '#374151' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, fontWeight: '600' },
  badgeEarned: { backgroundColor: '#ecfdf5', color: '#065f46' },
  badgePending: { backgroundColor: '#f3f4f6', color: '#6b7280' },
});


