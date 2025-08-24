import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';

// Complete set of weather and UI icons with fallbacks
const EMOJI_ICONS: Record<string, string> = {
  // Material Icons
  'search': '🔍',
  'my-location': '📍',
  'settings': '⚙️',
  'arrow-back': '⬅️',
  'refresh': '🔄',
  'close': '✕',
  'menu': '☰',
  'home': '🏠',
  'info': 'ℹ️',
  'chevron-right': '›',
  'chevron-left': '‹',
  
  // Weather Icons - Material Community
  'weather-sunny': '☀️',
  'weather-night': '🌙',
  'weather-partly-cloudy': '⛅',
  'weather-night-partly-cloudy': '🌙',
  'weather-cloudy': '☁️',
  'weather-fog': '🌫️',
  'weather-rainy': '🌧️',
  'weather-pouring': '🌧️',
  'weather-partly-rainy': '🌦️',
  'weather-snowy': '❄️',
  'weather-snowy-rainy': '🌨️',
  'weather-snowy-heavy': '❄️',
  'weather-hail': '🧊',
  'weather-lightning': '⚡',
  'weather-lightning-rainy': '⛈️',
  'weather-windy': '💨',
  'weather-sunset-up': '🌅',
  'weather-sunset-down': '🌇',
  'water-percent': '💧',
  'crosshairs-gps': '📍',
  'magnify': '🔍',
  'map-marker': '📍',
  'map-marker-off': '📍',
  'alert-circle-outline': '⚠️',
  'help-circle-outline': '❓',
  
  // Legacy weather icons (fallbacks)
  'wb-sunny': '☀️',
  'cloud': '☁️',
  'wb-cloudy': '⛅',
  'flash-on': '⚡',
  'ac-unit': '❄️',
  'opacity': '💧',
  'toys': '🌪️',
  'waves': '🌊',
  'wb-twilight': '🌆',
  'nightlight-round': '🌙',
  'air': '💨',
  'thermostat': '🌡️',
  'water': '💧',
  'visibility': '👁️',
  'speed': '💨',
  'arrow-upward': '⬆️',
  'arrow-downward': '⬇️',
  'more-vert': '⋮',
  'favorite': '❤️',
  'favorite-border': '🤍',
  'share': '↗️',
  'fullscreen': '⛶',
  'fullscreen-exit': '⛶',
};

interface CustomIconProps {
  name: string;
  size?: number;
  color?: string;
  library?: 'material' | 'material-community' | 'feather';
  style?: any;
}

const CustomIcon: React.FC<CustomIconProps> = ({
  name,
  size = 24,
  color = '#000',
  library = 'material',
  style,
}) => {
  const renderIcon = () => {
    try {
      switch (library) {
        case 'material-community':
          return <MaterialCommunityIcons name={name as any} size={size} color={color} style={style} />;
        case 'feather':
          return <Feather name={name as any} size={size} color={color} style={style} />;
        case 'material':
        default:
          return <MaterialIcons name={name as any} size={size} color={color} style={style} />;
      }
    } catch (error) {
      console.warn(`Icon "${name}" not found in ${library}, using fallback`);
      return null;
    }
  };

  const fallbackIcon = EMOJI_ICONS[name] || '❓';
  
  return (
    <View style={[styles.container, { width: size, height: size }, style]}>
      {renderIcon() || (
        <Text style={[styles.emoji, { fontSize: size * 0.8, color }]}>
          {fallbackIcon}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    textAlign: 'center',
  },
});

export default CustomIcon;
