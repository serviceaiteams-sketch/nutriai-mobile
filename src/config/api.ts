// API Configuration for NutriAI Mobile
export const API_CONFIG = {
  // For Android Emulator, use 10.0.2.2 to access host machine's localhost
  BASE_URL: 'http://10.0.2.2:5000',
  
  // For physical device, use your computer's IP address
  // BASE_URL: 'http://192.168.1.100:5000', // Replace with your actual IP
  
  // For iOS Simulator, use localhost
  // BASE_URL: 'http://localhost:5000',
  
  ENDPOINTS: {
    HEALTH: '/api/health',
    AUTH: {
      LOGIN: '/api/auth/login',
      REGISTER: '/api/auth/register',
      LOGOUT: '/api/auth/logout',
    },
    NUTRITION: '/api/nutrition',
    MEALS: '/api/meals',
    MEALS_LOG: '/api/meals/log',
    MEALS_DAILY: (date: string) => `/api/meals/daily/${date}`,
    MEALS_SUMMARY: (date: string) => `/api/meals/summary/${date}`,
    USERS: '/api/users',
    AI: '/api/ai',
    AI_CHAT: '/api/ai/chat',
    WORKOUTS: '/api/workouts',
    ANALYTICS: '/api/analytics',
    ANALYTICS_DASHBOARD: (period: 'week'|'month'|'quarter'='week') => `/api/analytics/dashboard?period=${period}`,
    AI_FOOD_RECOGNIZE: '/api/ai/recognize-food',
    AI_CLASSIFY_MEAL: '/api/ai/classify-meal',
    // Health analysis
    HA_CONDITIONS: '/api/health-analysis/conditions',
    HA_CONDITIONS_BULK: '/api/health-analysis/conditions/bulk',
    HA_UPLOAD_REPORTS: '/api/health-analysis/upload-reports',
    HA_ANALYZE_REPORTS: '/api/health-analysis/analyze-reports',
    HA_FOOD_RECS: '/api/health-analysis/food-recommendations',
    // Meal planning
    MEAL_PLANNING_GENERATE_DYNAMIC: '/api/meal-planning/generate-dynamic',
  },
  
  TIMEOUT: 10000, // 10 seconds
};

export default API_CONFIG;

