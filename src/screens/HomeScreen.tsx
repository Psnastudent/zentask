import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Animated, { FadeInDown, useSharedValue, useAnimatedScrollHandler, useAnimatedStyle, interpolate, Extrapolation, SharedValue } from 'react-native-reanimated';
import { CheckCircle2, Circle, Flame, Target, Quote, Plus, X, Bell, Send } from 'lucide-react-native';
import { useScore } from '../context/ScoreContext';
import { useTheme } from '../context/ThemeContext';
import { useTasks, Task } from '../context/TaskContext';

const QUOTES_MAP: Record<string, string[]> = {
  "Focus": [
    "Stay focused, stay present.",
    "Your focus determines your reality.",
    "Starve your distractions, feed your focus."
  ],
  "Deep Work": [
    "Concentrate all your thoughts upon the work in hand.",
    "The successful warrior is the average man, with laser-like focus.",
    "Deep work is the superpower of the 21st century."
  ],
  "Relaxation": [
    "Calm mind brings inner strength and self-confidence.",
    "Tension is who you think you should be. Relaxation is who you are.",
    "Breathe deep, let go, and relax."
  ],
  "Study": [
    "Education is the most powerful weapon.",
    "The beautiful thing about learning is that no one can take it away from you.",
    "Study hard, for the well is deep, and our brains are shallow."
  ],
  "Coding": [
    "Talk is cheap. Show me the code.",
    "First, solve the problem. Then, write the code.",
    "Code is like humor. When you have to explain it, it’s bad."
  ]
};

const TAGS = Object.keys(QUOTES_MAP);

const TaskCard = ({ task, index, toggleTask, colors }: { task: Task, index: number, toggleTask: any, colors: any }) => {
  return (
    <Animated.View 
      entering={FadeInDown.duration(400).delay(index * 100)}
      style={[
        styles.taskCard, 
        { backgroundColor: colors.card, shadowColor: colors.text, marginBottom: 12 }
      ]}
    >
      <TouchableOpacity 
        style={styles.taskCardInner} 
        onPress={() => toggleTask(task.id)}
        activeOpacity={0.7}
      >
        <View style={styles.taskTextCol}>
          <Text style={[styles.taskTag, { color: colors.textSecondary }]}>{task.desc || 'Task'}</Text>
          <Text style={[
            styles.taskTitle, 
            { color: colors.text },
            task.completed && { textDecorationLine: 'line-through', color: colors.textSecondary }
          ]}>
            {task.title}
          </Text>
        </View>
        <View style={[
          styles.checkbox, 
          { borderColor: colors.border },
          task.completed && { backgroundColor: colors.statusActive, borderColor: colors.statusActive }
        ]}>
          {task.completed && <CheckCircle2 color={colors.background} size={16} />}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function HomeScreen() {
  const { score } = useScore();
  const { colors, isDark } = useTheme();
  const { tasks, addTask, toggleTask } = useTasks();
  
  const [userName, setUserName] = useState("Friend");
  const [activeTag, setActiveTag] = useState("Focus");
  const [dailyQuote, setDailyQuote] = useState(QUOTES_MAP["Focus"][0]);
  const [greeting, setGreeting] = useState("Good morning");
  const [calendarDays, setCalendarDays] = useState<{day: string, date: string, isActive: boolean, fullDate: string}[]>([]);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskTime, setNewTaskTime] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem('@username').then(name => {
      if (name) setUserName(name);
    });
    
    const day = new Date().getDate();
    setDailyQuote(QUOTES_MAP["Focus"][day % QUOTES_MAP["Focus"].length]);

    const today = new Date();
    const daysArray = [];
    const daysOfWeek = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    
    for (let i = -2; i <= 2; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      daysArray.push({
        day: daysOfWeek[d.getDay()],
        date: d.getDate().toString(),
        isActive: i === 0,
        fullDate: d.toISOString().split('T')[0]
      });
    }
    setCalendarDays(daysArray);

    const hour = today.getHours();
    if (hour < 12) setGreeting("Good morning");
    else if (hour < 17) setGreeting("Good afternoon");
    else if (hour < 21) setGreeting("Good evening");
    else setGreeting("Good night");
  }, []);

  const handleTagPress = (tag: string) => {
    setActiveTag(tag);
    const quotes = QUOTES_MAP[tag];
    setDailyQuote(quotes[Math.floor(Math.random() * quotes.length)]);
  };

  const handleToggleTask = (id: string) => {
    toggleTask(id);
    const t = tasks.find(x => x.id === id);
    if (t && !t.completed) showToast("Task Completed! Awesome job.");
  };

  const handleAddTask = () => {
    if (newTaskTitle.trim() === '') return;
    addTask(newTaskTitle.trim(), 'Custom Task', newTaskTime.trim());
    setNewTaskTitle("");
    setNewTaskTime("");
    setIsModalVisible(false);
    showToast("Task Added!");
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const completedCount = tasks.filter(t => t.completed).length;
  const todayString = new Date().toISOString().split('T')[0];
  const todaysTasks = tasks.filter(t => t.date === todayString);

  return (
    <View style={[styles.mainContainer, { backgroundColor: colors.background }]}>
      <LinearGradient 
        colors={isDark ? ['#4A3B8C', colors.background] : ['#A694F5', colors.background]} 
        style={StyleSheet.absoluteFill}
        start={{x: 0, y: 0}}
        end={{x: 0, y: 0.6}}
      />

      <ScrollView 
        contentContainerStyle={styles.container} 
        showsVerticalScrollIndicator={false}
      >
        
        <Animated.View entering={FadeInDown.duration(600)} style={styles.header}>
          <Text style={[styles.safeSpaceScript, { color: '#FFF' }]}>Safe space</Text>
          <Text style={[styles.forYourScript, { color: '#FFF' }]}>for Your</Text>
          <Text style={[styles.thoughtsScript, { color: '#FFF' }]}>Thoughts</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(600).delay(100)} style={styles.searchBarContainer}>
          <View style={styles.searchBar}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{userName.charAt(0).toUpperCase()}</Text>
            </View>
            <Text style={styles.searchPlaceholder}>{greeting}, {userName}!</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(600).delay(200)}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tagsContainer}>
            {TAGS.map((tag, idx) => (
              <TouchableOpacity key={idx} onPress={() => handleTagPress(tag)} activeOpacity={0.8}>
                <View style={[styles.tagPill, activeTag === tag && styles.tagPillActive]}>
                  <Text style={[styles.tagText, activeTag === tag && styles.tagTextActive]}>{tag}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(400).delay(300)}>
          <View style={[styles.calendarContainer, { backgroundColor: colors.card, shadowColor: colors.text }]}>
            <View style={styles.calendarRow}>
              {calendarDays.map((d, i) => (
                <View key={i} style={[styles.calendarDay, d.isActive && { backgroundColor: colors.statusActive }]}>
                  <Text style={[styles.calDayText, { color: d.isActive ? '#fff' : colors.textSecondary }]}>{d.day}</Text>
                  <Text style={[styles.calDateText, { color: d.isActive ? '#fff' : colors.text }]}>{d.date}</Text>
                </View>
              ))}
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(400).delay(400)}>
          <LinearGradient colors={colors.gradientPink} style={styles.quoteCardWrapper} start={{x: 0, y: 0}} end={{x: 1, y: 1}}>
            <View style={styles.quoteContent}>
              <Quote color="#fff" size={24} style={{ marginBottom: 12 }} />
              <Text style={styles.quoteText}>"{dailyQuote}"</Text>
            </View>
          </LinearGradient>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(400).delay(500)} style={styles.taskStatsHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Today's Focus</Text>
          <View style={[styles.statsPill, { backgroundColor: colors.pill }]}>
            <Text style={[styles.statsPillText, { color: colors.pillText }]}>{completedCount} / {todaysTasks.length} Completed</Text>
          </View>
        </Animated.View>

        <View style={{ marginTop: 24 }}>
          {todaysTasks.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No tasks for today. Tap + to add one!</Text>
            </View>
          ) : (
            todaysTasks.map((task, index) => (
              <TaskCard 
                key={task.id} 
                task={task} 
                index={index} 
                toggleTask={handleToggleTask} 
                colors={colors}
              />
            ))
          )}
        </View>

        <View style={{height: 120}} />
      </ScrollView>

      <Animated.View entering={FadeInDown.duration(400).delay(700)} style={styles.fabWrapper}>
        <TouchableOpacity style={[styles.fab, { backgroundColor: colors.fab }]} activeOpacity={0.8} onPress={() => setIsModalVisible(true)}>
          <Plus color={colors.fabIcon} size={32} />
        </TouchableOpacity>
      </Animated.View>

      <Modal visible={isModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.background, borderColor: colors.border }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>New Task</Text>
              <TouchableOpacity onPress={() => setIsModalVisible(false)}>
                <X color={colors.textSecondary} size={24} />
              </TouchableOpacity>
            </View>
            
            <Text style={[styles.label, { color: colors.textSecondary }]}>What do you need to focus on?</Text>
            <TextInput 
              style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              placeholder="e.g. Read a book"
              placeholderTextColor={colors.textSecondary}
              value={newTaskTitle}
              onChangeText={setNewTaskTitle}
              autoFocus
            />

            <Text style={[styles.label, { color: colors.textSecondary, marginTop: 16 }]}>Time (Optional)</Text>
            <TextInput 
              style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              placeholder="e.g. 10:00 - 11:00"
              placeholderTextColor={colors.textSecondary}
              value={newTaskTime}
              onChangeText={setNewTaskTime}
            />

            <TouchableOpacity onPress={handleAddTask} style={{ marginTop: 24 }} activeOpacity={0.8}>
              <LinearGradient colors={colors.gradientCyan} style={styles.submitBtn} start={{x: 0, y: 0}} end={{x: 1, y: 1}}>
                <Text style={styles.submitBtnText}>Add Task</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {toastMessage && (
        <Animated.View entering={FadeInDown.duration(300)} style={styles.toastWrapper}>
          <LinearGradient colors={colors.gradientPink} style={styles.toast} start={{x: 0, y: 0}} end={{x: 1, y: 1}}>
            <Bell color="#fff" size={20} style={{ marginRight: 12 }} />
            <Text style={styles.toastText}>{toastMessage}</Text>
          </LinearGradient>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1 },
  container: { padding: 24, paddingTop: 80, width: '100%', maxWidth: 600, alignSelf: 'center' },
  header: { marginBottom: 30, paddingHorizontal: 10, alignItems: 'center' },
  safeSpaceScript: { fontSize: 48, fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif', fontStyle: 'italic', fontWeight: '400', textAlign: 'center', lineHeight: 52, textShadowColor: 'rgba(0,0,0,0.1)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4 },
  forYourScript: { fontSize: 32, fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif', fontStyle: 'italic', fontWeight: '400', textAlign: 'right', width: '100%', paddingRight: 40, lineHeight: 38, textShadowColor: 'rgba(0,0,0,0.1)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4 },
  thoughtsScript: { fontSize: 56, fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif', fontStyle: 'italic', fontWeight: '600', textAlign: 'center', lineHeight: 64, textShadowColor: 'rgba(0,0,0,0.1)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4 },
  searchBarContainer: { marginBottom: 20 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.85)', padding: 12, borderRadius: 30, elevation: 8, shadowColor: '#000', shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.15, shadowRadius: 10 },
  avatarCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#8A78F3', justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#FFF', fontWeight: '800', fontSize: 16 },
  searchPlaceholder: { flex: 1, marginLeft: 12, fontSize: 15, fontWeight: '600', color: '#555' },
  tagsContainer: { paddingBottom: 20 },
  tagPill: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.4)', marginRight: 12 },
  tagPillActive: { backgroundColor: '#FFF' },
  tagText: { fontSize: 14, fontWeight: '700', color: '#333' },
  tagTextActive: { color: '#000' },
  calendarContainer: { borderRadius: 24, padding: 20, marginBottom: 20, elevation: 4, shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.05, shadowRadius: 10 },
  calendarRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  calendarDay: { width: 45, height: 65, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  calDayText: { fontSize: 13, fontWeight: '600', marginBottom: 4 },
  calDateText: { fontSize: 16, fontWeight: '700' },
  quoteCardWrapper: { borderRadius: 24, marginBottom: 20, overflow: 'hidden', minHeight: 160, elevation: 4, shadowColor: '#000', shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.2, shadowRadius: 10 },
  quoteContent: { padding: 24, flex: 1, justifyContent: 'center' },
  quoteText: { fontSize: 22, fontWeight: '700', color: '#fff', letterSpacing: -0.5, lineHeight: 30 },
  taskStatsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, marginTop: 10 },
  sectionTitle: { fontSize: 24, fontWeight: '800' },
  statsPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  statsPillText: { fontSize: 12, fontWeight: '700' },
  
  emptyState: { alignItems: 'center', marginTop: 20, paddingVertical: 30 },
  emptyText: { fontSize: 16, fontStyle: 'italic', marginTop: 10 },
  
  taskCard: { borderRadius: 24, padding: 20, elevation: 4, shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.05, shadowRadius: 10 },
  taskCardInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  taskTextCol: { flex: 1, paddingRight: 16 },
  taskTag: { fontSize: 14, fontWeight: '700', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  taskTitle: { fontSize: 20, fontWeight: '700' },
  checkbox: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, justifyContent: 'center', alignItems: 'center' },
  
  taskFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  taskTime: { fontSize: 14, fontWeight: '600' },
  taskTags: { fontSize: 14, fontWeight: '600' },

  fabWrapper: { position: 'absolute', bottom: 75, right: 24, width: 64, height: 64 },
  fab: { width: 64, height: 64, borderRadius: 32, justifyContent: 'center', alignItems: 'center', elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, paddingBottom: 40, borderWidth: 1, borderBottomWidth: 0 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 24, fontWeight: '800' },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8, marginLeft: 4 },
  input: { fontSize: 16, padding: 16, borderRadius: 16, borderWidth: 1, fontWeight: '600' },
  submitBtn: { paddingVertical: 16, borderRadius: 24, alignItems: 'center' },
  submitBtnText: { color: '#FFF', fontSize: 18, fontWeight: '800' },

  toastWrapper: { position: 'absolute', top: 50, width: '100%', paddingHorizontal: 24, alignItems: 'center', zIndex: 999 },
  toast: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 24, borderRadius: 30, elevation: 8, shadowColor: '#000', shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.3, shadowRadius: 10 },
  toastText: { color: '#fff', fontSize: 16, fontWeight: '700' }
});
