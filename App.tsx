/**
 * NutriAI Mobile App
 * Connects to the existing NutriAI backend
 */

import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import axios from 'axios';
import COLORS from './src/theme/colors';
import API_CONFIG from './src/config/api';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import BeFitScreen from './src/screens/BeFitScreen';
import FoodRecognitionScreen from './src/screens/FoodRecognitionScreen';
import MealsScreen from './src/screens/MealsScreen';
import AIAssistantScreen from './src/screens/AIAssistantScreen';
import AnalyticsScreen from './src/screens/AnalyticsScreen';
import GamificationScreen from './src/screens/GamificationScreen';
import HealthAnalysisScreen from './src/screens/HealthAnalysisScreen';
import MealPlanningScreen from './src/screens/MealPlanningScreen';
import SettingsScreen from './src/screens/SettingsScreen';

// Configure axios
axios.defaults.baseURL = API_CONFIG.BASE_URL;
axios.defaults.timeout = API_CONFIG.TIMEOUT;
axios.defaults.headers.common['Accept'] = 'application/json';

interface User {
  id: string;
  email: string;
  name: string;
}

interface HealthStatus {
  status: string;
  message: string;
  timestamp: string;
  version: string;
}

const Stack = createStackNavigator();

function App(): React.JSX.Element {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [healthStatus, setHealthStatus] = useState<HealthStatus | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  useEffect(() => {
    checkHealth();
  }, []);

  const checkHealth = async () => {
    try {
      const response = await axios.get(API_CONFIG.ENDPOINTS.HEALTH);
      setHealthStatus(response.data);
    } catch (error) {
      console.error('Health check failed:', error);
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    setLoading(true);
    try {
      // Ensure no stale/malformed token interferes with auth
      delete (axios.defaults.headers.common as any)['Authorization'];
      const response = await axios.post(API_CONFIG.ENDPOINTS.AUTH.LOGIN, {
        email,
        password,
      }, { headers: { 'Content-Type': 'application/json' } });
      
      setUser(response.data.user);
      // Save token for authenticated API calls
      if (response.data.token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
      }
      Alert.alert('Success', 'Logged in successfully!');
    } catch (error: any) {
      const apiError = error?.response?.data;
      Alert.alert('Login Failed', apiError?.error || apiError?.message || error?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!email || !password || !name) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      // Clear any stale token before registering
      delete (axios.defaults.headers.common as any)['Authorization'];
      const response = await axios.post('/api/auth/register', {
        email,
        password,
        name,
      }, { headers: { 'Content-Type': 'application/json' } });
      
      setUser(response.data.user);
      if (response.data.token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
      }
      Alert.alert('Success', 'Registered successfully!');
    } catch (error: any) {
      Alert.alert('Registration Failed', error.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setEmail('');
    setPassword('');
    setName('');
  };

  const DashboardScreen = ({ navigation }: { navigation: any }) => (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.primary} />
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        <View style={styles.header}>
          <Text style={styles.title}>🍎 NutriAI Mobile</Text>
          <Text style={styles.subtitle}>AI-Powered Nutrition Assistant</Text>
        </View>

        {/* Health Status */}
        {healthStatus && (
          <View style={styles.statusCard}>
            <Text style={styles.statusTitle}>Backend Status</Text>
            <Text style={styles.statusText}>✅ {healthStatus.message}</Text>
            <Text style={styles.statusVersion}>Version: {healthStatus.version}</Text>
          </View>
        )}

        {!user ? (
          /* Login/Register Form */
          <View style={styles.formContainer}>
            <Text style={styles.formTitle}>Welcome to NutriAI</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Name"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
            
            <TextInput
              style={styles.input}
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            
            <TextInput
              style={styles.input}
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <TouchableOpacity
              style={[styles.button, styles.loginButton]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text style={styles.buttonText}>Login</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.registerButton]}
              onPress={handleRegister}
              disabled={loading}
            >
              <Text style={styles.buttonText}>Register</Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* User Dashboard */
          <View style={styles.dashboardContainer}>
            <Text style={styles.welcomeText}>Welcome, {user.name}!</Text>
            <Text style={styles.userEmail}>{user.email}</Text>

            <View style={styles.featureGrid}>
              <TouchableOpacity
                style={styles.featureCard}
                onPress={() => navigation.navigate('Meals')}
              >
                <Text style={styles.featureIcon}>🍽️</Text>
                <Text style={styles.featureTitle}>Meal Tracking</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.featureCard}
                onPress={() => navigation.navigate('FoodRecognition')}
              >
                <Text style={styles.featureIcon}>🥗</Text>
                <Text style={styles.featureTitle}>Food Recognition</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.featureCard}
                onPress={() => navigation.navigate('Analytics')}
              >
                <Text style={styles.featureIcon}>📊</Text>
                <Text style={styles.featureTitle}>Analytics</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.featureCard}
                onPress={() => navigation.navigate('AIAssistant')}
              >
                <Text style={styles.featureIcon}>🤖</Text>
                <Text style={styles.featureTitle}>AI Assistant</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.featureCard}
                onPress={() => navigation.navigate('Gamification')}
              >
                <Text style={styles.featureIcon}>🏅</Text>
                <Text style={styles.featureTitle}>Gamification</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.featureCard}
                onPress={() => navigation.navigate('HealthAnalysis')}
              >
                <Text style={styles.featureIcon}>🩺</Text>
                <Text style={styles.featureTitle}>Health Analysis</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.featureCard}
                onPress={() => navigation.navigate('MealPlanning')}
              >
                <Text style={styles.featureIcon}>📝</Text>
                <Text style={styles.featureTitle}>Meal Planning</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.featureCard}
                onPress={() => navigation.navigate('BeFit', { userName: user?.name })}
              >
                <Text style={styles.featureIcon}>💪</Text>
                <Text style={styles.featureTitle}>Workouts</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.featureCard}
                onPress={() => navigation.navigate('Settings')}
              >
                <Text style={styles.featureIcon}>⚙️</Text>
                <Text style={styles.featureTitle}>Settings</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.button, styles.logoutButton]}
              onPress={handleLogout}
            >
              <Text style={styles.buttonText}>Logout</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );

  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={DashboardScreen} options={{ headerShown: false }} />
        <Stack.Screen name="BeFit" component={BeFitScreen} options={{ title: 'BeFit' }} />
        <Stack.Screen name="FoodRecognition" component={FoodRecognitionScreen} options={{ title: 'Food Recognition' }} />
        <Stack.Screen name="Meals" component={MealsScreen} options={{ title: 'Meals' }} />
        <Stack.Screen name="AIAssistant" component={AIAssistantScreen} options={{ title: 'AI Assistant' }} />
        <Stack.Screen name="Analytics" component={AnalyticsScreen} options={{ title: 'Analytics' }} />
        <Stack.Screen name="Gamification" component={GamificationScreen} options={{ title: 'Gamification' }} />
        <Stack.Screen name="HealthAnalysis" component={HealthAnalysisScreen} options={{ title: 'Health Analysis' }} />
        <Stack.Screen name="MealPlanning" component={MealPlanningScreen} options={{ title: 'Meal Planning' }} />
        <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: COLORS.primary,
    padding: 24,
    alignItems: 'center',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  title: {
    fontSize: 30,
    fontWeight: '900',
    color: 'white',
    marginBottom: 6,
  },
  subtitle: { fontSize: 16, color: COLORS.primaryLight },
  statusCard: {
    backgroundColor: 'white',
    margin: 16,
    padding: 16,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
    borderLeftWidth: 6,
    borderLeftColor: COLORS.success,
  },
  statusTitle: { fontSize: 18, fontWeight: '800', marginBottom: 8, color: COLORS.textPrimary },
  statusText: { fontSize: 16, color: COLORS.success, marginBottom: 4 },
  statusVersion: { fontSize: 14, color: COLORS.textSecondary },
  formContainer: {
    padding: 20,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#374151',
  },
  input: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    fontSize: 16,
  },
  button: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  loginButton: {
    backgroundColor: '#7c3aed',
  },
  registerButton: {
    backgroundColor: '#0ea5e9',
  },
  logoutButton: {
    backgroundColor: '#ef4444',
    marginTop: 20,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  dashboardContainer: {
    padding: 20,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 5,
    color: '#374151',
  },
  userEmail: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    color: '#6b7280',
  },
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  featureCard: {
    backgroundColor: 'white',
    width: '48%',
    padding: 20,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 7,
    elevation: 5,
    borderTopWidth: 5,
    borderTopColor: COLORS.accent,
  },
  featureIcon: {
    fontSize: 34,
    marginBottom: 10,
  },
  featureTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary, textAlign: 'center' },
});

export default App;