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

export default function PrivacyPolicy() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Privacy Policy</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.lastUpdated}>Last Updated: January 2025</Text>

        <Text style={styles.intro}>
          RollBack ("we", "us", "our") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our mobile application.
        </Text>

        <Text style={styles.sectionTitle}>1. Information We Collect</Text>
        
        <Text style={styles.subsectionTitle}>Personal Information:</Text>
        <Text style={styles.paragraph}>
          • Phone number (for authentication){"\n"}
          • Name and date of birth (for KYC verification){"\n"}
          • Government ID details (Aadhaar/PAN for withdrawals){"\n"}
          • Email address (optional){"\n"}
          • Bank account details (for withdrawals)
        </Text>

        <Text style={styles.subsectionTitle}>Financial Information:</Text>
        <Text style={styles.paragraph}>
          • Transaction history{"\n"}
          • Deposit and withdrawal records{"\n"}
          • Game play history{"\n"}
          • RBC balance and vault statistics{"\n"}
          • Payment method details (tokenized)
        </Text>

        <Text style={styles.subsectionTitle}>Technical Information:</Text>
        <Text style={styles.paragraph}>
          • Device information (model, OS version){"\n"}
          • IP address and location data{"\n"}
          • App usage statistics{"\n"}
          • Device identifiers{"\n"}
          • Log files and crash reports
        </Text>

        <Text style={styles.sectionTitle}>2. How We Use Your Information</Text>
        <Text style={styles.paragraph}>
          We use collected information for:{"\n"}
          • Account creation and authentication{"\n"}
          • Processing deposits and withdrawals{"\n"}
          • KYC verification and compliance{"\n"}
          • Fraud detection and prevention{"\n"}
          • Customer support and communication{"\n"}
          • App improvements and analytics{"\n"}
          • Legal and regulatory compliance{"\n"}
          • Marketing and promotional activities (with consent)
        </Text>

        <Text style={styles.sectionTitle}>3. Information Sharing</Text>
        <Text style={styles.paragraph}>
          We may share your information with:{"\n"}
          • Payment processors (for transactions){"\n"}
          • KYC verification partners{"\n"}
          • Cloud service providers{"\n"}
          • Analytics and monitoring services{"\n"}
          • Legal authorities (when required by law){"\n"}
          • Service providers under confidentiality agreements
        </Text>

        <Text style={styles.highlight}>
          We do NOT sell your personal information to third parties.
        </Text>

        <Text style={styles.sectionTitle}>4. Data Security</Text>
        <Text style={styles.paragraph}>
          We implement security measures including:{"\n"}
          • End-to-end encryption for sensitive data{"\n"}
          • Secure HTTPS connections{"\n"}
          • Regular security audits{"\n"}
          • Access controls and authentication{"\n"}
          • Encrypted database storage{"\n"}
          • Regular backup and disaster recovery
        </Text>

        <Text style={styles.sectionTitle}>5. Data Retention</Text>
        <Text style={styles.paragraph}>
          We retain your information for:{"\n"}
          • Active accounts: Duration of account + 7 years (regulatory){"\n"}
          • Transaction records: 7 years (legal requirement){"\n"}
          • KYC documents: 7 years post account closure{"\n"}
          • Marketing data: Until consent is withdrawn{"\n"}
          • Analytics data: Anonymized and retained indefinitely
        </Text>

        <Text style={styles.sectionTitle}>6. Your Rights</Text>
        <Text style={styles.paragraph}>
          You have the right to:{"\n"}
          • Access your personal data{"\n"}
          • Correct inaccurate information{"\n"}
          • Request data deletion (subject to legal obligations){"\n"}
          • Object to data processing{"\n"}
          • Data portability{"\n"}
          • Withdraw consent at any time{"\n"}
          • Lodge complaints with regulatory authorities
        </Text>

        <Text style={styles.sectionTitle}>7. Cookies & Tracking</Text>
        <Text style={styles.paragraph}>
          We use cookies and similar technologies for:{"\n"}
          • Session management{"\n"}
          • User preferences{"\n"}
          • Analytics and performance monitoring{"\n"}
          • Fraud detection{"\n"}
          You can control cookie preferences in your device settings.
        </Text>

        <Text style={styles.sectionTitle}>8. Children's Privacy</Text>
        <Text style={styles.paragraph}>
          Our services are NOT intended for users under 18 years of age. We do not knowingly collect information from minors. If we discover such collection, we will delete it immediately.
        </Text>

        <Text style={styles.sectionTitle}>9. International Data Transfers</Text>
        <Text style={styles.paragraph}>
          Your data may be transferred to and processed in countries outside India. We ensure adequate safeguards are in place for such transfers.
        </Text>

        <Text style={styles.sectionTitle}>10. Changes to This Policy</Text>
        <Text style={styles.paragraph}>
          We may update this Privacy Policy periodically. We will notify you of significant changes via app notification or email. Continued use after changes constitutes acceptance.
        </Text>

        <Text style={styles.sectionTitle}>11. Contact Us</Text>
        <Text style={styles.paragraph}>
          For privacy-related queries or to exercise your rights:{"\n"}
          Email: privacy@rollback.game{"\n"}
          Phone: +91-XXXX-XXXXXX{"\n"}
          Address: [Company Address], India
        </Text>

        <Text style={styles.sectionTitle}>12. Data Protection Officer</Text>
        <Text style={styles.paragraph}>
          For data protection concerns:{"\n"}
          Email: dpo@rollback.game{"\n"}
          Phone: +91-XXXX-XXXXXX
        </Text>

        <View style={styles.disclaimer}>
          <Ionicons name="shield-checkmark" size={20} color={COLORS.secondary} />
          <Text style={styles.disclaimerText}>
            Your privacy is important to us. We are committed to protecting your personal information and complying with data protection laws.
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
  intro: {
    fontSize: SIZES.md,
    color: COLORS.white,
    lineHeight: 24,
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.white,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  subsectionTitle: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.secondary,
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
  },
  paragraph: {
    fontSize: SIZES.md,
    color: COLORS.gray,
    lineHeight: 24,
    marginBottom: SPACING.md,
  },
  highlight: {
    fontSize: SIZES.md,
    color: COLORS.secondary,
    fontWeight: '600',
    marginVertical: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.cardDark,
    borderRadius: 8,
  },
  disclaimer: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardDark,
    padding: SPACING.md,
    borderRadius: 12,
    marginTop: SPACING.xl,
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.secondary,
  },
  disclaimerText: {
    flex: 1,
    fontSize: SIZES.sm,
    color: COLORS.secondary,
    lineHeight: 20,
  },
  bottomSpacing: {
    height: SPACING.xxl,
  },
});