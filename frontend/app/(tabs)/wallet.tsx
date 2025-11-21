import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  RefreshControl,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { COLORS, SPACING, SIZES } from '../../constants/theme';
import axios from 'axios';
import Constants from 'expo-constants';
import { Ionicons } from '@expo/vector-icons';

const API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

interface Transaction {
  id: string;
  type: string;
  amount: number;
  description: string;
  timestamp: string;
  balance_after: number;
}

export default function Wallet() {
  const { user, token, refreshUser } = useAuth();
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [amount, setAmount] = useState('');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/user/transactions`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTransactions(response.data);
    } catch (error) {
      console.error('Error loading transactions:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshUser();
    await loadTransactions();
    setRefreshing(false);
  };

  const handleDeposit = async () => {
    const depositAmount = parseFloat(amount);
    if (isNaN(depositAmount) || depositAmount < 10) {
      Alert.alert('Error', 'Minimum deposit is ₹10');
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        `${API_URL}/api/wallet/deposit`,
        { amount: depositAmount },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      Alert.alert('Success', `₹${depositAmount} added to your wallet (mock)`);
      await refreshUser();
      await loadTransactions();
      setShowDepositModal(false);
      setAmount('');
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to deposit');
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async () => {
    const withdrawAmount = parseFloat(amount);
    if (isNaN(withdrawAmount) || withdrawAmount < 100) {
      Alert.alert('Error', 'Minimum withdrawal is ₹100');
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        `${API_URL}/api/wallet/withdraw`,
        { amount: withdrawAmount },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      Alert.alert('Success', `Withdrawal request of ₹${withdrawAmount} placed (mock)`);
      await refreshUser();
      await loadTransactions();
      setShowWithdrawModal(false);
      setAmount('');
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to withdraw');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'deposit':
        return 'add-circle';
      case 'withdrawal':
        return 'remove-circle';
      case 'game_win':
        return 'trophy';
      case 'game_loss':
        return 'shield';
      case 'wheel_spin':
        return 'sparkles';
      default:
        return 'swap-horizontal';
    }
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Wallet</Text>
      </View>

      {/* Balance Cards */}
      <View style={styles.balanceSection}>
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Cash Balance</Text>
          <Text style={styles.balanceAmount}>₹{user?.cash_balance.toFixed(2)}</Text>
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.depositButton}
              onPress={() => setShowDepositModal(true)}
            >
              <Ionicons name="add" size={20} color={COLORS.white} />
              <Text style={styles.buttonText}>Add Money</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.withdrawButton}
              onPress={() => setShowWithdrawModal(true)}
            >
              <Ionicons name="arrow-up" size={20} color={COLORS.white} />
              <Text style={styles.buttonText}>Withdraw</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.balanceCard, styles.rbcCard]}>
          <Text style={styles.balanceLabel}>RollBack Credits</Text>
          <Text style={styles.balanceAmount}>{user?.rbc_balance.toFixed(2)} RBC</Text>
          <Text style={styles.rbcNote}>Unlock through spins, missions & referrals</Text>
        </View>
      </View>

      {/* Transactions */}
      <View style={styles.transactionsSection}>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        {transactions.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={48} color={COLORS.gray} />
            <Text style={styles.emptyText}>No transactions yet</Text>
          </View>
        ) : (
          transactions.map((txn) => (
            <View key={txn.id} style={styles.transactionCard}>
              <View style={styles.transactionIcon}>
                <Ionicons
                  name={getTransactionIcon(txn.type) as any}
                  size={24}
                  color={txn.amount >= 0 ? COLORS.secondary : COLORS.error}
                />
              </View>
              <View style={styles.transactionDetails}>
                <Text style={styles.transactionDescription}>{txn.description}</Text>
                <Text style={styles.transactionDate}>{formatDate(txn.timestamp)}</Text>
              </View>
              <View style={styles.transactionAmount}>
                <Text
                  style={[
                    styles.transactionAmountText,
                    txn.amount >= 0 ? styles.positiveAmount : styles.negativeAmount,
                  ]}
                >
                  {txn.amount >= 0 ? '+' : ''}₹{Math.abs(txn.amount).toFixed(2)}
                </Text>
                <Text style={styles.balanceAfter}>₹{txn.balance_after.toFixed(2)}</Text>
              </View>
            </View>
          ))
        )}
      </View>

      {/* Deposit Modal */}
      <Modal visible={showDepositModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Money</Text>
              <TouchableOpacity onPress={() => setShowDepositModal(false)}>
                <Ionicons name="close" size={28} color={COLORS.white} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalNote}>(Demo Mode - No real payment)</Text>

            <TextInput
              style={styles.amountInput}
              value={amount}
              onChangeText={setAmount}
              keyboardType="number-pad"
              placeholder="Enter amount"
              placeholderTextColor={COLORS.gray}
            />

            <View style={styles.presetAmounts}>
              {[100, 500, 1000, 5000].map((preset) => (
                <TouchableOpacity
                  key={preset}
                  style={styles.presetButton}
                  onPress={() => setAmount(preset.toString())}
                >
                  <Text style={styles.presetText}>₹{preset}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={styles.confirmButton}
              onPress={handleDeposit}
              disabled={loading}
            >
              <Text style={styles.confirmButtonText}>
                {loading ? 'Processing...' : 'Add Money'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Withdraw Modal */}
      <Modal visible={showWithdrawModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Withdraw Money</Text>
              <TouchableOpacity onPress={() => setShowWithdrawModal(false)}>
                <Ionicons name="close" size={28} color={COLORS.white} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalNote}>
              Available: ₹{user?.cash_balance.toFixed(2)}
            </Text>

            <TextInput
              style={styles.amountInput}
              value={amount}
              onChangeText={setAmount}
              keyboardType="number-pad"
              placeholder="Enter amount (Min ₹100)"
              placeholderTextColor={COLORS.gray}
            />

            <TouchableOpacity
              style={styles.confirmButton}
              onPress={handleWithdraw}
              disabled={loading}
            >
              <Text style={styles.confirmButtonText}>
                {loading ? 'Processing...' : 'Withdraw'}
              </Text>
            </TouchableOpacity>

            <Text style={styles.withdrawNote}>
              Withdrawal processed in 1-2 business days (mock)
            </Text>
          </View>
        </View>
      </Modal>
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
  balanceSection: {
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  balanceCard: {
    backgroundColor: COLORS.card,
    padding: SPACING.lg,
    borderRadius: 20,
  },
  rbcCard: {
    borderWidth: 2,
    borderColor: COLORS.secondary,
  },
  balanceLabel: {
    fontSize: SIZES.md,
    color: COLORS.gray,
    marginBottom: SPACING.xs,
  },
  balanceAmount: {
    fontSize: SIZES.xxxl,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: SPACING.md,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  depositButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    padding: SPACING.sm,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  withdrawButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: COLORS.secondary,
    padding: SPACING.sm,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  buttonText: {
    color: COLORS.white,
    fontWeight: '600',
  },
  rbcNote: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
    fontStyle: 'italic',
  },
  transactionsSection: {
    padding: SPACING.lg,
  },
  sectionTitle: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: SPACING.md,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
  },
  emptyText: {
    fontSize: SIZES.md,
    color: COLORS.gray,
    marginTop: SPACING.md,
  },
  transactionCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.sm,
    alignItems: 'center',
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.cardDark,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  transactionDetails: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: SIZES.md,
    color: COLORS.white,
    marginBottom: SPACING.xs,
  },
  transactionDate: {
    fontSize: SIZES.xs,
    color: COLORS.gray,
  },
  transactionAmount: {
    alignItems: 'flex-end',
  },
  transactionAmountText: {
    fontSize: SIZES.lg,
    fontWeight: 'bold',
  },
  positiveAmount: {
    color: COLORS.secondary,
  },
  negativeAmount: {
    color: COLORS.error,
  },
  balanceAfter: {
    fontSize: SIZES.xs,
    color: COLORS.gray,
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
  modalNote: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
    marginBottom: SPACING.lg,
    fontStyle: 'italic',
  },
  amountInput: {
    backgroundColor: COLORS.cardDark,
    borderRadius: 12,
    padding: SPACING.md,
    fontSize: SIZES.xl,
    color: COLORS.white,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  presetAmounts: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  presetButton: {
    flex: 1,
    backgroundColor: COLORS.cardDark,
    padding: SPACING.sm,
    borderRadius: 8,
    alignItems: 'center',
  },
  presetText: {
    color: COLORS.white,
    fontWeight: '600',
  },
  confirmButton: {
    backgroundColor: COLORS.primary,
    padding: SPACING.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  withdrawNote: {
    fontSize: SIZES.xs,
    color: COLORS.gray,
    textAlign: 'center',
    marginTop: SPACING.md,
  },
});
