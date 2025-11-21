import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { COLORS, SPACING, SIZES } from '../../constants/theme';
import axios from 'axios';
import Constants from 'expo-constants';
import { Ionicons } from '@expo/vector-icons';

const API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

const STAKE_PRESETS = [10, 50, 100, 500, 1000];

export default function Games() {
  const { user, token, refreshUser } = useAuth();
  const [selectedGame, setSelectedGame] = useState<string | null>(null);
  const [stake, setStake] = useState('10');
  const [playing, setPlaying] = useState(false);
  const [result, setResult] = useState<any>(null);

  const playGame = async (gameType: string) => {
    const stakeAmount = parseFloat(stake);
    
    if (isNaN(stakeAmount) || stakeAmount < 10 || stakeAmount > 5000) {
      Alert.alert('Error', 'Stake must be between ₹10 and ₹5,000');
      return;
    }

    if (stakeAmount > (user?.cash_balance || 0)) {
      Alert.alert('Insufficient Balance', 'Please add money to your wallet');
      return;
    }

    setPlaying(true);
    setResult(null);

    try {
      // Simulate game play delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      const response = await axios.post(
        `${API_URL}/api/game/play`,
        { game_type: gameType, stake: stakeAmount },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setResult(response.data);
      await refreshUser();
      setSelectedGame(null);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to play game');
    } finally {
      setPlaying(false);
    }
  };

  const GameModal = ({ gameType, title, description }: any) => (
    <Modal
      visible={selectedGame === gameType}
      transparent
      animationType="slide"
      onRequestClose={() => setSelectedGame(null)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{title}</Text>
            <TouchableOpacity onPress={() => setSelectedGame(null)}>
              <Ionicons name="close" size={28} color={COLORS.white} />
            </TouchableOpacity>
          </View>

          <Text style={styles.modalDescription}>{description}</Text>

          <View style={styles.balanceDisplay}>
            <Text style={styles.balanceLabel}>Your Balance</Text>
            <Text style={styles.balanceValue}>₹{user?.cash_balance.toFixed(2)}</Text>
          </View>

          <Text style={styles.stakeLabel}>Select Stake Amount</Text>
          <View style={styles.presetButtons}>
            {STAKE_PRESETS.map((amount) => (
              <TouchableOpacity
                key={amount}
                style={[
                  styles.presetButton,
                  stake === amount.toString() && styles.presetButtonActive,
                ]}
                onPress={() => setStake(amount.toString())}
              >
                <Text
                  style={[
                    styles.presetButtonText,
                    stake === amount.toString() && styles.presetButtonTextActive,
                  ]}
                >
                  ₹{amount}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TextInput
            style={styles.stakeInput}
            value={stake}
            onChangeText={setStake}
            keyboardType="number-pad"
            placeholder="Custom amount"
            placeholderTextColor={COLORS.gray}
          />

          <TouchableOpacity
            style={[styles.playButton, playing && styles.playButtonDisabled]}
            onPress={() => playGame(gameType)}
            disabled={playing}
          >
            {playing ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={styles.playButtonText}>Play Now</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const ResultModal = () => (
    <Modal visible={result !== null} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.resultCard}>
          <View style={[styles.resultIcon, result?.result === 'win' ? styles.winIcon : styles.lossIcon]}>
            <Ionicons
              name={result?.result === 'win' ? 'trophy' : 'shield'}
              size={48}
              color={COLORS.white}
            />
          </View>

          <Text style={styles.resultTitle}>
            {result?.result === 'win' ? 'You Won! 🎉' : 'Converted to RBC! 💪'}
          </Text>

          {result?.result === 'win' ? (
            <Text style={styles.resultAmount}>+₹{result?.payout.toFixed(2)}</Text>
          ) : (
            <Text style={styles.resultAmount}>+{result?.rbc_earned.toFixed(2)} RBC</Text>
          )}

          <Text style={styles.resultMessage}>{result?.message}</Text>

          <View style={styles.newBalances}>
            <View style={styles.newBalance}>
              <Text style={styles.newBalanceLabel}>Cash</Text>
              <Text style={styles.newBalanceValue}>₹{result?.new_cash_balance.toFixed(2)}</Text>
            </View>
            <View style={styles.newBalance}>
              <Text style={styles.newBalanceLabel}>RBC</Text>
              <Text style={styles.newBalanceValue}>{result?.new_rbc_balance.toFixed(2)}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.closeResultButton}
            onPress={() => setResult(null)}
          >
            <Text style={styles.closeResultText}>Continue</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Games</Text>
        <Text style={styles.subtitle}>Play. Win. Lose Nothing.</Text>
      </View>

      <View style={styles.gamesGrid}>
        {/* Double or Down */}
        <TouchableOpacity
          style={[styles.gameCard, styles.gameCard1]}
          onPress={() => setSelectedGame('double_or_down')}
        >
          <View style={styles.gameIcon}>
            <Ionicons name="trending-up" size={40} color={COLORS.white} />
          </View>
          <Text style={styles.gameTitle}>Double or Down</Text>
          <Text style={styles.gameDescription}>
            50% chance to win 1.95x your stake
          </Text>
          <View style={styles.gameBadge}>
            <Text style={styles.gameBadgeText}>Win: 1.95x</Text>
          </View>
        </TouchableOpacity>

        {/* Skill Battle */}
        <TouchableOpacity
          style={[styles.gameCard, styles.gameCard2]}
          onPress={() => setSelectedGame('skill_battle')}
        >
          <View style={styles.gameIcon}>
            <Ionicons name="flash" size={40} color={COLORS.white} />
          </View>
          <Text style={styles.gameTitle}>Skill Battle</Text>
          <Text style={styles.gameDescription}>
            Test your speed and win against opponent
          </Text>
          <View style={styles.gameBadge}>
            <Text style={styles.gameBadgeText}>1v1 Battle</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Info Section */}
      <View style={styles.infoCard}>
        <Ionicons name="information-circle" size={24} color={COLORS.secondary} />
        <View style={styles.infoContent}>
          <Text style={styles.infoTitle}>Play. Lose Nothing.</Text>
          <Text style={styles.infoText}>
            Every loss converts 100% to RollBack Credits (RBC). Unlock your vault through
            daily spins, missions, and referrals!
          </Text>
        </View>
      </View>

      <GameModal
        gameType="double_or_down"
        title="Double or Down"
        description="A simple 50/50 game. Win and get 1.95x your stake. Lose and we convert 100% to RBC!"
      />

      <GameModal
        gameType="skill_battle"
        title="Skill Battle"
        description="Battle against another player in a quick skill challenge. Winner takes the pot, loser gets RBC!"
      />

      <ResultModal />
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
  subtitle: {
    fontSize: SIZES.md,
    color: COLORS.gray,
    marginTop: SPACING.xs,
  },
  gamesGrid: {
    padding: SPACING.lg,
    gap: SPACING.lg,
  },
  gameCard: {
    padding: SPACING.lg,
    borderRadius: 20,
    minHeight: 180,
  },
  gameCard1: {
    backgroundColor: COLORS.primary,
  },
  gameCard2: {
    backgroundColor: COLORS.secondary,
  },
  gameIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  gameTitle: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: SPACING.xs,
  },
  gameDescription: {
    fontSize: SIZES.md,
    color: COLORS.white,
    opacity: 0.9,
    marginBottom: SPACING.md,
  },
  gameBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: 16,
  },
  gameBadgeText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: SIZES.sm,
  },
  infoCard: {
    flexDirection: 'row',
    margin: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    gap: SPACING.md,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: SIZES.md,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: SPACING.xs,
  },
  infoText: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
    lineHeight: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: SPACING.lg,
    minHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  modalTitle: {
    fontSize: SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  modalDescription: {
    fontSize: SIZES.md,
    color: COLORS.gray,
    marginBottom: SPACING.lg,
  },
  balanceDisplay: {
    backgroundColor: COLORS.cardDark,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.lg,
  },
  balanceLabel: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
  },
  balanceValue: {
    fontSize: SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.white,
    marginTop: SPACING.xs,
  },
  stakeLabel: {
    fontSize: SIZES.md,
    color: COLORS.white,
    marginBottom: SPACING.sm,
    fontWeight: '600',
  },
  presetButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  presetButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 8,
    backgroundColor: COLORS.cardDark,
    borderWidth: 1,
    borderColor: COLORS.gray,
  },
  presetButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  presetButtonText: {
    color: COLORS.gray,
    fontWeight: '600',
  },
  presetButtonTextActive: {
    color: COLORS.white,
  },
  stakeInput: {
    backgroundColor: COLORS.cardDark,
    borderRadius: 12,
    padding: SPACING.md,
    fontSize: SIZES.lg,
    color: COLORS.white,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  playButton: {
    backgroundColor: COLORS.primary,
    padding: SPACING.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  playButtonDisabled: {
    opacity: 0.6,
  },
  playButtonText: {
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  resultCard: {
    backgroundColor: COLORS.card,
    margin: SPACING.xl,
    padding: SPACING.xl,
    borderRadius: 24,
    alignItems: 'center',
  },
  resultIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  winIcon: {
    backgroundColor: COLORS.secondary,
  },
  lossIcon: {
    backgroundColor: COLORS.primary,
  },
  resultTitle: {
    fontSize: SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: SPACING.sm,
  },
  resultAmount: {
    fontSize: SIZES.xxxl,
    fontWeight: 'bold',
    color: COLORS.secondary,
    marginBottom: SPACING.md,
  },
  resultMessage: {
    fontSize: SIZES.md,
    color: COLORS.gray,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  newBalances: {
    flexDirection: 'row',
    gap: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  newBalance: {
    alignItems: 'center',
  },
  newBalanceLabel: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
  },
  newBalanceValue: {
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  closeResultButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: 12,
  },
  closeResultText: {
    fontSize: SIZES.md,
    fontWeight: 'bold',
    color: COLORS.white,
  },
});
