import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Switch, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppMonitor } from '../modules/AppMonitor';
import { ShieldAlert, Clock, Settings2 } from 'lucide-react-native';
import { useScore } from '../context/ScoreContext';
import { useTheme } from '../context/ThemeContext';

const APPS_LIST = [
  { id: 'com.instagram.android', name: 'Instagram' },
  { id: 'com.zhiliaoapp.musically', name: 'TikTok' },
  { id: 'com.twitter.android', name: 'X / Twitter' },
  { id: 'com.google.android.youtube', name: 'YouTube' },
  { id: 'com.reddit.frontpage', name: 'Reddit' }
];

export default function FocusScreen() {
  const { subtractPoints } = useScore();
  const { colors } = useTheme();
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [logs, setLogs] = useState<{app: string; duration: number}[]>([]);
  const [monitoredApps, setMonitoredApps] = useState<string[]>(['com.instagram.android', 'com.zhiliaoapp.musically']);
  const [timeLimit, setTimeLimit] = useState<string>("45");

  useEffect(() => {
    loadSettings();
    const sub = AppMonitor.addDoomscrollListener((data) => {
      setLogs((prev) => [{ app: data.app, duration: data.durationMinutes }, ...prev]);
      subtractPoints(data.durationMinutes * 5);
    });
    return () => sub?.remove();
  }, [subtractPoints]);

  const loadSettings = async () => {
    try {
      const savedApps = await AsyncStorage.getItem('@monitored_apps');
      const savedLimit = await AsyncStorage.getItem('@time_limit');
      
      let currentApps = ['com.instagram.android', 'com.zhiliaoapp.musically'];
      let currentLimit = "45";
      
      if (savedApps) {
        currentApps = JSON.parse(savedApps);
        setMonitoredApps(currentApps);
      }
      if (savedLimit) {
        currentLimit = savedLimit;
        setTimeLimit(currentLimit);
      }
      
      // Sync loaded settings to native module
      const limitNum = parseInt(currentLimit, 10);
      await AppMonitor.updateSettings(currentApps, isNaN(limitNum) ? 45 : limitNum);
    } catch (e) { console.error(e); }
  };

  const saveSettings = async (apps: string[], limit: string) => {
    try {
      await AsyncStorage.setItem('@monitored_apps', JSON.stringify(apps));
      await AsyncStorage.setItem('@time_limit', limit);
      const limitNum = parseInt(limit, 10);
      await AppMonitor.updateSettings(apps, isNaN(limitNum) ? 5 : limitNum);
    } catch (e) { console.error(e); }
  };

  const toggleMonitoring = async (val: boolean) => {
    if (val) {
      const success = await AppMonitor.startMonitoring();
      if (success) setIsMonitoring(true);
    } else {
      await AppMonitor.stopMonitoring();
      setIsMonitoring(false);
    }
  };

  const toggleApp = (id: string) => {
    const updated = monitoredApps.includes(id) 
      ? monitoredApps.filter(app => app !== id)
      : [...monitoredApps, id];
    setMonitoredApps(updated);
    saveSettings(updated, timeLimit);
  };

  const updateTimeLimit = (val: string) => {
    // Maximum time 120 minutes (no minimum)
    const numericVal = parseInt(val, 10);
    if (!isNaN(numericVal) && numericVal > 120) {
      val = "120";
    }
    setTimeLimit(val);
    saveSettings(monitoredApps, val);
  };

  return (
    <View style={[styles.mainContainer, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Focus Monitor</Text>
        </View>

        {/* Master Switch */}
        <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.text }]}>
          <View style={styles.cardHeader}>
            <ShieldAlert color={colors.statusActive} size={24} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>Doomscroll Protection</Text>
          </View>
          <View style={styles.switchRow}>
            <Text style={[styles.statusText, { color: colors.textSecondary }]}>{isMonitoring ? 'Protection Active' : 'Protection Paused'}</Text>
            <Switch value={isMonitoring} onValueChange={toggleMonitoring} trackColor={{ true: colors.statusActive, false: colors.border }} thumbColor="#fff" />
          </View>
        </View>

        {/* Customization Panel */}
        <View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Customization</Text>
          <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.text }]}>
            <View style={styles.settingRow}>
              <View style={styles.settingHeader}>
                <Clock color={colors.textSecondary} size={20} />
                <View style={{ marginLeft: 10 }}>
                  <Text style={[styles.settingTitle, { color: colors.textSecondary, marginLeft: 0 }]}>Time Limit</Text>
                  <Text style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2, fontWeight: '500' }}>Max 120 mins</Text>
                </View>
              </View>
              <TextInput 
                style={[styles.input, { backgroundColor: colors.pill, color: colors.pillText }]}
                keyboardType="number-pad"
                value={timeLimit}
                onChangeText={updateTimeLimit}
                maxLength={3}
              />
            </View>
            
            <View style={[styles.settingHeader, { marginTop: 24, marginBottom: 12 }]}>
              <Settings2 color={colors.textSecondary} size={20} />
              <Text style={[styles.settingTitle, { color: colors.textSecondary }]}>Apps to Monitor</Text>
            </View>
            
            {APPS_LIST.map((app) => (
              <TouchableOpacity key={app.id} style={[styles.appRow, { borderBottomColor: colors.border }]} onPress={() => toggleApp(app.id)}>
                <Text style={[styles.appName, { color: colors.text }]}>{app.name}</Text>
                <View style={[
                  styles.checkbox, 
                  { borderColor: colors.border },
                  monitoredApps.includes(app.id) && { backgroundColor: colors.statusActive, borderColor: colors.statusActive }
                ]} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Logs */}
        <View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Penalties</Text>
          <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.text }]}>
            {logs.length === 0 ? (
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No doomscrolling detected yet. Great job!</Text>
            ) : (
              logs.map((log, idx) => (
                <View key={idx} style={[styles.logRow, { borderBottomColor: colors.border }]}>
                  <Text style={[styles.logApp, { color: colors.text }]}>{log.app}</Text>
                  <Text style={styles.logDuration}>-{log.duration * 5} Pts ({log.duration}m)</Text>
                </View>
              ))
            )}
          </View>
        </View>
        
        <View style={{height: 120}} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1 },
  container: { padding: 24, paddingTop: 60, width: '100%', maxWidth: 600, alignSelf: 'center' },
  headerTitle: { fontSize: 36, fontWeight: '800', marginBottom: 24, letterSpacing: -1 },
  card: { borderRadius: 24, padding: 20, marginBottom: 20, elevation: 4, shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.05, shadowRadius: 10 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  cardTitle: { fontSize: 20, fontWeight: '800', marginLeft: 10 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusText: { fontSize: 16, fontWeight: '700' },
  
  sectionTitle: { fontSize: 24, fontWeight: '800', marginBottom: 16, marginTop: 10 },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  settingHeader: { flexDirection: 'row', alignItems: 'center' },
  settingTitle: { fontSize: 16, fontWeight: '600', marginLeft: 10 },
  input: { fontSize: 18, fontWeight: '700', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, minWidth: 60, textAlign: 'center' },
  
  appRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  appName: { fontSize: 16, fontWeight: '600' },
  checkbox: { width: 24, height: 24, borderRadius: 6, borderWidth: 2 },

  emptyText: { textAlign: 'center', fontStyle: 'italic', paddingVertical: 10 },
  logRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1 },
  logApp: { fontSize: 16, fontWeight: '700' },
  logDuration: { fontSize: 16, fontWeight: '800', color: '#FF6B6B' },
});
