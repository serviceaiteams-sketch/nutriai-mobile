import React, { useEffect, useState } from 'react';
import { SafeAreaView, View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import axios from 'axios';
import API_CONFIG from '../config/api';
import { getPoints, addPoints, getStreak } from '../utils/gamification';

type Badge = { id:number; title:string; description:string; earned:boolean };

export default function GamificationScreen() {
  const [loading, setLoading] = useState(false);
  const [points, setPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [badges, setBadges] = useState<Badge[]>([]);

  const load = async () => {
    try {
      setLoading(true);
      const res = await axios.get(API_CONFIG.ENDPOINTS.ANALYTICS_DASHBOARD('week'));
      const ach: Badge[] = res.data?.achievements || [];
      setBadges(ach);
      setPoints(await getPoints());
      setStreak(await getStreak());
    } catch {
      setBadges([]);
      setPoints(0);
      setStreak(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🏆 Gamification</Text>
        <Text style={styles.subtitle}>Points, streaks, and badges</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 12 }}>
        <View style={styles.actionsRow}>
          <TouchableOpacity style={[styles.actionCard, {backgroundColor:'#34d399'}]} onPress={async()=>setPoints(await addPoints(5))}>
            <Text style={styles.actionEmoji}>🍽️</Text>
            <Text style={styles.actionTitle}>Log a Meal</Text>
            <Text style={styles.actionPoints}>+5 Points</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionCard, {backgroundColor:'#60a5fa'}]} onPress={async()=>setPoints(await addPoints(10))}>
            <Text style={styles.actionEmoji}>💪</Text>
            <Text style={styles.actionTitle}>Complete Workout</Text>
            <Text style={styles.actionPoints}>+10 Points</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.actionsRow}>
          <TouchableOpacity style={[styles.actionCard, {backgroundColor:'#f472b6'}]} onPress={async()=>setPoints(await addPoints(3))}>
            <Text style={styles.actionEmoji}>❤️</Text>
            <Text style={styles.actionTitle}>Health Check-in</Text>
            <Text style={styles.actionPoints}>+3 Points</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionCard, {backgroundColor:'#f87171'}]} onPress={async()=>setPoints(await addPoints(8))}>
            <Text style={styles.actionEmoji}>📝</Text>
            <Text style={styles.actionTitle}>Share Recipe</Text>
            <Text style={styles.actionPoints}>+8 Points</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Points</Text>
            <Text style={styles.statValue}>{points}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Streak</Text>
            <Text style={styles.statValue}>{streak} days</Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Badges</Text>
            <TouchableOpacity style={styles.refresh} onPress={load}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.refreshText}>Refresh</Text>}
            </TouchableOpacity>
          </View>
          {badges.length === 0 && !loading && (
            <Text style={styles.empty}>Log meals to start earning badges.</Text>
          )}
          {badges.map(b => (
            <View key={b.id} style={styles.badgeRow}>
              <Text style={styles.badgeTitle}>{b.title}</Text>
              <Text style={styles.badgeDesc}>{b.description}</Text>
              <Text style={[styles.badgeChip, b.earned ? styles.earned : styles.pending]}>{b.earned ? 'Earned' : 'Locked'}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { backgroundColor: '#0ea5e9', padding: 18, alignItems: 'center', borderBottomLeftRadius: 18, borderBottomRightRadius: 18 },
  title: { color: 'white', fontSize: 20, fontWeight: '900' },
  subtitle: { color: '#e0f2fe', fontSize: 12, marginTop: 2 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  statCard: { width: '48%', backgroundColor: 'white', padding: 16, borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb' },
  statLabel: { color: '#6b7280', fontSize: 12 },
  statValue: { color: '#111827', fontSize: 22, fontWeight: 'bold' },
  card: { backgroundColor: 'white', borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#e5e7eb' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#111827' },
  refresh: { backgroundColor: '#7c3aed', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  refreshText: { color: 'white', fontWeight: 'bold' },
  empty: { color: '#6b7280' },
  actionsRow: { flexDirection:'row', justifyContent:'space-between', marginBottom:12 },
  actionCard: { width:'48%', borderRadius:12, padding:14 },
  actionEmoji: { fontSize:24, marginBottom:6 },
  actionTitle: { color:'#111827', fontWeight:'700' },
  actionPoints: { color:'#111827' },
  badgeRow: { borderTopWidth: 1, borderColor: '#e5e7eb', paddingVertical: 10 },
  badgeTitle: { color: '#111827', fontWeight: '600' },
  badgeDesc: { color: '#374151', fontSize: 12 },
  badgeChip: { alignSelf: 'flex-start', marginTop: 6, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, fontWeight: '600' },
  earned: { backgroundColor: '#ecfdf5', color: '#065f46' },
  pending: { backgroundColor: '#f3f4f6', color: '#6b7280' },
});


