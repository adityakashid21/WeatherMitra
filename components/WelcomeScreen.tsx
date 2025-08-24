import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../theme';
import { RootStackParamList } from '../App';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

type WelcomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Welcome'>;

export const WelcomeScreen: React.FC = () => {
  const navigation = useNavigation<WelcomeScreenNavigationProp>();
  const { theme, toggleTheme, themeType } = useTheme();

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle={themeType === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor="transparent"
        translucent
      />
      
      <LinearGradient
        colors={theme.gradients.background}
        style={styles.gradient}
      >
        {/* Header with theme toggle */}
        <View style={styles.header}>
          <TouchableOpacity
            style={[styles.themeToggle, { backgroundColor: theme.colors.surface }]}
            onPress={toggleTheme}
          >
            <Icon
              name={themeType === 'dark' ? 'light-mode' : 'dark-mode'}
              size={24}
              color={theme.colors.text}
            />
          </TouchableOpacity>
        </View>

        {/* Main content */}
        <View style={styles.content}>
          {/* App Logo */}
          <View style={[styles.logoContainer, { backgroundColor: theme.colors.surface }]}>
            <LinearGradient
              colors={theme.gradients.primary}
              style={styles.logoGradient}
            >
              <View style={styles.logoContent}>
                <Icon name="cloud" size={40} color="#FFFFFF" style={styles.cloudIcon} />
                <Icon name="wb-sunny" size={32} color="#FFD700" style={styles.sunIcon} />
                <View style={styles.logoTextContainer}>
                  <Text style={styles.logoText}>W</Text>
                </View>
              </View>
            </LinearGradient>
          </View>

          {/* App title */}
          <Text style={[styles.title, { color: theme.colors.text }]}>
            WeatherMitra
          </Text>

          {/* Subtitle */}
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Your Personal Weather Companion
          </Text>

          {/* Feature highlights */}
          <View style={styles.featuresContainer}>
            <FeatureItem
              icon="location-on"
              text="Real-time Location Weather"
              theme={theme}
            />
            <FeatureItem
              icon="schedule"
              text="7-Day Forecast"
              theme={theme}
            />
            <FeatureItem
              icon="notifications"
              text="Weather Alerts"
              theme={theme}
            />
          </View>

          {/* Get started button */}
          <TouchableOpacity 
            style={styles.buttonContainer}
            onPress={async () => {
              try { await AsyncStorage.setItem('HAS_ONBOARDED', 'true'); } catch {}
              navigation.navigate('Home');
            }}
          >
            <LinearGradient
              colors={theme.gradients.primary}
              style={styles.getStartedButton}
            >
              <Text style={styles.buttonText}>Get Started</Text>
              <Icon name="arrow-forward" size={20} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.colors.textSecondary }]}>
            Stay prepared, stay informed
          </Text>
        </View>
      </LinearGradient>
    </View>
  );
};

interface FeatureItemProps {
  icon: string;
  text: string;
  theme: any;
}

const FeatureItem: React.FC<FeatureItemProps> = ({ icon, text, theme }) => (
  <View style={styles.featureItem}>
    <View style={[styles.featureIcon, { backgroundColor: theme.colors.surface }]}>
      <Icon name={icon} size={24} color={theme.colors.primary} />
    </View>
    <Text style={[styles.featureText, { color: theme.colors.text }]}>
      {text}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  header: {
    paddingTop: StatusBar.currentHeight || 44,
    paddingHorizontal: 20,
    paddingBottom: 20,
    alignItems: 'flex-end',
  },
  themeToggle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  logoContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  logoGradient: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContent: {
    position: 'relative',
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cloudIcon: {
    position: 'absolute',
    top: 10,
    left: 10,
  },
  sunIcon: {
    position: 'absolute',
    top: 20,
    right: 8,
  },
  logoTextContainer: {
    position: 'absolute',
    bottom: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#4A90E2',
  },
  title: {
    fontSize: 36,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '400',
    marginBottom: 48,
    textAlign: 'center',
    opacity: 0.8,
  },
  featuresContainer: {
    width: '100%',
    marginBottom: 48,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 16,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  featureText: {
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
  buttonContainer: {
    width: '100%',
    marginBottom: 32,
  },
  getStartedButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 25,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginRight: 8,
  },
  footer: {
    paddingBottom: 32,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    fontStyle: 'italic',
    opacity: 0.7,
  },
});
