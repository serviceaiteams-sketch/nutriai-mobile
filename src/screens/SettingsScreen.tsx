import React, { useEffect, useMemo, useState } from 'react';
import { SafeAreaView, ScrollView, View, Text, StyleSheet, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import axios from 'axios';
import API_CONFIG from '../config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Profile = {
  name?: string;
  email?: string;
  age?: number;
  gender?: 'male' | 'female' | 'other' | string;
  height?: number; // cm
  weight?: number; // kg
  activity_level?: 'sedentary' | 'moderate' | 'active' | string;
  health_goal?: 'weight_loss' | 'muscle_gain' | 'maintenance' | 'improve_health' | string;
};

type NotifSettings = {
  mealReminders: boolean;
  hydrationAlerts: boolean;
  medicationReminders: boolean;
  healthCheckins: boolean;
  exerciseReminders: boolean;
  sleepReminders: boolean;
};

type NotifChannels = {
  inApp: boolean;
  email: boolean;
  push: boolean;
  sms: boolean;
};

type TabId = 'profile' | 'privacy' | 'subscription' | 'personalization' | 'integrations' | 'security' | 'system' | 'help';

export default function SettingsScreen({ navigation }: { navigation: any }) {
  const [activeTab, setActiveTab] = useState<TabId>('profile');
  const [loading, setLoading] = useState(false);

  // Profile
  const [profile, setProfile] = useState<Profile>({});

  // Notifications (privacy/data analog)
  const [notifSettings, setNotifSettings] = useState<NotifSettings | null>(null);
  const [notifChannels, setNotifChannels] = useState<NotifChannels | null>(null);

  // Subscription (local demo like web)
  const [plan, setPlan] = useState<'Silver' | 'Gold' | 'Platinum'>('Gold');
  const [autoRenew, setAutoRenew] = useState<boolean>(true);

  // Personalization
  const [aiFeedback, setAiFeedback] = useState<'strict' | 'balanced' | 'flexible'>('balanced');
  const [adaptiveLearning, setAdaptiveLearning] = useState<boolean>(true);
  const [aiModelVersion, setAiModelVersion] = useState<string>('gpt-4o-mini');
  const [predictionConfidence, setPredictionConfidence] = useState<'low' | 'medium' | 'high'>('medium');

  // Integrations (local toggles)
  const [integrations, setIntegrations] = useState({
    wearables: {
      fitbit: { connected: false, lastSync: null as string | null },
      appleHealth: { connected: false, lastSync: null as string | null },
      googleFit: { connected: false, lastSync: null as string | null },
    },
    calendar: { connected: false, lastSync: null as string | null },
  });

  // Security (local)
  const [twoFactorEnabled, setTwoFactorEnabled] = useState<boolean>(true);
  const [biometricEnabled, setBiometricEnabled] = useState<boolean>(false);
  const [sessionTimeout, setSessionTimeout] = useState<number>(30);

  // System (persist via AsyncStorage)
  const [theme, setTheme] = useState<'light' | 'dark' | 'high-contrast'>('light');
  const [language, setLanguage] = useState<'en' | 'es' | 'fr' | 'de' | 'hi' | 'zh'>('en');
  const [units, setUnits] = useState<'metric' | 'imperial'>('metric');
  const [defaultView, setDefaultView] = useState<'dashboard' | 'health' | 'nutrition' | 'recovery'>('dashboard');

  useEffect(() => {
    // Load profile and notification settings
    (async () => {
      try {
        setLoading(true);
        // Profile
        const prof = await axios.get(`${API_CONFIG.ENDPOINTS.USERS}/profile`);
        setProfile(prof.data?.user || {});
      } catch (e: any) {
        // non-blocking
      } finally {
        setLoading(false);
      }

      try {
        const res = await axios.get(`/api/notifications/settings`);
        setNotifSettings(res.data?.settings);
        setNotifChannels(res.data?.channels);
      } catch (e) {
        // ignore
      }

      try {
        const raw = await AsyncStorage.getItem('nutriai.settings.system');
        if (raw) {
          const s = JSON.parse(raw);
          if (s.theme) setTheme(s.theme);
          if (s.language) setLanguage(s.language);
          if (s.units) setUnits(s.units);
          if (s.defaultView) setDefaultView(s.defaultView);
        }
        const sub = await AsyncStorage.getItem('nutriai.settings.subscription');
        if (sub) {
          const sp = JSON.parse(sub);
          if (sp.plan) setPlan(sp.plan);
          if (typeof sp.autoRenew === 'boolean') setAutoRenew(sp.autoRenew);
        }
      } catch {}
    })();
  }, []);

  const bmi = useMemo(() => {
    if (profile.height && profile.weight) {
      const h = profile.height / 100;
      if (h > 0) return Number((profile.weight / (h * h)).toFixed(1));
    }
    return undefined;
  }, [profile.height, profile.weight]);

  const saveProfile = async () => {
    try {
      setLoading(true);
      const payload: Profile = {
        name: profile.name,
        age: profile.age,
        gender: (profile.gender as any) || undefined,
        height: profile.height,
        weight: profile.weight,
        activity_level: profile.activity_level as any,
        health_goal: profile.health_goal as any,
      };
      await axios.put(`${API_CONFIG.ENDPOINTS.USERS}/profile`, payload, { headers: { 'Content-Type': 'application/json' } });
      Alert.alert('Success', 'Profile updated');
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.error || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const saveNotifSettings = async () => {
    if (!notifSettings) return;
    try {
      setLoading(true);
      await axios.put(`/api/notifications/settings`, notifSettings, { headers: { 'Content-Type': 'application/json' } });
      if (notifChannels) {
        await axios.put(`/api/notifications/channels`, notifChannels, { headers: { 'Content-Type': 'application/json' } });
      }
      Alert.alert('Saved', 'Notification settings updated');
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.error || 'Failed to save notifications');
    } finally {
      setLoading(false);
    }
  };

  const saveSubscription = async () => {
    try {
      const data = { plan, autoRenew };
      await AsyncStorage.setItem('nutriai.settings.subscription', JSON.stringify(data));
      Alert.alert('Saved', `Subscription set to ${plan}`);
    } catch {}
  };

  const saveSystem = async () => {
    try {
      const data = { theme, language, units, defaultView };
      await AsyncStorage.setItem('nutriai.settings.system', JSON.stringify(data));
      Alert.alert('Saved', 'System preferences updated');
    } catch {}
  };

  const exportData = async () => {
    try {
      // Mobile: show JSON in alert length-limited
      const data = {
        profile,
        notifSettings,
        notifChannels,
        personalization: { aiFeedback, adaptiveLearning, aiModelVersion, predictionConfidence },
        integrations,
        system: { theme, language, units, defaultView },
        subscription: { plan, autoRenew },
      };
      Alert.alert('Export', 'Data prepared (JSON)');
    } catch {}
  };

  const deleteAccount = async () => {
    Alert.alert('Confirm', 'Delete your account permanently?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try {
          setLoading(true);
          await axios.delete(`${API_CONFIG.ENDPOINTS.USERS}/account`);
          delete (axios.defaults.headers.common as any)['Authorization'];
          Alert.alert('Deleted', 'Your account has been deleted.');
          navigation.navigate('Home');
        } catch (e: any) {
          Alert.alert('Error', e?.response?.data?.error || 'Failed to delete account');
        } finally {
          setLoading(false);
        }
      }},
    ]);
  };

  const TabButton = ({ id, label }: { id: TabId; label: string }) => (
    <TouchableOpacity
      onPress={() => setActiveTab(id)}
      style={[styles.tabButton, activeTab === id && styles.tabButtonActive]}
    >
      <Text style={[styles.tabButtonText, activeTab === id && styles.tabButtonTextActive]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        <View style={styles.header}> 
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>Manage your account, privacy, and preferences</Text>
        </View>

        {/* Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsRow}>
          <TabButton id="profile" label="Profile" />
          <TabButton id="privacy" label="Privacy" />
          <TabButton id="subscription" label="Subscription" />
          <TabButton id="personalization" label="Personalization" />
          <TabButton id="integrations" label="Integrations" />
          <TabButton id="security" label="Security" />
          <TabButton id="system" label="System" />
          <TabButton id="help" label="Help" />
        </ScrollView>

        {/* Content */}
        {activeTab === 'profile' && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Profile & Account</Text>

            <TextInput style={styles.input} placeholder="Full Name" value={profile.name || ''} onChangeText={(t) => setProfile({ ...profile, name: t })} />
            <TextInput style={styles.input} placeholder="Email" value={profile.email || ''} onChangeText={(t) => setProfile({ ...profile, email: t })} keyboardType="email-address" autoCapitalize="none" />
            <View style={styles.row2}>
              <TextInput style={[styles.input, styles.inputHalf]} placeholder="Age" value={profile.age?.toString() || ''} onChangeText={(t) => setProfile({ ...profile, age: Number(t) || undefined })} keyboardType="number-pad" />
              <TextInput style={[styles.input, styles.inputHalf]} placeholder="Gender (male/female/other)" value={profile.gender || ''} onChangeText={(t) => setProfile({ ...profile, gender: t })} />
            </View>
            <View style={styles.row2}>
              <TextInput style={[styles.input, styles.inputHalf]} placeholder="Height (cm)" value={profile.height?.toString() || ''} onChangeText={(t) => setProfile({ ...profile, height: Number(t) || undefined })} keyboardType="numeric" />
              <TextInput style={[styles.input, styles.inputHalf]} placeholder="Weight (kg)" value={profile.weight?.toString() || ''} onChangeText={(t) => setProfile({ ...profile, weight: Number(t) || undefined })} keyboardType="numeric" />
            </View>
            {bmi ? <Text style={styles.meta}>BMI: {bmi}</Text> : null}
            <View style={styles.row2}>
              <TextInput style={[styles.input, styles.inputHalf]} placeholder="Activity (sedentary/moderate/active)" value={profile.activity_level || ''} onChangeText={(t) => setProfile({ ...profile, activity_level: t })} />
              <TextInput style={[styles.input, styles.inputHalf]} placeholder="Health Goal (weight_loss/...)" value={profile.health_goal || ''} onChangeText={(t) => setProfile({ ...profile, health_goal: t })} />
            </View>

            <View style={styles.row2}>
              <TouchableOpacity style={[styles.button, styles.primary]} onPress={saveProfile} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Save</Text>}
              </TouchableOpacity>
              <TouchableOpacity style={[styles.button, styles.danger]} onPress={deleteAccount}>
                <Text style={styles.buttonText}>Delete Account</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {activeTab === 'privacy' && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Privacy & Notifications</Text>
            {notifSettings ? (
              <>
                {Object.keys(notifSettings).map((k) => (
                  <TouchableOpacity key={k} style={styles.toggleRow} onPress={() => setNotifSettings({ ...notifSettings, [k]: !notifSettings[k as keyof NotifSettings] } as NotifSettings)}>
                    <Text style={styles.toggleLabel}>{k}</Text>
                    <Text style={styles.toggleValue}>{notifSettings[k as keyof NotifSettings] ? 'On' : 'Off'}</Text>
                  </TouchableOpacity>
                ))}
                <Text style={styles.subheading}>Channels</Text>
                {notifChannels && Object.keys(notifChannels).map((k) => (
                  <TouchableOpacity key={k} style={styles.toggleRow} onPress={() => setNotifChannels({ ...notifChannels, [k]: !notifChannels[k as keyof NotifChannels] } as NotifChannels)}>
                    <Text style={styles.toggleLabel}>{k}</Text>
                    <Text style={styles.toggleValue}>{notifChannels[k as keyof NotifChannels] ? 'On' : 'Off'}</Text>
                  </TouchableOpacity>
                ))}
                <TouchableOpacity style={[styles.button, styles.primary]} onPress={saveNotifSettings} disabled={loading}>
                  {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Save</Text>}
                </TouchableOpacity>
                <TouchableOpacity style={[styles.button]} onPress={exportData}>
                  <Text style={styles.buttonTextDark}>Export My Data</Text>
                </TouchableOpacity>
              </>
            ) : (
              <Text style={styles.meta}>Loading notification settings…</Text>
            )}
          </View>
        )}

        {activeTab === 'subscription' && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Subscription & Billing</Text>
            {(['Silver', 'Gold', 'Platinum'] as const).map((p) => (
              <TouchableOpacity key={p} style={[styles.planRow, plan === p && styles.planRowActive]} onPress={() => setPlan(p)}>
                <Text style={[styles.planText, plan === p && styles.planTextActive]}>{p}</Text>
                <Text style={[styles.planText, plan === p && styles.planTextActive]}>{p === 'Silver' ? '$9.99' : p === 'Gold' ? '$14.99' : '$19.99'}/mo</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.toggleRow} onPress={() => setAutoRenew(!autoRenew)}>
              <Text style={styles.toggleLabel}>Auto-Renew</Text>
              <Text style={styles.toggleValue}>{autoRenew ? 'On' : 'Off'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.button, styles.primary]} onPress={saveSubscription}>
              <Text style={styles.buttonText}>Save</Text>
            </TouchableOpacity>
          </View>
        )}

        {activeTab === 'personalization' && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Personalization & AI</Text>
            {(
              [
                { label: 'AI Recommendation Style', value: aiFeedback, set: setAiFeedback, choices: ['strict','balanced','flexible'] },
                { label: 'Adaptive Learning', value: adaptiveLearning ? 'On' : 'Off', set: () => setAdaptiveLearning(!adaptiveLearning), toggle: true },
                { label: 'AI Model Version', value: aiModelVersion, set: setAiModelVersion, choices: ['gpt-4o-mini','gpt-4o','gpt-4-turbo'] },
                { label: 'Prediction Confidence', value: predictionConfidence, set: setPredictionConfidence, choices: ['low','medium','high'] },
              ] as any
            ).map((row: any) => (
              <TouchableOpacity key={row.label} style={styles.toggleRow} onPress={() => {
                if (row.toggle) row.set();
              }}>
                <Text style={styles.toggleLabel}>{row.label}</Text>
                {row.choices ? (
                  <TextInput
                    style={[styles.input, styles.inputInline]}
                    value={String(row.value)}
                    onChangeText={(t) => row.set(t)}
                  />
                ) : (
                  <Text style={styles.toggleValue}>{String(row.value)}</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {activeTab === 'integrations' && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Integrations</Text>
            {(['fitbit','appleHealth','googleFit'] as const).map((prov) => (
              <TouchableOpacity key={prov} style={styles.toggleRow} onPress={() => setIntegrations({
                ...integrations,
                wearables: {
                  ...integrations.wearables,
                  [prov]: {
                    connected: !integrations.wearables[prov].connected,
                    lastSync: !integrations.wearables[prov].connected ? new Date().toISOString() : null,
                  }
                }
              })}>
                <Text style={styles.toggleLabel}>Wearable: {prov}</Text>
                <Text style={styles.toggleValue}>{integrations.wearables[prov].connected ? 'Connected' : 'Disconnected'}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.toggleRow} onPress={() => setIntegrations({
              ...integrations,
              calendar: { connected: !integrations.calendar.connected, lastSync: !integrations.calendar.connected ? new Date().toISOString() : null }
            })}>
              <Text style={styles.toggleLabel}>Google Calendar</Text>
              <Text style={styles.toggleValue}>{integrations.calendar.connected ? 'Connected' : 'Disconnected'}</Text>
            </TouchableOpacity>
          </View>
        )}

        {activeTab === 'security' && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Security & Access</Text>
            <TouchableOpacity style={styles.toggleRow} onPress={() => setTwoFactorEnabled(!twoFactorEnabled)}>
              <Text style={styles.toggleLabel}>Two-Factor Authentication</Text>
              <Text style={styles.toggleValue}>{twoFactorEnabled ? 'On' : 'Off'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.toggleRow} onPress={() => setBiometricEnabled(!biometricEnabled)}>
              <Text style={styles.toggleLabel}>Biometric Authentication</Text>
              <Text style={styles.toggleValue}>{biometricEnabled ? 'On' : 'Off'}</Text>
            </TouchableOpacity>
            <View style={styles.toggleRow}>
              <Text style={styles.toggleLabel}>Session Timeout (mins)</Text>
              <TextInput style={[styles.input, styles.inputInline]} value={String(sessionTimeout)} onChangeText={(t) => setSessionTimeout(Number(t) || 0)} keyboardType="number-pad" />
            </View>
            <TouchableOpacity style={[styles.button]} onPress={() => Alert.alert('Info', 'Logged out from all devices (mock)')}>
              <Text style={styles.buttonTextDark}>Logout from All Devices</Text>
            </TouchableOpacity>
          </View>
        )}

        {activeTab === 'system' && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>System & App Preferences</Text>
            <View style={styles.toggleRow}><Text style={styles.toggleLabel}>Theme</Text><TextInput style={[styles.input, styles.inputInline]} value={theme} onChangeText={(t) => setTheme(t as any)} /></View>
            <View style={styles.toggleRow}><Text style={styles.toggleLabel}>Language</Text><TextInput style={[styles.input, styles.inputInline]} value={language} onChangeText={(t) => setLanguage(t as any)} /></View>
            <View style={styles.toggleRow}><Text style={styles.toggleLabel}>Units</Text><TextInput style={[styles.input, styles.inputInline]} value={units} onChangeText={(t) => setUnits(t as any)} /></View>
            <View style={styles.toggleRow}><Text style={styles.toggleLabel}>Default View</Text><TextInput style={[styles.input, styles.inputInline]} value={defaultView} onChangeText={(t) => setDefaultView(t as any)} /></View>
            <TouchableOpacity style={[styles.button, styles.primary]} onPress={saveSystem}>
              <Text style={styles.buttonText}>Save</Text>
            </TouchableOpacity>
          </View>
        )}

        {activeTab === 'help' && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Help & Support</Text>
            <Text style={styles.meta}>For tutorials and FAQs, visit the Help Center (web). You can also chat with the AI Assistant.</Text>
            <TouchableOpacity style={[styles.button]} onPress={() => navigation.navigate('AIAssistant')}>
              <Text style={styles.buttonTextDark}>Open AI Assistant</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { padding: 16, backgroundColor: '#0ea5e9' },
  title: { fontSize: 24, fontWeight: '900', color: 'white' },
  subtitle: { color: '#e0f2fe', marginTop: 4 },
  tabsRow: { paddingHorizontal: 8, paddingBottom: 8, backgroundColor: '#e0f2fe' },
  tabButton: { paddingVertical: 10, paddingHorizontal: 14, marginRight: 8, borderRadius: 16, backgroundColor: '#bfdbfe' },
  tabButtonActive: { backgroundColor: '#7dd3fc' },
  tabButtonText: { color: '#0f172a', fontWeight: '700' },
  tabButtonTextActive: { color: '#0c4a6e' },
  card: { backgroundColor: 'white', marginHorizontal: 12, marginBottom: 12, padding: 14, borderRadius: 14, borderColor: '#e5e7eb', borderWidth: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.12, shadowRadius: 6, elevation: 4 },
  sectionTitle: { fontSize: 18, fontWeight: '900', color: '#0f172a', marginBottom: 12 },
  input: { backgroundColor: 'white', borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 10, marginBottom: 10 },
  inputHalf: { width: '48%' },
  inputInline: { width: 140, textAlign: 'right' },
  row2: { flexDirection: 'row', justifyContent: 'space-between' },
  meta: { color: '#6b7280', marginBottom: 10 },
  button: { padding: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginBottom: 8, borderWidth: 1, borderColor: '#d1d5db' },
  primary: { backgroundColor: '#7c3aed', borderColor: '#7c3aed' },
  danger: { backgroundColor: '#ef4444', borderColor: '#ef4444' },
  buttonText: { color: 'white', fontWeight: '700' },
  buttonTextDark: { color: '#111827', fontWeight: '700' },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  toggleLabel: { color: '#111827', fontWeight: '600' },
  toggleValue: { color: '#111827' },
  subheading: { color: '#374151', fontWeight: '700', marginTop: 8, marginBottom: 6 },
  planRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, paddingHorizontal: 12, marginBottom: 8 },
  planRowActive: { borderColor: '#10b981', backgroundColor: '#ecfdf5' },
  planText: { color: '#374151', fontWeight: '600' },
  planTextActive: { color: '#065f46' },
});


