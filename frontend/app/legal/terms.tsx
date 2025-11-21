import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, SIZES } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';

export default function TermsAndConditions() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Terms & Conditions</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.lastUpdated}>Last Updated: January 2025</Text>

        <Text style={styles.sectionTitle}>1. Acceptance of Terms</Text>
        <Text style={styles.paragraph}>
          By accessing and using RollBack ("the App"), you accept and agree to be bound by these Terms and Conditions. If you do not agree to these terms, please do not use the App.
        </Text>

        <Text style={styles.sectionTitle}>2. Eligibility</Text>
        <Text style={styles.paragraph}>
          • You must be at least 18 years of age to use this App{"\n"}
          • You must be a resident of India{"\n"}
          • You must provide accurate information during registration{"\n"}
          • You are responsible for maintaining the confidentiality of your account
        </Text>

        <Text style={styles.sectionTitle}>3. RollBack Credits (RBC) System</Text>
        <Text style={styles.paragraph}>
          • RBC is an in-app credit system (1 RBC = ₹1 equivalent){"\n"}
          • Losses in games are automatically converted to RBC at 100% rate{"\n"}
          • RBC can be unlocked through: Daily Recovery Wheel, Missions, Referrals{"\n"}
          • RBC cannot be directly withdrawn as cash{"\n"}
          • Unlocked RBC may be used for gameplay or converted as per app rules{"\n"}
          • The Company reserves the right to modify RBC conversion rates
        </Text>

        <Text style={styles.sectionTitle}>4. Games & Gameplay</Text>
        <Text style={styles.paragraph}>
          • All games require a minimum stake of ₹10 and maximum of ₹5,000{"\n"}
          • Game outcomes are determined by random algorithms{"\n"}
          • The Company does not guarantee wins or specific outcomes{"\n"}
          • You play at your own risk and responsibility{"\n"}
          • The Company reserves the right to suspend accounts showing suspicious activity
        </Text>

        <Text style={styles.sectionTitle}>5. Loss Vault & Recovery</Text>
        <Text style={styles.paragraph}>
          • Your Loss Vault tracks total losses converted to RBC{"\n"}
          • Recovery Wheel provides daily chances to unlock vault portions{"\n"}
          • Unlock percentages are random (5-25% per spin){"\n"}
          • Daily missions and referrals also unlock vault amounts{"\n"}
          • The Company may modify recovery mechanics with notice
        </Text>

        <Text style={styles.sectionTitle}>6. Payments & Withdrawals</Text>
        <Text style={styles.paragraph}>
          • Deposits are processed through secure payment gateways{"\n"}
          • Minimum withdrawal amount is ₹100{"\n"}
          • Withdrawals may take 1-3 business days to process{"\n"}
          • KYC verification is required for withdrawals above ₹10,000{"\n"}
          • The Company reserves the right to reject fraudulent transactions
        </Text>

        <Text style={styles.sectionTitle}>7. Responsible Gaming</Text>
        <Text style={styles.paragraph}>
          • Set personal limits for deposits and gameplay{"\n"}
          • Do not play under the influence of alcohol or drugs{"\n"}
          • Seek help if you feel you have a gambling problem{"\n"}
          • The Company promotes responsible gaming practices{"\n"}
          • Self-exclusion options are available upon request
        </Text>

        <Text style={styles.sectionTitle}>8. Referral Program</Text>
        <Text style={styles.paragraph}>
          • Each user receives a unique referral code{"\n"}
          • Inviters receive 20% vault unlock when referrals join{"\n"}
          • New users receive ₹25 RBC bonus on signup with referral code{"\n"}
          • Fraudulent referral activities may result in account suspension{"\n"}
          • The Company reserves the right to modify referral rewards
        </Text>

        <Text style={styles.sectionTitle}>9. Account Suspension & Termination</Text>
        <Text style={styles.paragraph}>
          The Company reserves the right to suspend or terminate accounts for:{"\n"}
          • Violation of these Terms{"\n"}
          • Fraudulent activities or cheating{"\n"}
          • Multiple accounts by the same user{"\n"}
          • Abusive behavior towards other users or staff{"\n"}
          • Any illegal activities
        </Text>

        <Text style={styles.sectionTitle}>10. Limitation of Liability</Text>
        <Text style={styles.paragraph}>
          • The App is provided "as is" without warranties{"\n"}
          • The Company is not liable for losses incurred during gameplay{"\n"}
          • The Company is not responsible for technical failures or downtime{"\n"}
          • Maximum liability is limited to your account balance{"\n"}
          • You agree to indemnify the Company against legal claims
        </Text>

        <Text style={styles.sectionTitle}>11. Intellectual Property</Text>
        <Text style={styles.paragraph}>
          All content, logos, and trademarks are property of RollBack. You may not reproduce, distribute, or modify any content without written permission.
        </Text>

        <Text style={styles.sectionTitle}>12. Modifications to Terms</Text>
        <Text style={styles.paragraph}>
          The Company reserves the right to modify these Terms at any time. Continued use of the App after modifications constitutes acceptance of the new Terms.
        </Text>

        <Text style={styles.sectionTitle}>13. Governing Law</Text>
        <Text style={styles.paragraph}>
          These Terms are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of courts in [Your City], India.
        </Text>

        <Text style={styles.sectionTitle}>14. Contact</Text>
        <Text style={styles.paragraph}>
          For questions about these Terms, contact us at:{"\n"}
          Email: legal@rollback.game{"\n"}
          Phone: +91-XXXX-XXXXXX
        </Text>

        <View style={styles.disclaimer}>
          <Ionicons name="warning" size={20} color={COLORS.warning} />
          <Text style={styles.disclaimerText}>
            IMPORTANT: This is a demo MVP. Consult qualified legal counsel before operating any real-money gaming platform.
          </Text>
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: SPACING.xxl + 20,
    paddingBottom: SPACING.md,
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.card,
  },
  backButton: {
    padding: SPACING.xs,
  },
  headerTitle: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
  },
  lastUpdated: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
    fontStyle: 'italic',
  },
  sectionTitle: {
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.white,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  paragraph: {
    fontSize: SIZES.md,
    color: COLORS.gray,
    lineHeight: 24,
    marginBottom: SPACING.md,
  },
  disclaimer: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardDark,
    padding: SPACING.md,
    borderRadius: 12,
    marginTop: SPACING.xl,
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.warning,
  },
  disclaimerText: {
    flex: 1,
    fontSize: SIZES.sm,
    color: COLORS.warning,
    lineHeight: 20,
  },
  bottomSpacing: {
    height: SPACING.xxl,
  },
});