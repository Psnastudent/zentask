import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Switch, ScrollView } from 'react-native';
import { AppMonitor } from '../modules/AppMonitor';

export default function ReportScreen() {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [logs, setLogs] = useState<{app: string; duration: number}[]>([]);

  useEffect(() => {
    // Listen for doomscroll events
    const sub = AppMonitor.addDoomscrollListener((data) => {
      setLogs((prev) => [{ app: data.app, duration: data.durationMinutes }, ...prev]);
    });
    return () => sub?.remove();
  }, []);

  const toggleMonitoring = async (val: boolean) => {
    if (val) {
      const success = await AppMonitor.startMonitoring();
      if (success) setIsMonitoring(true);
    } else {
      await AppMonitor.stopMonitoring();
      setIsMonitoring(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Protection</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Doomscroll Monitor</Text>
        <Text style={styles.cardDesc}>
          Blocks infinite scrolling apps like TikTok & Instagram when in Focus Mode.
        </Text>
        <View style={styles.switchRow}>
          <Text style={styles.status}>{isMonitoring ? 'Active' : 'Inactive'}</Text>
          <Switch value={isMonitoring} onValueChange={toggleMonitoring} trackColor={{ true: '#ffffff', false: '#333' }} />
        </View>
      </View>
      
      <Text style={styles.subtitle}>Recent Activity</Text>
      <ScrollView style={styles.logs}>
        {logs.length === 0 ? (
          <Text style={styles.empty}>No doomscrolling detected yet.</Text>
        ) : (
          logs.map((log, idx) => (
            <View key={idx} style={styles.logItem}>
              <Text style={styles.logApp}>{log.app}</Text>
              <Text style={styles.logTime}>{log.duration} min</Text>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', padding: 24, paddingTop: 60 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#fff', marginBottom: 24 },
  card: { backgroundColor: 'rgba(255,255,255,0.05)', padding: 20, borderRadius: 20, marginBottom: 30, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  cardTitle: { color: '#fff', fontSize: 18, fontWeight: '600', marginBottom: 8 },
  cardDesc: { color: 'rgba(255,255,255,0.6)', fontSize: 14, marginBottom: 16, lineHeight: 20 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  status: { color: '#fff', fontWeight: 'bold' },
  subtitle: { fontSize: 20, fontWeight: '600', color: '#fff', marginBottom: 16 },
  logs: { flex: 1 },
  empty: { color: 'rgba(255,255,255,0.4)', textAlign: 'center', marginTop: 40 },
  logItem: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  logApp: { color: '#fff', fontSize: 16 },
  logTime: { color: '#ff4444', fontSize: 16, fontWeight: 'bold' }
});
