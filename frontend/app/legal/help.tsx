import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, SIZES } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';

export default function HelpAndSupport() {
  const router = useRouter();
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);

  const faqs = [
    {
      question: 'What is RollBack Credits (RBC)?',
      answer: 'RBC is our unique credit system where 100% of your losses are converted into RollBack Credits. 1 RBC = ₹1 equivalent. You can unlock these credits through daily spins, missions, and referrals.',
    },
    {
      question: 'How does the Loss Vault work?',
      answer: 'Every time you lose in a game, the loss amount is added to your Loss Vault as RBC. You can unlock portions of this vault through the Recovery Wheel (5-25% per spin), daily missions, and inviting friends.',
    },
    {
      question: 'How do I deposit money?',
      answer: 'Go to Wallet → Add Money. You can deposit using UPI, cards, or net banking. Minimum deposit is ₹10. Deposits are instant.',
    },
    {
      question: 'How long do withdrawals take?',
      answer: 'Withdrawals are processed within 1-3 business days. Minimum withdrawal is ₹100. KYC verification is required for withdrawals above ₹10,000.',
    },
    {
      question: 'What games are available?',
      answer: 'Currently we offer: \n• Double or Down (50% chance, 1.95x payout)\n• Skill Battle (1v1 competitive gameplay)\nMore games coming soon!',
    },
    {
      question: 'How does the Recovery Wheel work?',
      answer: 'You get 1 free spin daily. Each spin unlocks 5-25% of your locked vault amount, converting it to usable RBC. Complete missions and invite friends for bonus spins.',
    },
    {
      question: 'What are daily missions?',
      answer: 'Daily missions refresh every day and include tasks like playing games, winning matches, and logging in. Completing missions earns you RBC rewards.',
    },
    {
      question: 'How does the referral program work?',
      answer: 'Share your unique referral code. When friends sign up:\n• You unlock 20% of your Loss Vault\n• They get ₹25 RBC bonus\nEveryone wins!',
    },
    {
      question: 'Is my money safe?',
      answer: 'Yes! We use bank-grade encryption, secure payment gateways, and comply with all financial regulations. Your funds are stored in secure escrow accounts.',
    },
    {
      question: 'What if I lose money?',
      answer: 'Unlike traditional gaming apps, you lose nothing! 100% of losses convert to RBC which you can recover through various methods. That\'s the RollBack promise!',
    },
    {
      question: 'Can I play on multiple devices?',
      answer: 'Yes, but only one device at a time. Login with your phone number on any device. Your balance and progress sync automatically.',
    },
    {
      question: 'What is KYC and why is it needed?',
      answer: 'KYC (Know Your Customer) verification is required by law for financial transactions. Upload your Aadhaar/PAN for withdrawals above ₹10,000. It\'s quick and secure.',
    },
  ];

  const contactOptions = [
    {
      icon: 'mail',
      title: 'Email Support',
      subtitle: 'support@rollback.game',
      action: () => Linking.openURL('mailto:support@rollback.game'),
    },
    {
      icon: 'call',
      title: 'Phone Support',
      subtitle: '+91-XXXX-XXXXXX',
      action: () => Linking.openURL('tel:+91XXXXXXXXXX'),
    },
    {
      icon: 'logo-whatsapp',
      title: 'WhatsApp',
      subtitle: 'Chat with us',
      action: () => Linking.openURL('https://wa.me/91XXXXXXXXXX'),
    },
    {
      icon: 'chatbubble-ellipses',
      title: 'Live Chat',
      subtitle: 'Available 9 AM - 9 PM IST',
      action: () => {},
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help & Support</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        {/* Quick Contact */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Us</Text>
          {contactOptions.map((option, index) => (
            <TouchableOpacity
              key={index}
              style={styles.contactCard}
              onPress={option.action}
            >
              <View style={styles.contactIcon}>
                <Ionicons name={option.icon as any} size={24} color={COLORS.primary} />
              </View>
              <View style={styles.contactInfo}>
                <Text style={styles.contactTitle}>{option.title}</Text>
                <Text style={styles.contactSubtitle}>{option.subtitle}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={COLORS.gray} />
            </TouchableOpacity>
          ))}
        </View>

        {/* FAQs */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
          {faqs.map((faq, index) => (
            <TouchableOpacity
              key={index}
              style={styles.faqCard}
              onPress={() => setExpandedFAQ(expandedFAQ === index ? null : index)}
            >
              <View style={styles.faqHeader}>
                <Text style={styles.faqQuestion}>{faq.question}</Text>
                <Ionicons
                  name={expandedFAQ === index ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={COLORS.secondary}
                />
              </View>
              {expandedFAQ === index && (
                <Text style={styles.faqAnswer}>{faq.answer}</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Emergency Support */}
        <View style={styles.emergencyCard}>
          <Ionicons name="alert-circle" size={24} color={COLORS.error} />
          <View style={styles.emergencyContent}>
            <Text style={styles.emergencyTitle}>Need Urgent Help?</Text>
            <Text style={styles.emergencyText}>
              For account security issues, unauthorized transactions, or technical emergencies, contact our 24/7 emergency support.
            </Text>
            <TouchableOpacity style={styles.emergencyButton}>
              <Text style={styles.emergencyButtonText}>Contact Emergency Support</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Responsible Gaming */}
        <View style={styles.responsibleCard}>
          <Ionicons name="heart" size={24} color={COLORS.secondary} />
          <View style={styles.responsibleContent}>
            <Text style={styles.responsibleTitle}>Responsible Gaming</Text>
            <Text style={styles.responsibleText}>
              If you or someone you know needs help with gambling addiction:
            </Text>
            <TouchableOpacity style={styles.helplineButton}>
              <Text style={styles.helplineText}>National Gambling Helpline</Text>
              <Text style={styles.helplineNumber}>1800-XXX-XXXX (Toll Free)</Text>
            </TouchableOpacity>
          </View>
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
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.sm,
  },
  contactIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.cardDark,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  contactInfo: {
    flex: 1,
  },
  contactTitle: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.white,
    marginBottom: SPACING.xs,
  },
  contactSubtitle: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
  },
  faqCard: {
    backgroundColor: COLORS.card,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.sm,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faqQuestion: {
    flex: 1,
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.white,
    marginRight: SPACING.sm,
  },
  faqAnswer: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
    lineHeight: 20,
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardDark,
  },
  emergencyCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardDark,
    padding: SPACING.md,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.error,
  },
  emergencyContent: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  emergencyTitle: {
    fontSize: SIZES.md,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: SPACING.xs,
  },
  emergencyText: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  emergencyButton: {
    backgroundColor: COLORS.error,
    padding: SPACING.sm,
    borderRadius: 8,
    alignItems: 'center',
  },
  emergencyButtonText: {
    fontSize: SIZES.sm,
    fontWeight: '600',
    color: COLORS.white,
  },
  responsibleCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardDark,
    padding: SPACING.md,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.secondary,
  },
  responsibleContent: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  responsibleTitle: {
    fontSize: SIZES.md,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: SPACING.xs,
  },
  responsibleText: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  helplineButton: {
    backgroundColor: COLORS.secondary,
    padding: SPACING.sm,
    borderRadius: 8,
    alignItems: 'center',
  },
  helplineText: {
    fontSize: SIZES.sm,
    fontWeight: '600',
    color: COLORS.darkNavy,
  },
  helplineNumber: {
    fontSize: SIZES.md,
    fontWeight: 'bold',
    color: COLORS.darkNavy,
    marginTop: SPACING.xs,
  },
  bottomSpacing: {
    height: SPACING.xxl,
  },
});