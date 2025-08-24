import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  Animated,
  Dimensions,
} from 'react-native';
import styled from 'styled-components/native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';
import { useTheme } from '../theme';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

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

const MetricsGrid = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: space-between;
  margin-bottom: 24px;
`;

const MetricCard = styled.View<{ backgroundColor: string }>`
  width: ${(width - 60) / 2}px;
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

const MetricHeader = styled.View`
  flex-direction: row;
  align-items: center;
  margin-bottom: 12px;
`;

const MetricTitle = styled.Text<{ color: string }>`
  font-size: 14px;
  color: ${props => props.color};
  margin-left: 8px;
  opacity: 0.8;
`;

const MetricValue = styled.Text<{ color: string }>`
  font-size: 24px;
  font-weight: bold;
  color: ${props => props.color};
  margin-bottom: 4px;
`;

const MetricUnit = styled.Text<{ color: string }>`
  font-size: 14px;
  color: ${props => props.color};
  opacity: 0.6;
`;

const SunCard = styled.View<{ backgroundColor: string }>`
  background-color: ${props => props.backgroundColor};
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 24px;
  elevation: 4;
  shadow-color: #000;
  shadow-offset: 0px 2px;
  shadow-opacity: 0.1;
  shadow-radius: 4px;
`;

const SunHeader = styled.Text<{ color: string }>`
  font-size: 18px;
  font-weight: bold;
  color: ${props => props.color};
  margin-bottom: 20px;
  text-align: center;
`;

const SunTimesContainer = styled.View`
  flex-direction: row;
  justify-content: space-around;
  align-items: center;
`;

const SunTimeItem = styled.View`
  align-items: center;
`;

const SunIcon = styled(Animated.View)`
  margin-bottom: 12px;
`;

const SunTime = styled.Text<{ color: string }>`
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.color};
  margin-bottom: 4px;
`;

const SunLabel = styled.Text<{ color: string }>`
  font-size: 14px;
  color: ${props => props.color};
  opacity: 0.7;
`;

const AirQualityCard = styled.View<{ backgroundColor: string }>`
  background-color: ${props => props.backgroundColor};
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 24px;
  elevation: 4;
  shadow-color: #000;
  shadow-offset: 0px 2px;
  shadow-opacity: 0.1;
  shadow-radius: 4px;
`;

const AQIHeader = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
`;

const AQITitle = styled.Text<{ color: string }>`
  font-size: 18px;
  font-weight: bold;
  color: ${props => props.color};
`;

const AQIValue = styled.Text<{ color: string }>`
  font-size: 24px;
  font-weight: bold;
  color: ${props => props.color};
`;

const AQIDescription = styled.Text<{ color: string }>`
  font-size: 14px;
  color: ${props => props.color};
  opacity: 0.7;
  text-align: center;
`;

const AQIBar = styled.View<{ backgroundColor: string }>`
  height: 8px;
  background-color: ${props => props.backgroundColor};
  border-radius: 4px;
  margin-vertical: 12px;
`;

const AQIProgress = styled.View<{ backgroundColor: string; width: string }>`
  height: 100%;
  background-color: ${props => props.backgroundColor};
  border-radius: 4px;
  width: ${props => props.width};
`;

// Mock detailed weather data
const mockDetailedWeather = {
  humidity: 65,
  pressure: 1013,
  visibility: 10,
  windSpeed: 12,
  windDirection: 180,
  uvIndex: 6,
  aqi: 42,
  sunrise: new Date().setHours(6, 30, 0, 0),
  sunset: new Date().setHours(18, 45, 0, 0),
};

export const DetailsScreen: React.FC = () => {
  const { theme } = useTheme();
  const navigation = useNavigation();
  const sunriseAnimation = useRef(new Animated.Value(0)).current;
  const sunsetAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animate sunrise icon
    Animated.loop(
      Animated.sequence([
        Animated.timing(sunriseAnimation, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(sunriseAnimation, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Animate sunset icon with delay
    setTimeout(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(sunsetAnimation, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(sunsetAnimation, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }, 1000);
  }, []);

  const handleBack = () => {
    navigation.goBack();
  };

  const getWeatherBackground = () => {
    const hour = new Date().getHours();
    const isNight = hour < 6 || hour > 18;
    
    return isNight 
      ? ['#1a1a2e', '#16213e'] 
      : ['#4facfe', '#00f2fe'];
  };

  const getAQIColor = (aqi: number) => {
    if (aqi <= 50) return '#4CAF50'; // Good - Green
    if (aqi <= 100) return '#FFC107'; // Moderate - Yellow
    if (aqi <= 150) return '#FF9800'; // Unhealthy for Sensitive - Orange
    if (aqi <= 200) return '#F44336'; // Unhealthy - Red
    if (aqi <= 300) return '#9C27B0'; // Very Unhealthy - Purple
    return '#8D6E63'; // Hazardous - Maroon
  };

  const getAQIDescription = (aqi: number) => {
    if (aqi <= 50) return 'Good - Air quality is satisfactory';
    if (aqi <= 100) return 'Moderate - Acceptable for most people';
    if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
    if (aqi <= 200) return 'Unhealthy - Everyone may experience effects';
    if (aqi <= 300) return 'Very Unhealthy - Health alert';
    return 'Hazardous - Emergency conditions';
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const sunriseRotate = sunriseAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const sunsetScale = sunsetAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.2],
  });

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
          <BackButton onPress={handleBack}>
            <Icon name="arrow-back" size={24} color="#FFFFFF" />
          </BackButton>
          <HeaderTitle>Weather Details</HeaderTitle>
        </Header>

        <ContentContainer showsVerticalScrollIndicator={false}>
          {/* Weather Metrics Grid */}
          <MetricsGrid>
            <MetricCard backgroundColor={theme.colors.surface}>
              <MetricHeader>
                <MaterialCommunityIcons name="water-percent" size={20} color={theme.colors.primary} />
                <MetricTitle color={theme.colors.textSecondary}>Humidity</MetricTitle>
              </MetricHeader>
              <MetricValue color={theme.colors.text}>{mockDetailedWeather.humidity}</MetricValue>
              <MetricUnit color={theme.colors.textSecondary}>%</MetricUnit>
            </MetricCard>

            <MetricCard backgroundColor={theme.colors.surface}>
              <MetricHeader>
                <MaterialCommunityIcons name="gauge" size={20} color={theme.colors.primary} />
                <MetricTitle color={theme.colors.textSecondary}>Pressure</MetricTitle>
              </MetricHeader>
              <MetricValue color={theme.colors.text}>{mockDetailedWeather.pressure}</MetricValue>
              <MetricUnit color={theme.colors.textSecondary}>hPa</MetricUnit>
            </MetricCard>

            <MetricCard backgroundColor={theme.colors.surface}>
              <MetricHeader>
                <MaterialCommunityIcons name="eye" size={20} color={theme.colors.primary} />
                <MetricTitle color={theme.colors.textSecondary}>Visibility</MetricTitle>
              </MetricHeader>
              <MetricValue color={theme.colors.text}>{mockDetailedWeather.visibility}</MetricValue>
              <MetricUnit color={theme.colors.textSecondary}>km</MetricUnit>
            </MetricCard>

            <MetricCard backgroundColor={theme.colors.surface}>
              <MetricHeader>
                <Feather name="wind" size={20} color={theme.colors.primary} />
                <MetricTitle color={theme.colors.textSecondary}>Wind Speed</MetricTitle>
              </MetricHeader>
              <MetricValue color={theme.colors.text}>{mockDetailedWeather.windSpeed}</MetricValue>
              <MetricUnit color={theme.colors.textSecondary}>km/h</MetricUnit>
            </MetricCard>

            <MetricCard backgroundColor={theme.colors.surface}>
              <MetricHeader>
                <MaterialCommunityIcons name="weather-sunny" size={20} color={theme.colors.primary} />
                <MetricTitle color={theme.colors.textSecondary}>UV Index</MetricTitle>
              </MetricHeader>
              <MetricValue color={theme.colors.text}>{mockDetailedWeather.uvIndex}</MetricValue>
              <MetricUnit color={theme.colors.textSecondary}>of 10</MetricUnit>
            </MetricCard>

            <MetricCard backgroundColor={theme.colors.surface}>
              <MetricHeader>
                <MaterialCommunityIcons name="compass" size={20} color={theme.colors.primary} />
                <MetricTitle color={theme.colors.textSecondary}>Wind Direction</MetricTitle>
              </MetricHeader>
              <MetricValue color={theme.colors.text}>{mockDetailedWeather.windDirection}°</MetricValue>
              <MetricUnit color={theme.colors.textSecondary}>South</MetricUnit>
            </MetricCard>
          </MetricsGrid>

          {/* Sunrise & Sunset */}
          <SunCard backgroundColor={theme.colors.surface}>
            <SunHeader color={theme.colors.text}>Sun & Moon</SunHeader>
            <SunTimesContainer>
              <SunTimeItem>
                <SunIcon
                  style={{
                    transform: [{ rotate: sunriseRotate }],
                  }}
                >
                  <MaterialCommunityIcons name="weather-sunset-up" size={40} color="#FFA726" />
                </SunIcon>
                <SunTime color={theme.colors.text}>
                  {formatTime(mockDetailedWeather.sunrise)}
                </SunTime>
                <SunLabel color={theme.colors.textSecondary}>Sunrise</SunLabel>
              </SunTimeItem>

              <SunTimeItem>
                <SunIcon
                  style={{
                    transform: [{ scale: sunsetScale }],
                  }}
                >
                  <MaterialCommunityIcons name="weather-sunset-down" size={40} color="#FF7043" />
                </SunIcon>
                <SunTime color={theme.colors.text}>
                  {formatTime(mockDetailedWeather.sunset)}
                </SunTime>
                <SunLabel color={theme.colors.textSecondary}>Sunset</SunLabel>
              </SunTimeItem>
            </SunTimesContainer>
          </SunCard>

          {/* Air Quality Index */}
          <AirQualityCard backgroundColor={theme.colors.surface}>
            <AQIHeader>
              <AQITitle color={theme.colors.text}>Air Quality Index</AQITitle>
              <AQIValue color={getAQIColor(mockDetailedWeather.aqi)}>
                {mockDetailedWeather.aqi}
              </AQIValue>
            </AQIHeader>
            
            <AQIBar backgroundColor={theme.colors.border}>
              <AQIProgress 
                backgroundColor={getAQIColor(mockDetailedWeather.aqi)}
                width={`${Math.min((mockDetailedWeather.aqi / 300) * 100, 100)}%`}
              />
            </AQIBar>
            
            <AQIDescription color={theme.colors.textSecondary}>
              {getAQIDescription(mockDetailedWeather.aqi)}
            </AQIDescription>
          </AirQualityCard>
        </ContentContainer>
      </LinearGradient>
    </Container>
  );
};
