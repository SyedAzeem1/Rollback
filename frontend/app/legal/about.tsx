import React from 'react';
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

export default function AboutRollBack() {
  const router = useRouter();

  const features = [
    {
      icon: 'shield-checkmark',
      title: 'Lose Nothing',
      description: '100% of losses convert to RollBack Credits',
    },
    {
      icon: 'sparkles',
      title: 'Daily Recovery',
      description: 'Unlock your vault through spins and missions',
    },
    {
      icon: 'people',
      title: 'Refer & Earn',
      description: 'Unlock 20% of your vault for each friend',
    },
    {
      icon: 'game-controller',
      title: 'Exciting Games',
      description: 'Multiple skill and chance-based games',
    },
    {
      icon: 'lock-closed',
      title: 'Secure & Safe',
      description: 'Bank-grade security for your money',
    },
    {
      icon: 'flash',
      title: 'Instant Payouts',
      description: 'Fast withdrawals to your bank account',
    },
  ];

  const socialLinks = [
    { icon: 'logo-twitter', url: 'https://twitter.com/rollback' },
    { icon: 'logo-instagram', url: 'https://instagram.com/rollback' },
    { icon: 'logo-facebook', url: 'https://facebook.com/rollback' },
    { icon: 'logo-youtube', url: 'https://youtube.com/@rollback' },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>About RollBack</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        {/* Hero Section */}
        <View style={styles.hero}>
          <Text style={styles.logo}>RollBack</Text>
          <Text style={styles.tagline}>Play. Lose Nothing.</Text>
          <Text style={styles.version}>Version 1.0.0 (MVP)</Text>
        </View>

        {/* Mission Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Our Mission</Text>
          <Text style={styles.paragraph}>
            At RollBack, we believe gaming should be fun, fair, and rewarding. We've revolutionized the gaming industry by ensuring that even when you lose, you truly lose nothing.
          </Text>
          <Text style={styles.paragraph}>
            Every loss converts 100% into RollBack Credits (RBC) that you can recover through daily spins, missions, and referrals. It's gaming without the guilt!
          </Text>
        </View>

        {/* How It Works */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>How It Works</Text>
          <View style={styles.stepCard}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Play Games</Text>
              <Text style={styles.stepText}>
                Choose from exciting games like Double or Down and Skill Battle. Stake ₹10 to ₹5,000.
              </Text>
            </View>
          </View>

          <View style={styles.stepCard}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>2</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Win or Convert</Text>
              <Text style={styles.stepText}>
                Win and get instant cash payouts. Lose? Don't worry - 100% converts to RBC in your vault.
              </Text>
            </View>
          </View>

          <View style={styles.stepCard}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>3</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Recover & Redeem</Text>
              <Text style={styles.stepText}>
                Unlock your vault through daily spins, missions, and referrals. Use RBC for gameplay.
              </Text>
            </View>
          </View>
        </View>

        {/* Features Grid */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Why Choose RollBack?</Text>
          <View style={styles.featuresGrid}>
            {features.map((feature, index) => (
              <View key={index} style={styles.featureCard}>
                <View style={styles.featureIcon}>
                  <Ionicons name={feature.icon as any} size={28} color={COLORS.primary} />
                </View>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDescription}>{feature.description}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Company Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Company Information</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Ionicons name="business" size={20} color={COLORS.gray} />
              <Text style={styles.infoText}>RollBack Gaming Pvt. Ltd.</Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="location" size={20} color={COLORS.gray} />
              <Text style={styles.infoText}>Bangalore, Karnataka, India</Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="mail" size={20} color={COLORS.gray} />
              <Text style={styles.infoText}>contact@rollback.game</Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="globe" size={20} color={COLORS.gray} />
              <Text style={styles.infoText}>www.rollback.game</Text>
            </View>
          </View>
        </View>

        {/* Social Links */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Follow Us</Text>
          <View style={styles.socialContainer}>
            {socialLinks.map((social, index) => (
              <TouchableOpacity
                key={index}
                style={styles.socialButton}
                onPress={() => Linking.openURL(social.url)}
              >
                <Ionicons name={social.icon as any} size={24} color={COLORS.white} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Legal Links */}
        <View style={styles.legalSection}>
          <TouchableOpacity
            style={styles.legalLink}
            onPress={() => router.push('/legal/terms')}
          >
            <Text style={styles.legalLinkText}>Terms & Conditions</Text>
          </TouchableOpacity>
          <Text style={styles.legalDivider}>•</Text>
          <TouchableOpacity
            style={styles.legalLink}
            onPress={() => router.push('/legal/privacy')}
          >
            <Text style={styles.legalLinkText}>Privacy Policy</Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Made with ❤️ for gamers who deserve better
          </Text>
          <Text style={styles.copyright}>
            © 2025 RollBack Gaming Pvt. Ltd. All rights reserved.
          </Text>
        </View>

        <View style={styles.disclaimer}>
          <Ionicons name="information-circle" size={20} color={COLORS.warning} />
          <Text style={styles.disclaimerText}>
            This is a demo MVP. Play responsibly. 18+ only.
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
  },
  hero: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
    backgroundColor: COLORS.card,
  },
  logo: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.sm,
  },
  tagline: {
    fontSize: SIZES.xl,
    color: COLORS.secondary,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  version: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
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
  paragraph: {
    fontSize: SIZES.md,
    color: COLORS.gray,
    lineHeight: 24,
    marginBottom: SPACING.md,
  },
  stepCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.md,
  },
  stepNumber: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  stepNumberText: {
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.white,
    marginBottom: SPACING.xs,
  },
  stepText: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
    lineHeight: 20,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  featureCard: {
    width: '48%',
    backgroundColor: COLORS.card,
    padding: SPACING.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  featureIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.cardDark,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  featureTitle: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.white,
    marginBottom: SPACING.xs,
    textAlign: 'center',
  },
  featureDescription: {
    fontSize: SIZES.xs,
    color: COLORS.gray,
    textAlign: 'center',
    lineHeight: 18,
  },
  infoCard: {
    backgroundColor: COLORS.card,
    padding: SPACING.md,
    borderRadius: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    gap: SPACING.md,
  },
  infoText: {
    fontSize: SIZES.md,
    color: COLORS.white,
  },
  socialContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  socialButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  legalSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.lg,
    gap: SPACING.md,
  },
  legalLink: {
    padding: SPACING.xs,
  },
  legalLinkText: {
    fontSize: SIZES.sm,
    color: COLORS.secondary,
    textDecorationLine: 'underline',
  },
  legalDivider: {
    fontSize: SIZES.sm,
    color: COLORS.gray,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  footerText: {
    fontSize: SIZES.md,
    color: COLORS.gray,
    marginBottom: SPACING.sm,
  },
  copyright: {
    fontSize: SIZES.xs,
    color: COLORS.gray,
  },
  disclaimer: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardDark,
    padding: SPACING.md,
    marginHorizontal: SPACING.lg,
    borderRadius: 12,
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