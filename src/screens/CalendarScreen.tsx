import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Calendar as CalendarIcon, CheckCircle, TrendingUp } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { useTasks } from '../context/TaskContext';

export default function CalendarScreen() {
  const { colors } = useTheme();
  const { tasks } = useTasks();

  const todayString = new Date().toISOString().split('T')[0];
  const todaysTasks = tasks.filter(t => t.date === todayString);
  const completedToday = todaysTasks.filter(t => t.completed).length;
  const progressPercent = todaysTasks.length > 0 ? Math.round((completedToday / todaysTasks.length) * 100) : 0;
  
  const completedTasksHistory = tasks.filter(t => t.completed).slice(0, 10);

  // Calculate real progress for the last 7 days
  const last7DaysProgress = useMemo(() => {
    const arr = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dStr = d.toISOString().split('T')[0];
      const dTasks = tasks.filter(t => t.date === dStr);
      const completed = dTasks.filter(t => t.completed).length;
      const pct = dTasks.length > 0 ? Math.round((completed / dTasks.length) * 100) : 0;
      // height can map from 0-100 to pixels, say max 100px
      arr.push({ date: dStr, height: pct });
    }
    return arr;
  }, [tasks]);

  return (
    <View style={[styles.mainContainer, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Calendar</Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.text }]}>
          <View style={styles.cardHeader}>
            <CalendarIcon color={colors.statusActive} size={24} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>Daily Progress</Text>
          </View>
          <View style={[styles.progressRing, { borderColor: colors.pill }]}>
            <Text style={[styles.progressValue, { color: colors.text }]}>{progressPercent}%</Text>
          </View>
          <Text style={[styles.cardDesc, { color: colors.textSecondary }]}>
            {todaysTasks.length === 0 ? "Add tasks to track your progress!" : 
             progressPercent === 100 ? "You've completed all tasks today!" : 
             `You've completed ${completedToday} out of ${todaysTasks.length} tasks.`}
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.text }]}>
          <View style={styles.cardHeader}>
            <TrendingUp color={colors.statusActive} size={24} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>Weekly Progress</Text>
          </View>
          <View style={styles.chartPlaceholder}>
            {last7DaysProgress.map((dayData, i) => (
              <View key={i} style={{ alignItems: 'center', width: '12%' }}>
                <View style={[styles.bar, { height: dayData.height === 0 ? 5 : dayData.height, backgroundColor: colors.statusActive, width: '100%' }]} />
              </View>
            ))}
          </View>
        </View>

        <View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Task History</Text>
          <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.text }]}>
            {completedTasksHistory.length === 0 ? (
              <Text style={{ color: colors.textSecondary, textAlign: 'center', marginVertical: 10 }}>No completed tasks yet.</Text>
            ) : (
              completedTasksHistory.map((task, i) => (
                <View key={task.id} style={[styles.historyRow, { borderBottomColor: colors.border }]}>
                  <CheckCircle color={colors.statusActive} size={20} />
                  <View style={styles.historyTextContainer}>
                    <Text style={[styles.historyTitle, { color: colors.text }]}>{task.title}</Text>
                    <Text style={[styles.historyTime, { color: colors.textSecondary }]}>{task.date}</Text>
                  </View>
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
  
  progressRing: { alignSelf: 'center', width: 120, height: 120, borderRadius: 60, borderWidth: 8, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  progressValue: { fontSize: 32, fontWeight: '900' },
  cardDesc: { fontSize: 15, textAlign: 'center', fontWeight: '600' },
  
  chartPlaceholder: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 100, marginTop: 10 },
  bar: { width: '12%', borderRadius: 6 },
  
  sectionTitle: { fontSize: 24, fontWeight: '800', marginBottom: 16, marginTop: 10 },
  historyRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  historyTextContainer: { marginLeft: 12 },
  historyTitle: { fontSize: 16, fontWeight: '700' },
  historyTime: { fontSize: 13, marginTop: 2 },
});
