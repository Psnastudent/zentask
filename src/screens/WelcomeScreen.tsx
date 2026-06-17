import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../context/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';

export default function WelcomeScreen() {
  const { colors } = useTheme();
  const [name, setName] = useState('');
  const navigation = useNavigation<any>();

  const handleStart = async () => {
    if (name.trim() !== '') {
      await AsyncStorage.setItem('@username', name.trim());
      navigation.replace('Main');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>Welcome to ZenTask</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Your personal productivity and focus companion.</Text>
      
      <View style={styles.inputContainer}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>What should we call you?</Text>
        <TextInput 
          style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
          placeholder="Enter your name"
          placeholderTextColor={colors.textSecondary}
          value={name}
          onChangeText={setName}
          autoFocus
        />
      </View>

      <TouchableOpacity onPress={handleStart} activeOpacity={0.8} disabled={name.trim() === ''}>
        <LinearGradient 
          colors={name.trim() === '' ? [colors.border, colors.border] : colors.gradientCyan}
          style={styles.button}
          start={{x: 0, y: 0}} end={{x: 1, y: 1}}
        >
          <Text style={styles.buttonText}>Get Started</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 36, fontWeight: '800', marginBottom: 12, textAlign: 'center' },
  subtitle: { fontSize: 16, fontWeight: '500', textAlign: 'center', marginBottom: 40, paddingHorizontal: 20 },
  inputContainer: { width: '100%', maxWidth: 400, marginBottom: 40 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8, marginLeft: 4 },
  input: { fontSize: 18, padding: 16, borderRadius: 16, borderWidth: 1, fontWeight: '600' },
  button: { paddingVertical: 16, paddingHorizontal: 32, borderRadius: 24, width: '100%', maxWidth: 300, alignItems: 'center' },
  buttonText: { color: '#FFF', fontSize: 18, fontWeight: '800' }
});
