import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  POINTS: 'gamification.points',
  LAST_ACTIVE_DATES: 'gamification.lastActiveDates',
};

export async function getPoints(): Promise<number> {
  try {
    const v = await AsyncStorage.getItem(KEYS.POINTS);
    return v ? Number(v) || 0 : 0;
  } catch {
    return 0;
  }
}

export async function addPoints(amount: number): Promise<number> {
  const current = await getPoints();
  const next = current + amount;
  await AsyncStorage.setItem(KEYS.POINTS, String(next));
  await trackActiveToday();
  return next;
}

export async function resetPoints(): Promise<void> {
  await AsyncStorage.setItem(KEYS.POINTS, '0');
}

function today(): string {
  return new Date().toISOString().slice(0,10);
}

async function trackActiveToday(): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.LAST_ACTIVE_DATES);
    const set = new Set<string>(raw ? JSON.parse(raw) : []);
    set.add(today());
    await AsyncStorage.setItem(KEYS.LAST_ACTIVE_DATES, JSON.stringify(Array.from(set)));
  } catch {}
}

export async function getStreak(): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.LAST_ACTIVE_DATES);
    const dates: string[] = raw ? JSON.parse(raw) : [];
    const set = new Set(dates);
    let streak = 0;
    const d = new Date();
    for (let i = 0; i < 30; i++) {
      const ds = d.toISOString().slice(0,10);
      if (set.has(ds)) { streak++; d.setDate(d.getDate()-1); }
      else break;
    }
    return streak;
  } catch {
    return 0;
  }
}

