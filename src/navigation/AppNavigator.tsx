import React, { useState, useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BlurView } from 'expo-blur';
import { StyleSheet, View, Modal, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Home, User, ShieldAlert, Calendar } from 'lucide-react-native';

import HomeScreen from '../screens/HomeScreen';
import FocusScreen from '../screens/FocusScreen';
import CalendarScreen from '../screens/CalendarScreen';
import ProfileScreen from '../screens/ProfileScreen';
import WelcomeScreen from '../screens/WelcomeScreen';
import LoginScreen from '../screens/LoginScreen';
import { useTheme } from '../context/ThemeContext';
import { useTasks } from '../context/TaskContext';
import { AppMonitor } from '../modules/AppMonitor';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function InterventionModal({ visible, data, onClose }: { visible: boolean, data: {app: string, duration: number} | null, onClose: () => void }) {
  const { tasks } = useTasks();
  const { colors } = useTheme();
  
  if (!visible || !data) return null;
  
  const todayString = new Date().toISOString().split('T')[0];
  const pendingTasks = tasks.filter(t => t.date === todayString && !t.completed);

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={[styles.interventionOverlay, { backgroundColor: colors.background }]}>
        <Text style={{ fontSize: 72, textAlign: 'center', marginBottom: 10 }}>🛑</Text>
        <Text style={[styles.interventionTitle, { color: colors.text }]}>Time to take a break!</Text>
        <Text style={[styles.interventionSub, { color: colors.textSecondary }]}>
          You've been doomscrolling {data.app} for {data.duration} minutes.
        </Text>
        
        <View style={[styles.interventionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.interventionTasksHeader, { color: colors.text }]}>You still have work to do today:</Text>
          <ScrollView style={{ maxHeight: 300 }}>
            {pendingTasks.length === 0 ? (
               <Text style={{ color: colors.textSecondary, fontStyle: 'italic', marginTop: 10 }}>Actually, you finished everything. But you should still rest your eyes!</Text>
            ) : (
               pendingTasks.map(t => (
                 <View key={t.id} style={styles.interventionTaskItem}>
                   <View style={[styles.interventionDot, { backgroundColor: colors.statusActive }]} />
                   <Text style={[styles.interventionTaskText, { color: colors.text }]}>{t.title}</Text>
                 </View>
               ))
            )}
          </ScrollView>
        </View>
        
        <TouchableOpacity style={[styles.returnBtn, { backgroundColor: colors.statusActive }]} onPress={onClose}>
          <Text style={styles.returnBtnText}>I'm Returning to Work</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

function TabNavigator() {
  const { colors } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarBackground: () => (
          <BlurView tint="dark" intensity={80} style={StyleSheet.absoluteFill} />
        ),
        tabBarShowLabel: false,
        tabBarActiveTintColor: colors.statusActive,
        tabBarInactiveTintColor: colors.textSecondary,
      }}
    >
      <Tab.Screen 
        name="HomeTab" 
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color }) => (
            <View style={[styles.iconWrapper, color === colors.statusActive && { backgroundColor: 'rgba(255,255,255,0.1)' }]}>
              <Home color={color} size={24} />
            </View>
          )
        }}
      />
      <Tab.Screen 
        name="FocusTab" 
        component={FocusScreen}
        options={{
          tabBarIcon: ({ color }) => (
            <View style={[styles.iconWrapper, color === colors.statusActive && { backgroundColor: 'rgba(255,255,255,0.1)' }]}>
              <ShieldAlert color={color} size={24} />
            </View>
          )
        }}
      />
      <Tab.Screen 
        name="CalendarTab" 
        component={CalendarScreen}
        options={{
          tabBarIcon: ({ color }) => (
            <View style={[styles.iconWrapper, color === colors.statusActive && { backgroundColor: 'rgba(255,255,255,0.1)' }]}>
              <Calendar color={color} size={24} />
            </View>
          )
        }}
      />
      <Tab.Screen 
        name="ProfileTab" 
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color }) => (
            <View style={[styles.iconWrapper, color === colors.statusActive && { backgroundColor: 'rgba(255,255,255,0.1)' }]}>
              <User color={color} size={24} />
            </View>
          )
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator({ initialRoute }: { initialRoute: 'Login' | 'Welcome' | 'Main' }) {
  const [interventionData, setInterventionData] = useState<{app: string, duration: number} | null>(null);

  useEffect(() => {
    const sub = AppMonitor.addDoomscrollListener((data) => {
      setInterventionData({ app: data.app, duration: data.durationMinutes });
    });
    return () => sub?.remove();
  }, []);

  return (
    <>
      <Stack.Navigator initialRouteName={initialRoute} screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Main" component={TabNavigator} />
      </Stack.Navigator>
      
      <InterventionModal 
        visible={interventionData !== null} 
        data={interventionData} 
        onClose={() => setInterventionData(null)} 
      />
    </>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    borderTopWidth: 0,
    elevation: 0,
    height: 70,
    backgroundColor: 'transparent'
  },
  iconWrapper: {
    padding: 10,
    borderRadius: 20
  },
  interventionOverlay: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center'
  },
  interventionTitle: {
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8
  },
  interventionSub: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 32
  },
  interventionCard: {
    width: '100%',
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 32
  },
  interventionTasksHeader: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16
  },
  interventionTaskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12
  },
  interventionDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12
  },
  interventionTaskText: {
    fontSize: 18,
    fontWeight: '600'
  },
  returnBtn: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 30,
    width: '100%',
    alignItems: 'center'
  },
  returnBtnText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700'
  }
});
