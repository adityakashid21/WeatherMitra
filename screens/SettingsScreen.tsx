import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  Switch,
  ScrollView,
} from 'react-native';
import styled from 'styled-components/native';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../theme/ThemeContext';
import CustomIcon from '../components/CustomIcon';
import { useNavigation } from '@react-navigation/native';
// Developer API key UI removed

const Container = styled.View`
  flex: 1;
`;

const Header = styled.View`
  flex-direction: row;
  align-items: center;
  padding-top: ${StatusBar.currentHeight || 44}px;
  padding-horizontal: 20px;
  padding-bottom: 20px;
`;

const BackButton = styled.TouchableOpacity`
  width: 40px;
  height: 40px;
  border-radius: 20px;
  background-color: rgba(255, 255, 255, 0.2);
  justify-content: center;
  align-items: center;
  margin-right: 16px;
`;

const HeaderTitle = styled.Text`
  font-size: 24px;
  font-weight: bold;
  color: #ffffff;
  flex: 1;
`;

const ContentContainer = styled.ScrollView`
  flex: 1;
  padding-horizontal: 20px;
`;

const SettingCard = styled.View<{ backgroundColor: string }>`
  background-color: ${props => props.backgroundColor};
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 16px;
  elevation: 4;
  shadow-color: #000;
  shadow-offset: 0px 2px;
  shadow-opacity: 0.1;
  shadow-radius: 4px;
`;

const SettingRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
`;

const SettingInfo = styled.View`
  flex: 1;
  margin-left: 16px;
`;

const SettingTitle = styled.Text<{ color: string }>`
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.color};
  margin-bottom: 4px;
`;

const SettingDescription = styled.Text<{ color: string }>`
  font-size: 14px;
  color: ${props => props.color};
  opacity: 0.7;
`;

const TemperatureToggle = styled.View<{ backgroundColor: string }>`
  flex-direction: row;
  background-color: ${props => props.backgroundColor};
  border-radius: 25px;
  padding: 4px;
`;

const TemperatureOption = styled.TouchableOpacity<{ isActive: boolean; activeColor: string }>`
  padding-horizontal: 16px;
  padding-vertical: 8px;
  border-radius: 20px;
  background-color: ${props => props.isActive ? props.activeColor : 'transparent'};
`;

const TemperatureText = styled.Text<{ isActive: boolean; activeTextColor: string; inactiveTextColor: string }>`
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.isActive ? props.activeTextColor : props.inactiveTextColor};
`;

const SectionTitle = styled.Text<{ color: string }>`
  font-size: 18px;
  font-weight: bold;
  color: ${props => props.color};
  margin-bottom: 16px;
  margin-top: 8px;
`;

const AboutCard = styled.View<{ backgroundColor: string }>`
  background-color: ${props => props.backgroundColor};
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 16px;
  align-items: center;
`;

const AppLogo = styled.View<{ backgroundColor: string }>`
  width: 80px;
  height: 80px;
  border-radius: 40px;
  background-color: ${props => props.backgroundColor};
  justify-content: center;
  align-items: center;
  margin-bottom: 16px;
`;

const AppName = styled.Text<{ color: string }>`
  font-size: 24px;
  font-weight: bold;
  color: ${props => props.color};
  margin-bottom: 8px;
`;

const AppVersion = styled.Text<{ color: string }>`
  font-size: 16px;
  color: ${props => props.color};
  opacity: 0.7;
`;

export const SettingsScreen: React.FC = () => {
  const { theme, themeType, toggleTheme, isSystemTheme, setSystemTheme } = useTheme();
  const navigation = useNavigation();
  const [temperatureUnit, setTemperatureUnit] = useState<'celsius' | 'fahrenheit'>('celsius');

  const handleBack = () => {
    navigation.goBack();
  };

  const getWeatherBackground = () => {
    // Use themed background gradient for better dark/night consistency
    return theme.gradients.background as string[];
  };

  // Themed surfaces and controls for better contrast in dark mode
  const cardBg = `${theme.colors.surface}${themeType === 'dark' ? '66' : 'CC'}`; // 40% vs 80%
  const chipBg = `${theme.colors.surface}${themeType === 'dark' ? '4D' : 'E6'}`; // 30% vs 90%
  const headerBtnBg = themeType === 'dark' ? '#FFFFFF22' : '#00000014';


  return (
    <Container>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />
      
      <LinearGradient
        colors={getWeatherBackground()}
        style={{ flex: 1 }}
      >
        <Header>
          <BackButton onPress={handleBack} style={{ backgroundColor: headerBtnBg }}>
            <CustomIcon name="arrow-left" library="material-community" size={22} color="#FFFFFF" />
          </BackButton>
          <HeaderTitle>Settings</HeaderTitle>
        </Header>

        <ContentContainer showsVerticalScrollIndicator={false}>
          {/* Temperature Unit Setting */}
          <SettingCard backgroundColor={cardBg}>
            <SettingRow>
              <CustomIcon name="thermometer" library="material-community" size={24} color={theme.colors.primary} />
              <SettingInfo>
                <SettingTitle color={theme.colors.text}>Temperature Unit</SettingTitle>
                <SettingDescription color={theme.colors.textSecondary}>
                  Choose between Celsius and Fahrenheit
                </SettingDescription>
              </SettingInfo>
              <TemperatureToggle backgroundColor={chipBg}>
                <TemperatureOption
                  isActive={temperatureUnit === 'celsius'}
                  activeColor={theme.colors.primary}
                  onPress={() => setTemperatureUnit('celsius')}
                >
                  <TemperatureText
                    isActive={temperatureUnit === 'celsius'}
                    activeTextColor="#FFFFFF"
                    inactiveTextColor={theme.colors.textSecondary}
                  >
                    °C
                  </TemperatureText>
                </TemperatureOption>
                <TemperatureOption
                  isActive={temperatureUnit === 'fahrenheit'}
                  activeColor={theme.colors.primary}
                  onPress={() => setTemperatureUnit('fahrenheit')}
                >
                  <TemperatureText
                    isActive={temperatureUnit === 'fahrenheit'}
                    activeTextColor="#FFFFFF"
                    inactiveTextColor={theme.colors.textSecondary}
                  >
                    °F
                  </TemperatureText>
                </TemperatureOption>
              </TemperatureToggle>
            </SettingRow>
          </SettingCard>

          {/* Theme Settings */}
          <SectionTitle color={theme.colors.text}>Appearance</SectionTitle>
          
          <SettingCard backgroundColor={cardBg}>
            <SettingRow>
              <CustomIcon name="brightness-6" library="material-community" size={24} color={theme.colors.primary} />
              <SettingInfo>
                <SettingTitle color={theme.colors.text}>Dark Mode</SettingTitle>
                <SettingDescription color={theme.colors.textSecondary}>
                  Toggle between light and dark theme
                </SettingDescription>
              </SettingInfo>
              <Switch
                value={themeType === 'dark'}
                onValueChange={toggleTheme}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                thumbColor={themeType === 'dark' ? '#FFFFFF' : theme.colors.textSecondary}
              />
            </SettingRow>
          </SettingCard>

          <SettingCard backgroundColor={cardBg}>
            <SettingRow>
              <CustomIcon name="theme-light-dark" library="material-community" size={24} color={theme.colors.primary} />
              <SettingInfo>
                <SettingTitle color={theme.colors.text}>Follow System Theme</SettingTitle>
                <SettingDescription color={theme.colors.textSecondary}>
                  Automatically switch theme based on system settings
                </SettingDescription>
              </SettingInfo>
              <Switch
                value={isSystemTheme}
                onValueChange={setSystemTheme}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                thumbColor={isSystemTheme ? '#FFFFFF' : theme.colors.textSecondary}
              />
            </SettingRow>
          </SettingCard>

          {/* Notifications */}
          <SectionTitle color={theme.colors.text}>Notifications</SectionTitle>
          
          <SettingCard backgroundColor={cardBg}>
            <SettingRow>
              <CustomIcon name="bell-outline" library="material-community" size={24} color={theme.colors.primary} />
              <SettingInfo>
                <SettingTitle color={theme.colors.text}>Weather Alerts</SettingTitle>
                <SettingDescription color={theme.colors.textSecondary}>
                  Get notified about severe weather conditions
                </SettingDescription>
              </SettingInfo>
              <Switch
                value={true}
                onValueChange={() => {}}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                thumbColor="#FFFFFF"
              />
            </SettingRow>
          </SettingCard>

          {/* About Section */}
          <SectionTitle color={theme.colors.text}>About</SectionTitle>
          
          <AboutCard backgroundColor={cardBg}>
            <AppLogo backgroundColor={theme.colors.primary}>
              <CustomIcon name="weather-partly-cloudy" library="material-community" size={40} color="#FFFFFF" />
            </AppLogo>
            <AppName color={theme.colors.text}>WeatherMitra</AppName>
            <AppVersion color={theme.colors.textSecondary}>Version 1.0.0</AppVersion>
            <Text style={{ color: theme.colors.text, marginTop: 8, fontWeight: '600' }}>Developer: Aditya Kashid</Text>
            <Text style={{ color: theme.colors.textSecondary, marginTop: 4 }}>Email: adikaashid21@gmail.com</Text>
          </AboutCard>

        </ContentContainer>
      </LinearGradient>
    </Container>
  );
};
