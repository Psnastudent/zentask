import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Share, Modal } from 'react-native';
import { Award, Share2, Trophy, Edit3, ChevronDown, ChevronUp, Info, Moon, Sun, X } from 'lucide-react-native';
import { useScore } from '../context/ScoreContext';
import { useTheme } from '../context/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TextInput, Switch } from 'react-native';

export default function ProfileScreen() {
  const { score } = useScore();
  const { colors, isDark, toggleTheme } = useTheme();
  
  const [showAchievements, setShowAchievements] = useState(true);
  const [showBadge, setShowBadge] = useState(true);
  const [showAbout, setShowAbout] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [userName, setUserName] = useState("Zen Master");
  
  // New States
  const [showEditModal, setShowEditModal] = useState(false);
  const [tempName, setTempName] = useState("");
  const [friends, setFriends] = useState<{id: string, name: string, score: number}[]>([]);
  const [friendCode, setFriendCode] = useState("");
  const [enableLeaderboard, setEnableLeaderboard] = useState(true);
  const [enableBadges, setEnableBadges] = useState(true);

  React.useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    try {
      const name = await AsyncStorage.getItem('@username');
      if (name) setUserName(name);
      
      const savedFriends = await AsyncStorage.getItem('@friends_list');
      if (savedFriends) setFriends(JSON.parse(savedFriends));

      const prefLb = await AsyncStorage.getItem('@pref_lb');
      if (prefLb) setEnableLeaderboard(prefLb === 'true');

      const prefBadges = await AsyncStorage.getItem('@pref_badges');
      if (prefBadges) setEnableBadges(prefBadges === 'true');
    } catch (e) { console.error(e); }
  };

  const unlockedAchievements = useMemo(() => {
    const list = [];
    if (score >= 50) list.push('First Steps');
    if (score >= 200) list.push('Deep Focus');
    if (score >= 1000) list.push('Zen Master');
    return list.length > 0 ? list : ['Complete tasks to unlock!'];
  }, [score]);

  const upcomingBadge = useMemo(() => {
    if (score < 50) return { title: 'First Steps', req: 50 };
    if (score < 200) return { title: 'Deep Focus', req: 200 };
    if (score < 1000) return { title: 'Zen Master', req: 1000 };
    return { title: 'Ultimate Guru', req: 5000 };
  }, [score]);

  const leaderboard = useMemo(() => {
    const list = [
      ...friends,
      { id: 'me', name: `You (${userName})`, score: score },
    ];
    return list.sort((a, b) => b.score - a.score);
  }, [score, friends, userName]);

  const saveName = async () => {
    if (tempName.trim().length > 0) {
      setUserName(tempName.trim());
      await AsyncStorage.setItem('@username', tempName.trim());
    }
    setShowEditModal(false);
  };

  const addFriend = async () => {
    if (friendCode.trim().length > 0) {
      const newFriend = { id: Date.now().toString(), name: friendCode.trim(), score: Math.floor(Math.random() * 500) };
      const updated = [...friends, newFriend];
      setFriends(updated);
      await AsyncStorage.setItem('@friends_list', JSON.stringify(updated));
      setFriendCode("");
    }
  };

  const togglePref = async (key: string, val: boolean, setter: any) => {
    setter(val);
    await AsyncStorage.setItem(key, String(val));
  };

  const onInvite = async () => {
    try {
      await Share.share({
        message: `Join me on ZenTask! Use my invite link to compete on the leaderboard and beat my Focus Score of ${score}! https://zentask.app/invite/${userName.replace(/\s+/g, '').toLowerCase()}`,
      });
    } catch (error) { console.error(error); }
  };

  return (
    <View style={[styles.mainContainer, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* Header with Top Right Icons */}
        <View style={styles.headerRow}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Profile</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {enableLeaderboard && (
              <TouchableOpacity style={[styles.iconBtn, { backgroundColor: colors.card, shadowColor: colors.text, marginRight: 12 }]} onPress={() => setShowLeaderboard(true)}>
                <Trophy color={colors.statusActive} size={20} />
              </TouchableOpacity>
            )}
            <TouchableOpacity style={[styles.iconBtn, { backgroundColor: colors.card, shadowColor: colors.text }]} onPress={toggleTheme}>
              {isDark ? <Sun color={colors.text} size={20} /> : <Moon color={colors.text} size={20} />}
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.profileHeader, { backgroundColor: colors.card, shadowColor: colors.text }]}>
          <View style={[styles.avatarContainer, { backgroundColor: colors.pill }]}>
            <Text style={[styles.avatarText, { color: colors.statusActive }]}>{userName.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: colors.text }]}>{userName}</Text>
            <Text style={[styles.profileLevel, { color: colors.textSecondary }]}>Total Score: {score} Pts</Text>
          </View>
          <TouchableOpacity style={[styles.editBtn, { backgroundColor: colors.background }]} onPress={() => { setTempName(userName); setShowEditModal(true); }}>
            <Edit3 color={colors.statusActive} size={24} />
          </TouchableOpacity>
        </View>

        {/* Preferences */}
        <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.text }]}>
          <View style={styles.prefRow}>
            <Text style={[styles.prefText, { color: colors.text }]}>Enable Leaderboard</Text>
            <Switch value={enableLeaderboard} onValueChange={(val) => togglePref('@pref_lb', val, setEnableLeaderboard)} trackColor={{ true: colors.statusActive, false: colors.border }} />
          </View>
          <View style={[styles.prefRow, { borderBottomWidth: 0 }]}>
            <Text style={[styles.prefText, { color: colors.text }]}>Enable Badges & Achievements</Text>
            <Switch value={enableBadges} onValueChange={(val) => togglePref('@pref_badges', val, setEnableBadges)} trackColor={{ true: colors.statusActive, false: colors.border }} />
          </View>
        </View>

        {/* Collapsible Achievements */}
        {enableBadges && (
          <View>
            <TouchableOpacity style={styles.collapsibleHeader} onPress={() => setShowAchievements(!showAchievements)} activeOpacity={0.7}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Achievements</Text>
              {showAchievements ? <ChevronUp color={colors.text} size={24} /> : <ChevronDown color={colors.text} size={24} />}
            </TouchableOpacity>
            {showAchievements && (
              <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.text }]}>
                {unlockedAchievements.map((ach, i) => (
                  <View key={i} style={[styles.achievementRow, { borderBottomColor: colors.border }]}>
                    <View style={[styles.achIcon, { backgroundColor: colors.pill }]}>
                      <Award color={score >= 50 ? colors.statusActive : colors.textSecondary} size={20} />
                    </View>
                    <Text style={[styles.achText, { color: colors.text }]}>{ach}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        {/* Collapsible Upcoming Badge */}
        {enableBadges && (
          <View>
            <TouchableOpacity style={styles.collapsibleHeader} onPress={() => setShowBadge(!showBadge)} activeOpacity={0.7}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Upcoming Badge</Text>
              {showBadge ? <ChevronUp color={colors.text} size={24} /> : <ChevronDown color={colors.text} size={24} />}
            </TouchableOpacity>
            {showBadge && (
              <View style={[styles.badgeCard, { backgroundColor: colors.card, shadowColor: colors.text }]}>
                <View style={[styles.badgeIconWrapper, { backgroundColor: colors.pill }]}>
                  <Award color={colors.statusActive} size={24} />
                </View>
                <View style={styles.badgeTextWrapper}>
                  <Text style={[styles.badgeDesc, { color: colors.text }]}>{upcomingBadge.title} Badge</Text>
                  <Text style={[styles.badgeTitle, { color: colors.statusActive }]}>{score} / {upcomingBadge.req} Points</Text>
                </View>
              </View>
            )}
          </View>
        )}

        {/* Collapsible About Section */}
        <View>
          <TouchableOpacity style={styles.collapsibleHeader} onPress={() => setShowAbout(!showAbout)} activeOpacity={0.7}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>About ZenTask</Text>
            {showAbout ? <ChevronUp color={colors.text} size={24} /> : <ChevronDown color={colors.text} size={24} />}
          </TouchableOpacity>
          {showAbout && (
            <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.text }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                <Info color={colors.statusActive} size={24} />
                <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text, marginLeft: 10 }}>ZenTask v1.0</Text>
              </View>
              <Text style={{ fontSize: 15, color: colors.textSecondary, lineHeight: 22, fontWeight: '500' }}>
                ZenTask is your personal productivity and focus companion. Build habits, prevent doomscrolling, and climb the global leaderboard to become the ultimate Zen Master. Stay focused!
              </Text>
            </View>
          )}
        </View>

        <View style={{height: 120}} />
      </ScrollView>

      {/* Invite Button at Bottom Left */}
      <TouchableOpacity style={[styles.fabLeft, { backgroundColor: colors.text }]} onPress={onInvite} activeOpacity={0.8}>
        <Share2 color={colors.background} size={24} />
      </TouchableOpacity>

      {/* Leaderboard Modal */}
      <Modal visible={showLeaderboard} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.background, borderColor: colors.border }]}>
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Trophy color={colors.statusActive} size={24} />
                <Text style={[styles.modalTitle, { color: colors.text, marginLeft: 10 }]}>Leaderboard</Text>
              </View>
              <TouchableOpacity onPress={() => setShowLeaderboard(false)}>
                <X color={colors.textSecondary} size={24} />
              </TouchableOpacity>
            </View>
            
            <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.text, marginTop: 10 }]}>
              {leaderboard.map((user, idx) => (
                <View key={user.id} style={[styles.lbRow, { borderBottomColor: colors.border }, user.name.includes('You') && { backgroundColor: colors.pill, borderBottomWidth: 0, borderRadius: 12, paddingHorizontal: 12, marginHorizontal: -12 }]}>
                  <Text style={styles.lbRank}>#{idx + 1}</Text>
                  <Text style={[styles.lbName, { color: colors.textSecondary }, user.name.includes('You') && { color: colors.text, fontWeight: '800' }]}>{user.name}</Text>
                  <Text style={[styles.lbScore, { color: colors.text }]}>{user.score} pts</Text>
                </View>
              ))}
            </View>

            {/* Add Friend Simulated via Code */}
            <View style={{ marginTop: 20 }}>
              <Text style={[styles.sectionTitle, { color: colors.text, fontSize: 18, marginBottom: 10 }]}>Add Friend Manually</Text>
              <View style={{ flexDirection: 'row' }}>
                <TextInput 
                  style={[styles.input, { flex: 1, backgroundColor: colors.pill, color: colors.text, borderColor: colors.border }]}
                  placeholder="Enter friend's name"
                  placeholderTextColor={colors.textSecondary}
                  value={friendCode}
                  onChangeText={setFriendCode}
                />
                <TouchableOpacity style={[styles.addBtn, { backgroundColor: colors.statusActive }]} onPress={addFriend}>
                  <Text style={{ color: colors.background, fontWeight: '800' }}>Add</Text>
                </TouchableOpacity>
              </View>
              <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 8 }}>
                Simulates someone joining via your invite link. Only invited friends appear here.
              </Text>
            </View>
          </View>
        </View>
      </Modal>

      {/* Edit Name Modal */}
      <Modal visible={showEditModal} transparent animationType="fade">
        <View style={[styles.modalOverlay, { justifyContent: 'center', padding: 24 }]}>
          <View style={[styles.modalContent, { backgroundColor: colors.background, borderColor: colors.border, borderRadius: 32 }]}>
            <Text style={[styles.modalTitle, { color: colors.text, marginBottom: 20 }]}>Edit Profile</Text>
            <TextInput 
              style={[styles.input, { backgroundColor: colors.pill, color: colors.text, borderColor: colors.border, marginBottom: 20 }]}
              value={tempName}
              onChangeText={setTempName}
              autoFocus
            />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: colors.pill }]} onPress={() => setShowEditModal(false)}>
                <Text style={{ color: colors.text, fontWeight: '700' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: colors.statusActive }]} onPress={saveName}>
                <Text style={{ color: colors.background, fontWeight: '800' }}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1 },
  container: { padding: 24, paddingTop: 60, width: '100%', maxWidth: 600, alignSelf: 'center' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  headerTitle: { fontSize: 36, fontWeight: '800', letterSpacing: -1 },
  iconBtn: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', elevation: 2, shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.1, shadowRadius: 4 },
  
  profileHeader: { flexDirection: 'row', alignItems: 'center', padding: 20, borderRadius: 24, marginBottom: 30, elevation: 4, shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.05, shadowRadius: 10 },
  avatarContainer: { width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 24, fontWeight: '800' },
  profileInfo: { flex: 1, marginLeft: 16 },
  profileName: { fontSize: 24, fontWeight: '800' },
  profileLevel: { fontSize: 16, fontWeight: '700', marginTop: 4 },
  editBtn: { padding: 10, borderRadius: 20 },
  
  collapsibleHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, marginBottom: 16 },
  sectionTitle: { fontSize: 24, fontWeight: '800' },
  card: { borderRadius: 24, padding: 20, elevation: 4, shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.05, shadowRadius: 10, marginBottom: 16 },
  
  achievementRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  achIcon: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  achText: { flex: 1, fontSize: 16, fontWeight: '700' },

  badgeCard: { flexDirection: 'row', alignItems: 'center', borderRadius: 24, padding: 20, marginBottom: 16, elevation: 4, shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.05, shadowRadius: 10 },
  badgeIconWrapper: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center' },
  badgeTextWrapper: { marginLeft: 16, flex: 1, justifyContent: 'center', alignItems: 'flex-start' },
  badgeDesc: { fontSize: 14, fontWeight: '800', marginBottom: 2 },
  badgeTitle: { fontSize: 12, fontWeight: '700' },

  fabLeft: { position: 'absolute', bottom: 75, left: 24, width: 64, height: 64, borderRadius: 32, justifyContent: 'center', alignItems: 'center', elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, paddingBottom: 60, borderWidth: 1, borderBottomWidth: 0 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  modalTitle: { fontSize: 24, fontWeight: '800' },

  lbRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  lbRank: { fontSize: 16, fontWeight: '800', color: '#888', width: 40 },
  lbName: { flex: 1, fontSize: 16, fontWeight: '600' },
  lbScore: { fontSize: 16, fontWeight: '800' },

  prefRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderColor: 'rgba(150,150,150,0.2)' },
  prefText: { fontSize: 16, fontWeight: '600' },

  input: { height: 50, borderRadius: 16, paddingHorizontal: 16, fontSize: 16, borderWidth: 1 },
  addBtn: { justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20, borderRadius: 16, marginLeft: 10 },
  modalBtn: { flex: 1, height: 50, justifyContent: 'center', alignItems: 'center', borderRadius: 16, marginHorizontal: 5 }
});
