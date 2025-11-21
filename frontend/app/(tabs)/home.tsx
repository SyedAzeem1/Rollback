import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { COLORS, SPACING, SIZES } from '../../constants/theme';
import axios from 'axios';
import Constants from 'expo-constants';
import { Ionicons } from '@expo/vector-icons';

const API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

interface Mission {
  id: string;
  mission_type: string;
  description: string;
  reward: number;
  completed: boolean;
  progress: number;
  target: number;
}

export default function Home() {
  const { user, token, refreshUser } = useAuth();
  const router = useRouter();
  const [missions, setMissions] = useState<Mission[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [vaultStats, setVaultStats] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await refreshUser();
    await loadMissions();
    await loadVaultStats();
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const loadMissions = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/missions/daily`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMissions(response.data);
    } catch (error) {
      console.error('Error loading missions:', error);
    }
  };

  const loadVaultStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/stats/vault`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setVaultStats(response.data);
    } catch (error) {
      console.error('Error loading vault stats:', error);
    }
  };

  const handleSpinWheel = async () => {
    try {
      const response = await axios.post(
        `${API_URL}/api/game/spin-wheel`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert(
        '🎉 Vault Unlocked!',
        `You unlocked ${response.data.unlock_percent.toFixed(1)}% of your vault!\n+${response.data.unlock_amount.toFixed(2)} RBC`,
        [{ text: 'Awesome!', onPress: loadData }]
      );
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to spin wheel');
    }
  };

  if (!user) return null;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello! 👋</Text>
          <Text style={styles.phone}>{user.phone}</Text>
        </View>
        <View style={styles.streakBadge}>
          <Ionicons name="flame" size={20} color={COLORS.secondary} />
          <Text style={styles.streakText}>{user.login_streak} days</Text>
        </View>
      </View>

      {/* Balance Cards */}
      <View style={styles.balanceContainer}>
        <View style={[styles.balanceCard, styles.cashCard]}>
          <Text style={styles.balanceLabel}>Cash Balance</Text>
          <Text style={styles.balanceAmount}>₹{user.cash_balance.toFixed(2)}</Text>
        </View>
        <View style={[styles.balanceCard, styles.rbcCard]}>
          <Text style={styles.balanceLabel}>RBC Balance</Text>
          <Text style={styles.balanceAmount}>{user.rbc_balance.toFixed(2)}</Text>
        </View>
      </View>

      {/* Loss Vault */}
      {vaultStats && vaultStats.vault_locked > 0 && (
        <View style={styles.vaultCard}>
          <View style={styles.vaultHeader}>
            <Text style={styles.vaultTitle}>💎 Loss Vault</Text>
            <Text style={styles.vaultPercent}>
              {vaultStats.unlock_percentage.toFixed(1)}% Unlocked
            </Text>
          </View>
          <View style={styles.vaultProgress}>
            <View
              style={[
                styles.vaultProgressFill,
                { width: `${vaultStats.unlock_percentage}%` },
              ]}
            />
          </View>
          <View style={styles.vaultStats}>
            <Text style={styles.vaultStat}>Locked: {vaultStats.vault_locked.toFixed(2)} RBC</Text>
            <Text style={styles.vaultStat}>Unlocked: {vaultStats.vault_unlocked.toFixed(2)} RBC</Text>
          </View>
          <TouchableOpacity style={styles.spinButton} onPress={handleSpinWheel}>
            <Ionicons name="sparkles" size={20} color={COLORS.white} />
            <Text style={styles.spinButtonText}>Spin Recovery Wheel</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionGrid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/(tabs)/games')}
          >
            <Ionicons name="game-controller" size={32} color={COLORS.primary} />
            <Text style={styles.actionText}>Play Games</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/(tabs)/wallet')}
          >
            <Ionicons name="add-circle" size={32} color={COLORS.secondary} />
            <Text style={styles.actionText}>Add Money</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Daily Missions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Daily Missions</Text>
        {missions.map((mission) => (
          <View key={mission.id} style={styles.missionCard}>
            <View style={styles.missionInfo}>
              <Text style={styles.missionTitle}>{mission.description}</Text>
              <Text style={styles.missionProgress}>
                {mission.progress}/{mission.target}
              </Text>
            </View>
            <View style={styles.missionReward}>
              {mission.completed ? (
                <Ionicons name="checkmark-circle" size={24} color={COLORS.secondary} />
              ) : (
                <Text style={styles.missionRewardText}>+{mission.reward} RBC</Text>
              )}
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    paddingTop: SPACING.xxl + 20,
  },
  greeting: {
    fontSize: SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  phone: {
    fontSize: SIZES.md,
    color: COLORS.gray,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 20,
  },
  streakText: {
    color: COLORS.white,
    marginLeft: SPACING.xs,
    fontWeight: '600',
  },
  balanceContainer: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
  },
  balanceCard: {
    flex: 1,
    padding: SPACING.md,
    borderRadius: 16,
  },
  cashCard: {
    backgroundColor: COLORS.primary,
  },
  rbcCard: {
    backgroundColor: COLORS.secondary,
  },
  balanceLabel: {
    fontSize: SIZES.sm,
    color: COLORS.white,
    opacity: 0.8,
  },
  balanceAmount: {
    fontSize: SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.white,
    marginTop: SPACING.xs,
  },
  vaultCard: {
    margin: SPACING.lg,
    padding: SPACING.lg,
    backgroundColor: COLORS.card,
    borderRadius: 16,
  },
  vaultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  vaultTitle: {
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  vaultPercent: {
    fontSize: SIZES.md,
    color: COLORS.secondary,
  },
  vaultProgress: {
    height: 8,
    backgroundColor: COLORS.cardDark,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: SPACING.md,
  },
  vaultProgressFill: {
    height: '100%',
    backgroundColor: COLORS.secondary,
  },
  vaultStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  vaultStat: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
  },
  spinButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    padding: SPACING.md,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  spinButtonText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: SIZES.md,
  },
  section: {
    padding: SPACING.lg,
  },
  sectionTitle: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: SPACING.md,
  },
  actionGrid: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  actionCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    padding: SPACING.lg,
    borderRadius: 16,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  actionText: {
    color: COLORS.white,
    fontSize: SIZES.md,
    fontWeight: '600',
  },
  missionCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.sm,
    alignItems: 'center',
  },
  missionInfo: {
    flex: 1,
  },
  missionTitle: {
    fontSize: SIZES.md,
    color: COLORS.white,
    marginBottom: SPACING.xs,
  },
  missionProgress: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
  },
  missionReward: {
    marginLeft: SPACING.md,
  },
  missionRewardText: {
    fontSize: SIZES.sm,
    color: COLORS.secondary,
    fontWeight: '600',
  },
});
