import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Dimensions,
  ScrollView,
  Platform,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');
const isWeb = Platform.OS === 'web';

// Government/Professional Theme Colors
const THEME = {
  primary: '#003366', // Deep Navy
  secondary: '#FF9933', // Saffron Accent
  accent: '#138808', // Green Accent
  background: '#F5F7FA', // Clean White/Grey
  text: '#212121', // High Contrast Black
  textLight: '#546E7A',
  white: '#FFFFFF',
  border: '#E0E0E0',
};

export default function LoginScreen({ navigation, onLogin }) {
  const handleUserTypeSelection = async (userType) => {
    await onLogin(userType);
    navigation.replace('Home', { userType });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={THEME.primary} />

      {/* Header / Banner Section */}
      <View style={styles.headerBanner}>
        <View style={styles.headerContent}>
          <View style={styles.logoContainer}>
            {/* Placeholder for State Emblem / Logo */}
            <View style={styles.emblemPlaceholder}>
              <Text style={styles.emblemText}>🏛️</Text>
            </View>
            <View>
              <Text style={styles.govtTitle}>AI Vision Narrator</Text>
              <Text style={styles.govtSubtitle}>Accessibility Initiative</Text>
            </View>
          </View>
        </View>
      </View>

      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.mainCard}>
            <View style={styles.introSection}>
              <Text style={styles.welcomeTitle}>Welcome</Text>
              <Text style={styles.welcomeDescription}>
                Please select your accessibility profile to continue. This setting helps us tailor the experience to your needs.
              </Text>
            </View>

            <View style={styles.selectionContainer}>
              {/* Blind / Visually Impaired Option */}
              <TouchableOpacity
                style={[styles.optionCard, styles.optionCardPrimary]}
                onPress={() => handleUserTypeSelection('blind')}
                accessibilityLabel="I am visually impaired"
                accessibilityRole="button"
                accessibilityHint="Double tap to select visually impaired mode"
              >
                <View style={styles.iconCircle}>
                  <Text style={styles.iconEmoji}>👨‍🦯</Text>
                </View>
                <View style={styles.optionTextContainer}>
                  <Text style={styles.optionTitle}>Blind</Text>
                  <Text style={styles.optionDescription}>
                    Voice-guided navigation & simplified interface
                  </Text>
                </View>
                <View style={styles.arrowContainer}>
                  <Text style={styles.arrow}>→</Text>
                </View>
              </TouchableOpacity>

              {/* Sighted User Option */}
              <TouchableOpacity
                style={[styles.optionCard, styles.optionCardSecondary]}
                onPress={() => handleUserTypeSelection('notBlind')}
                accessibilityLabel="I am not visually impaired"
                accessibilityRole="button"
              >
                <View style={[styles.iconCircle, styles.iconCircleSecondary]}>
                  <Text style={styles.iconEmoji}>👁️</Text>
                </View>
                <View style={styles.optionTextContainer}>
                  <Text style={styles.optionTitle}>Not Blind</Text>
                  <Text style={styles.optionDescription}>
                    Standard visual interface & settings
                  </Text>
                </View>
                <View style={styles.arrowContainer}>
                  <Text style={[styles.arrow, { color: THEME.textLight }]}>→</Text>
                </View>
              </TouchableOpacity>
            </View>

            <View style={styles.footerInfo}>
              <Text style={styles.secureText}>🔒 Secure & Private • One-time setup</Text>
            </View>
          </View>
        </ScrollView>

        {/* Footer Bar */}
        <View style={styles.footerBar}>
          <Text style={styles.footerBarText}>© {new Date().getFullYear()} AI Vision Narrator • Accessibility for All</Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.background,
    minHeight: isWeb ? '100vh' : '100%',
  },
  safeArea: {
    flex: 1,
  },
  headerBanner: {
    backgroundColor: THEME.primary,
    paddingVertical: 15,
    paddingHorizontal: isWeb ? 40 : 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
    zIndex: 10,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    maxWidth: 1200,
    alignSelf: 'center',
    width: '100%',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  emblemPlaceholder: {
    width: 45,
    height: 45,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  emblemText: {
    fontSize: 24,
  },
  govtTitle: {
    color: '#fff',
    fontSize: isWeb ? 22 : 18,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  govtSubtitle: {
    color: '#E0E0E0',
    fontSize: isWeb ? 14 : 12,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  headerRight: {
    paddingLeft: 20,
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(255,255,255,0.2)',
  },
  dateText: {
    color: '#E0E0E0',
    fontSize: 14,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  mainCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: isWeb ? 50 : 24,
    width: '100%',
    maxWidth: 800,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    borderTopWidth: 4,
    borderTopColor: THEME.secondary,
  },
  introSection: {
    marginBottom: 40,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
    paddingBottom: 20,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: THEME.text,
    marginBottom: 10,
  },
  welcomeDescription: {
    fontSize: 16,
    color: THEME.textLight,
    lineHeight: 24,
  },
  selectionContainer: {
    gap: 20,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#fff',
    gap: 20,
    transition: '0.2s', // Web only
    cursor: isWeb ? 'pointer' : 'auto',
  },
  optionCardPrimary: {
    borderColor: THEME.primary,
    backgroundColor: '#F0F4F8',
    borderWidth: 2,
  },
  optionCardSecondary: {
    borderColor: '#E0E0E0',
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: THEME.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconCircleSecondary: {
    backgroundColor: '#ECEFF1',
  },
  iconEmoji: {
    fontSize: 28,
  },
  optionTextContainer: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: THEME.text,
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 14,
    color: THEME.textLight,
  },
  arrowContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrow: {
    fontSize: 24,
    color: THEME.primary,
    fontWeight: 'bold',
  },
  footerInfo: {
    marginTop: 30,
    alignItems: 'center',
  },
  secureText: {
    fontSize: 13,
    color: '#888',
    fontWeight: '500',
  },
  footerBar: {
    backgroundColor: '#ECEFF1',
    padding: 15,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  footerBarText: {
    fontSize: 12,
    color: '#546E7A',
    fontWeight: '500',
  },
});


