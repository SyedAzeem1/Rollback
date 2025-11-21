import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Share,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { COLORS, SPACING, SIZES } from '../../constants/theme';
import axios from 'axios';
import Constants from 'expo-constants';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

interface ReferralStats {
  referral_code: string;
  total_referrals: number;
  total_earned: number;
}

export default function Profile() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [referralStats, setReferralStats] = useState<ReferralStats | null>(null);

  useEffect(() => {
    loadReferralStats();
  }, []);

  const loadReferralStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/referral/stats`, {
        headers: { Authorization: `Bearer ${user?.id}` },
      });
      setReferralStats(response.data);
    } catch (error) {
      console.error('Error loading referral stats:', error);
    }
  };

  const handleShare = async () => {
    try {
      const message = `Join RollBack - Play. Lose Nothing! 🎮\n\nUse my referral code: ${user?.referral_code}\n\nGet ₹25 RBC bonus on signup!\nEvery loss converts to RollBack Credits that you can recover! 🎉`;
      
      await Share.share({
        message,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  if (!user) return null;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
      </View>

      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={40} color={COLORS.white} />
        </View>
        <Text style={styles.phone}>{user.phone}</Text>
        <View style={styles.kycBadge}>
          <Ionicons
            name={user.kyc_status === 'verified' ? 'checkmark-circle' : 'time'}
            size={16}
            color={user.kyc_status === 'verified' ? COLORS.secondary : COLORS.warning}
          />
          <Text style={styles.kycText}>
            KYC: {user.kyc_status === 'verified' ? 'Verified' : 'Pending'}
          </Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>₹{user.cash_balance.toFixed(2)}</Text>
          <Text style={styles.statLabel}>Cash Balance</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{user.rbc_balance.toFixed(2)}</Text>
          <Text style={styles.statLabel}>RBC Balance</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{user.login_streak}</Text>
          <Text style={styles.statLabel}>Day Streak</Text>
        </View>
      </View>

      {/* Referral Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="gift" size={24} color={COLORS.secondary} />
          <Text style={styles.sectionTitle}>Refer & Earn</Text>
        </View>
        
        <View style={styles.referralCard}>
          <View style={styles.referralCodeContainer}>
            <Text style={styles.referralLabel}>Your Referral Code</Text>
            <Text style={styles.referralCode}>{user.referral_code}</Text>
          </View>
          
          <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
            <Ionicons name="share-social" size={20} color={COLORS.white} />
            <Text style={styles.shareButtonText}>Share</Text>
          </TouchableOpacity>
        </View>

        {referralStats && (
          <View style={styles.referralStats}>
            <View style={styles.referralStat}>
              <Text style={styles.referralStatValue}>{referralStats.total_referrals}</Text>
              <Text style={styles.referralStatLabel}>Friends Invited</Text>
            </View>
            <View style={styles.referralStat}>
              <Text style={styles.referralStatValue}>{referralStats.total_earned.toFixed(2)} RBC</Text>
              <Text style={styles.referralStatLabel}>Earned</Text>
            </View>
          </View>
        )}

        <View style={styles.referralInfo}>
          <Ionicons name="information-circle" size={20} color={COLORS.secondary} />
          <Text style={styles.referralInfoText}>
            Invite friends & unlock 20% of your vault! They get ₹25 RBC bonus.
          </Text>
        </View>
      </View>

      {/* Menu Options */}
      <View style={styles.section}>
        <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/legal/terms')}>
          <View style={styles.menuItemLeft}>
            <Ionicons name="document-text" size={24} color={COLORS.gray} />
            <Text style={styles.menuItemText}>Terms & Conditions</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={COLORS.gray} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/legal/privacy')}>
          <View style={styles.menuItemLeft}>
            <Ionicons name="shield-checkmark" size={24} color={COLORS.gray} />
            <Text style={styles.menuItemText}>Privacy Policy</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={COLORS.gray} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/legal/help')}>
          <View style={styles.menuItemLeft}>
            <Ionicons name="help-circle" size={24} color={COLORS.gray} />
            <Text style={styles.menuItemText}>Help & Support</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={COLORS.gray} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/legal/about')}>
          <View style={styles.menuItemLeft}>
            <Ionicons name="information-circle" size={24} color={COLORS.gray} />
            <Text style={styles.menuItemText}>About RollBack</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={COLORS.gray} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.menuItem, styles.logoutItem]} onPress={handleLogout}>
          <View style={styles.menuItemLeft}>
            <Ionicons name="log-out" size={24} color={COLORS.error} />
            <Text style={[styles.menuItemText, styles.logoutText]}>Logout</Text>
          </View>
        </TouchableOpacity>
      </View>

      <Text style={styles.version}>RollBack v1.0.0 (MVP Demo)</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    padding: SPACING.lg,
    paddingTop: SPACING.xxl + 20,
  },
  title: {
    fontSize: SIZES.xxxl,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  profileCard: {
    margin: SPACING.lg,
    padding: SPACING.xl,
    backgroundColor: COLORS.card,
    borderRadius: 20,
    alignItems: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  phone: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: SPACING.sm,
  },
  kycBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardDark,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: 16,
    gap: SPACING.xs,
  },
  kycText: {
    color: COLORS.white,
    fontSize: SIZES.sm,
  },
  statsGrid: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    padding: SPACING.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  statValue: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: SPACING.xs,
  },
  statLabel: {
    fontSize: SIZES.xs,
    color: COLORS.gray,
  },
  section: {
    margin: SPACING.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  sectionTitle: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  referralCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    padding: SPACING.md,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  referralCodeContainer: {
    flex: 1,
  },
  referralLabel: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
    marginBottom: SPACING.xs,
  },
  referralCode: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.secondary,
    letterSpacing: 2,
  },
  shareButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 8,
    alignItems: 'center',
    gap: SPACING.xs,
  },
  shareButtonText: {
    color: COLORS.white,
    fontWeight: '600',
  },
  referralStats: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  referralStat: {
    flex: 1,
    backgroundColor: COLORS.card,
    padding: SPACING.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  referralStatValue: {
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: SPACING.xs,
  },
  referralStatLabel: {
    fontSize: SIZES.xs,
    color: COLORS.gray,
  },
  referralInfo: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardDark,
    padding: SPACING.md,
    borderRadius: 12,
    gap: SPACING.sm,
  },
  referralInfoText: {
    flex: 1,
    fontSize: SIZES.sm,
    color: COLORS.gray,
    lineHeight: 20,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.sm,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  menuItemText: {
    fontSize: SIZES.md,
    color: COLORS.white,
  },
  logoutItem: {
    marginTop: SPACING.md,
  },
  logoutText: {
    color: COLORS.error,
  },
  version: {
    fontSize: SIZES.xs,
    color: COLORS.gray,
    textAlign: 'center',
    marginVertical: SPACING.xl,
  },
});
