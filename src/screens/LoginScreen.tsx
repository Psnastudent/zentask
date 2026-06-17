import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Mail, Phone, ArrowRight } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../context/ThemeContext';

export default function LoginScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<any>();
  const [phoneNumber, setPhoneNumber] = useState('');

  const handleFakeLogin = async () => {
    // We mock login for now until Firebase is fully configured with google-services.json
    await AsyncStorage.setItem('@hasLoggedIn', 'true');
    navigation.replace('Welcome'); // Go to onboarding
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <Text style={[styles.titleScript, { color: colors.text }]}>ZenTask</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Your safe space for focus.</Text>

        <View style={{ marginTop: 60, width: '100%' }}>
          <Text style={[styles.label, { color: colors.text }]}>Enter Phone Number</Text>
          <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Phone color={colors.textSecondary} size={20} />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="+1 234 567 8900"
              placeholderTextColor={colors.textSecondary}
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              keyboardType="phone-pad"
            />
          </View>

          <TouchableOpacity activeOpacity={0.8} onPress={handleFakeLogin}>
            <LinearGradient colors={colors.gradientCyan} style={styles.btn} start={{x:0,y:0}} end={{x:1,y:1}}>
              <Text style={styles.btnText}>Continue with Phone</Text>
              <ArrowRight color="#FFF" size={20} />
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.dividerRow}>
            <View style={[styles.line, { backgroundColor: colors.border }]} />
            <Text style={[styles.dividerText, { color: colors.textSecondary }]}>OR</Text>
            <View style={[styles.line, { backgroundColor: colors.border }]} />
          </View>

          <TouchableOpacity activeOpacity={0.8} onPress={handleFakeLogin} style={[styles.googleBtn, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Mail color={colors.text} size={20} />
            <Text style={[styles.googleBtnText, { color: colors.text }]}>Continue with Google</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 30, justifyContent: 'center', alignItems: 'center' },
  titleScript: { fontSize: 64, fontFamily: 'serif', fontStyle: 'italic', fontWeight: '400', marginBottom: 10 },
  subtitle: { fontSize: 18, fontWeight: '600' },
  
  label: { fontSize: 14, fontWeight: '700', marginBottom: 8, marginLeft: 4 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, height: 60, borderRadius: 16, borderWidth: 1, marginBottom: 20 },
  input: { flex: 1, marginLeft: 12, fontSize: 16, fontWeight: '600' },
  
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 60, borderRadius: 30 },
  btnText: { color: '#FFF', fontSize: 18, fontWeight: '800', marginRight: 8 },
  
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 30 },
  line: { flex: 1, height: 1 },
  dividerText: { marginHorizontal: 16, fontWeight: '700' },
  
  googleBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 60, borderRadius: 30, borderWidth: 1 },
  googleBtnText: { fontSize: 18, fontWeight: '700', marginLeft: 12 }
});
