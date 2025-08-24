import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Modal,
  FlatList,
  RefreshControl,
  Platform,
	StatusBar,
	PermissionsAndroid,
	Alert,
  Share,
  ActionSheetIOS,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../theme/ThemeContext';
import { useWeather } from '../contexts/WeatherContext';
import { weatherService, LocationData } from '../services/weatherService';
import CustomIcon from '../components/CustomIcon';
import RainSummary from '../components/RainSummary';

// Styles moved above component to avoid "used before declaration" lint errors
const styles = StyleSheet.create({
  // Layout
  container: { flex: 1 },
  gradient: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 40 },

  // Header
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  headerLeft: { flexDirection: 'column' },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: '700' },
  subtitle: { fontSize: 14, marginTop: 2 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },

  // Search bar
  searchBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, borderRadius: 12, height: 44, gap: 8, marginBottom: 16, elevation: 2 },
  searchInput: { flex: 1, fontSize: 16, paddingVertical: 8 },
  searchActions: { flexDirection: 'row', alignItems: 'center' },
  searchActionBtn: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginLeft: 8 },

  // Sections
  sectionPadding: { paddingVertical: 8 },
  sectionTitle: { fontSize: 20, fontWeight: '600', marginBottom: 12 },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },

  // Current card
  card: { borderRadius: 16, padding: 16 },
  currentRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  currentTemp: { fontSize: 56, fontWeight: '700' },
  currentFeels: { fontSize: 14 },
  currentIconWrap: { width: 92, height: 92, justifyContent: 'center', alignItems: 'center' },
  currentCond: { fontSize: 16, marginTop: 12 },

  // Details grid
  detailGrid: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  detailCol: { flex: 1 },
  detailLabel: { fontSize: 12, letterSpacing: 1, marginBottom: 6 },
  detailRowInline: { flexDirection: 'row', alignItems: 'center' },
  detailValue: { fontSize: 16, fontWeight: '600' },

  // Hourly
  hourList: { paddingLeft: 0 },
  hourItem: { alignItems: 'center', paddingVertical: 14, paddingHorizontal: 12, marginRight: 12, borderRadius: 12, minWidth: 78 },
  hourLabel: { fontSize: 12, marginBottom: 8 },
  hourValue: { fontSize: 16, fontWeight: '600', marginTop: 8 },
  hourPopRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  hourPop: { fontSize: 12, marginTop: 2 },

  // Daily
  dayRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, padding: 16, borderRadius: 12 },
  dayLabel: { fontSize: 16, fontWeight: '500', width: 80 },
  dayWeather: { flex: 1, flexDirection: 'row', alignItems: 'center', marginLeft: 16 },
  dayCond: { fontSize: 14 },
  dayTemps: { flexDirection: 'row', alignItems: 'center' },
  dayHigh: { fontSize: 16, fontWeight: '600' },
  dayLow: { fontSize: 16, opacity: 0.7 },
  dayPopRow: { flexDirection: 'row', alignItems: 'center', marginLeft: 12 },
  dayPop: { fontSize: 12 },

  // Load/Error helpers
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  helperText: { fontSize: 14, marginTop: 12 },
  retryButton: { marginTop: 12, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20 },
  retryButtonText: { color: '#fff', fontWeight: '600' },

  // Modal
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalContent: { maxHeight: '70%', borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 16 },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  resultItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  resultText: { fontSize: 16, flex: 1 },
  emptyText: { textAlign: 'center', paddingVertical: 12 },
  closeBtn: { alignSelf: 'center', marginTop: 12, paddingVertical: 10, paddingHorizontal: 20, borderRadius: 24 },
  closeBtnText: { color: '#fff', fontWeight: '600' },
});

export const HomeScreen: React.FC = () => {
	const { theme } = useTheme();
	const { weatherData, loading, error, refreshData, selectedLocation } = useWeather();

	// Local UI state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<LocationData[]>([]);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
	const [refreshing, setRefreshing] = useState(false);
  const [showLangModal, setShowLangModal] = useState(false);
  const deviceLocale = (Intl.DateTimeFormat().resolvedOptions().locale || 'en').slice(0, 2);
  const [shareLang, setShareLang] = useState<'en' | 'hi' | 'es' | 'fr'>(['en','hi','es','fr'].includes(deviceLocale as any) ? (deviceLocale as any) : 'en');

	const isDayNow = useMemo(() => {
    if (!weatherData?.current) return true;
    const now = Math.floor(Date.now() / 1000);
    return now > weatherData.current.sunrise && now < weatherData.current.sunset;
  }, [weatherData]);

	const gradientColors = useMemo(
		() => (isDayNow ? theme.gradients.primary : theme.gradients.background),
		[isDayNow, theme.gradients]
	);

  // Share helpers
  const supportedLangs: { code: 'en'|'hi'|'es'|'fr'; label: string }[] = [
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'es', label: 'Español' },
    { code: 'fr', label: 'Français' },
  ];

  const t = useCallback((key: string): string => {
    const L = shareLang;
    const dict: Record<string, Record<string,string>> = {
      en: {
        app: 'WeatherMitra',
        todayAt: 'Weather update for',
        temp: 'Temp',
        feels: 'Feels like',
        cond: 'Condition',
        hi: 'High',
        lo: 'Low',
        rain: 'Rain chance',
        pressure: 'Pressure',
        dew: 'Dew point',
        cloud: 'Cloud cover',
        precipType: 'Precip type',
        summary: 'Summary',
        sunrise: 'Sunrise',
        sunset: 'Sunset',
        via: 'Shared via',
      },
      hi: {
        app: 'WeatherMitra',
        todayAt: 'मौसम अपडेट',
        temp: 'तापमान',
        feels: 'अनुभवित',
        cond: 'स्थिति',
        hi: 'अधिकतम',
        lo: 'न्यूनतम',
        rain: 'वर्षा संभावना',
        pressure: 'वायुदाब',
        dew: 'ओसांक',
        cloud: 'बादल आवरण',
        precipType: 'वर्षा प्रकार',
        summary: 'सारांश',
        sunrise: 'सूर्योदय',
        sunset: 'सूर्यास्त',
        via: 'शेयर किया गया',
      },
      es: {
        app: 'WeatherMitra',
        todayAt: 'Clima para',
        temp: 'Temp',
        feels: 'Sensación',
        cond: 'Condición',
        hi: 'Máx',
        lo: 'Mín',
        rain: 'Prob. lluvia',
        pressure: 'Presión',
        dew: 'Punto de rocío',
        cloud: 'Nubosidad',
        precipType: 'Tipo de precip.',
        summary: 'Resumen',
        sunrise: 'Amanecer',
        sunset: 'Atardecer',
        via: 'Compartido vía',
      },
      fr: {
        app: 'WeatherMitra',
        todayAt: 'Météo pour',
        temp: 'Temp',
        feels: 'Ressentie',
        cond: 'Conditions',
        hi: 'Max',
        lo: 'Min',
        rain: 'Risque de pluie',
        pressure: 'Pression',
        dew: 'Point de rosée',
        cloud: 'Couverture nuageuse',
        precipType: 'Type de précip.',
        summary: 'Résumé',
        sunrise: 'Lever',
        sunset: 'Coucher',
        via: 'Partagé via',
      },
    };
    return (dict[L] && dict[L][key]) || (dict.en as any)[key] || key;
  }, [shareLang]);

  const formatTime = (unix: number) => {
    try { return new Date(unix * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }); } catch { return ''; }
  };

  const precipTypeText = useCallback((typeCode?: number) => {
    const code = typeof typeCode === 'number' ? typeCode : -1;
    const map: Record<'en'|'hi'|'es'|'fr', Record<number, string>> = {
      en: { 0: 'None', 1: 'Rain', 2: 'Snow', 3: 'Freezing Rain', 4: 'Sleet' },
      hi: { 0: 'कोई नहीं', 1: 'बारिश', 2: 'बर्फ', 3: 'जमी हुई बारिश', 4: 'ओले/स्लेट' },
      es: { 0: 'Ninguno', 1: 'Lluvia', 2: 'Nieve', 3: 'Lluvia helada', 4: 'Aguanieve' },
      fr: { 0: 'Aucun', 1: 'Pluie', 2: 'Neige', 3: 'Pluie verglaçante', 4: 'Neige fondue' },
    };
    const L = shareLang;
    return map[L][code as 0|1|2|3|4] ?? map[L][0];
  }, [shareLang]);

  const buildSummaryLine = useCallback((condText: string, temp: number, maxPop: number) => {
    const L = shareLang;
    const warm = temp >= 30;
    const cool = temp <= 15;
    if (L === 'hi') {
      return warm
        ? `सारांश: गरम मौसम, ${condText.toLowerCase()} और अगले 12 घंटों में वर्षा की संभावना ${maxPop}% तक।`
        : cool
        ? `सारांश: ठंडा मौसम, ${condText.toLowerCase()} और अगले 12 घंटों में वर्षा की संभावना ${maxPop}% तक।`
        : `सारांश: आरामदायक तापमान, ${condText.toLowerCase()} और अगले 12 घंटों में वर्षा की संभावना ${maxPop}% तक।`;
    }
    if (L === 'es') {
      return warm
        ? `Resumen: Clima cálido, ${condText.toLowerCase()} y prob. de lluvia hasta ${maxPop}% en 12h.`
        : cool
        ? `Resumen: Clima fresco, ${condText.toLowerCase()} y prob. de lluvia hasta ${maxPop}% en 12h.`
        : `Resumen: Temperatura agradable, ${condText.toLowerCase()} y prob. de lluvia hasta ${maxPop}% en 12h.`;
    }
    if (L === 'fr') {
      return warm
        ? `Résumé : Temps chaud, ${condText.toLowerCase()} et risque de pluie jusqu’à ${maxPop}% dans les 12 h.`
        : cool
        ? `Résumé : Temps frais, ${condText.toLowerCase()} et risque de pluie jusqu’à ${maxPop}% dans les 12 h.`
        : `Résumé : Température clémente, ${condText.toLowerCase()} et risque de pluie jusqu’à ${maxPop}% dans les 12 h.`;
    }
    // en
    return warm
      ? `Summary: Warm conditions, ${condText.toLowerCase()}, and up to ${maxPop}% rain chance in the next 12h.`
      : cool
      ? `Summary: Cool conditions, ${condText.toLowerCase()}, and up to ${maxPop}% rain chance in the next 12h.`
      : `Summary: Comfortable temps, ${condText.toLowerCase()}, and up to ${maxPop}% rain chance in the next 12h.`;
  }, [shareLang]);

  const buildShareMessage = useCallback(() => {
    if (!weatherData) return '';
    const current = weatherData.current;
    const daily = weatherData.daily?.[0];
    const next12 = (weatherData.hourly || []).slice(0, 12);
    const maxPop = Math.round(Math.max(0, ...next12.map(h => (h.pop || 0))) * 100);
    const firstRainIdx = next12.findIndex(h => (h.pop || 0) >= 0.3);
    const rainHint = firstRainIdx >= 0 ? `${maxPop}% • ~${firstRainIdx}h` : `${maxPop}%`;
    const visibilityKm = Math.max(0, Math.round(((current.visibility || 0) / 1000)));
    const windKmh = Math.round(current.wind_speed || 0);
    const pressure = Math.round(current.pressure || 0); // hPa
    const dew = typeof current.dewPoint === 'number' ? Math.round(current.dewPoint) : undefined;
    const cloud = Math.round((current.cloudCover || 0)); // %
    const condText = weatherService.getWeatherCondition(current.weather[0]?.id);
    const precipType = precipTypeText(current.precipitationType);

    const parts = [
      `🌤️ ${t('todayAt')} ${selectedLocation?.name || weatherData.city}`,
      `${t('temp')}: ${Math.round(current.temp)}° • ${t('feels')}: ${Math.round(current.feels_like)}°`,
      `${t('cond')}: ${condText}`,
      daily ? `${t('hi')}/${t('lo')}: ${Math.round(daily.temp.max)}°/${Math.round(daily.temp.min)}°` : '',
      `🌧️ ${t('rain')}: ${rainHint}`,
      `💧 Humidity: ${Math.round(current.humidity)}%`,
      `🌬️ Wind: ${windKmh} km/h`,
      `🔆 UV Index: ${Math.round(current.uvi)}`,
      `👁️ Visibility: ${visibilityKm} km`,
      `${t('pressure')}: ${pressure} hPa`,
      dew !== undefined ? `${t('dew')}: ${dew}°` : '',
      `${t('cloud')}: ${cloud}%`,
      `${t('precipType')}: ${precipType}`,
      buildSummaryLine(condText, Math.round(current.temp), maxPop),
      `\n${t('via')} ${t('app')} — https://weathermitra.app`
    ].filter(Boolean);

    return parts.join('\n');
  }, [weatherData, selectedLocation, t, precipTypeText, buildSummaryLine]);

  const onShare = useCallback(async () => {
    try {
      if (!weatherData) {
        Alert.alert('Share', 'Weather not loaded yet. Please refresh or pick a location.');
        return;
      }
      const message = buildShareMessage();
      if (!message) {
        Alert.alert('Share', 'Nothing to share right now.');
        return;
      }
      await Share.share({ message });
    } catch (e) {
      console.error('Share error', e);
      Alert.alert('Share', 'Unable to open share sheet.');
    }
  }, [buildShareMessage, weatherData]);

  // Share now triggers immediately on tap
  const onPressShare = useCallback(() => {
    onShare();
  }, [onShare]);

  const getCurrentLocationAndRefresh = useCallback(async () => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'WeatherMitra needs access to your location to show local weather.',
            buttonPositive: 'OK',
          }
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          await refreshData(40.7128, -74.0060);
          return;
        }
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const geolocation = (globalThis as any)?.navigator?.geolocation;
      if (!geolocation?.getCurrentPosition) {
        await refreshData(40.7128, -74.0060);
        return;
      }

      await new Promise<void>((resolve) => {
        geolocation.getCurrentPosition(
          async (position: any) => {
            const { latitude, longitude } = position?.coords || {};
            await refreshData(latitude, longitude);
            resolve();
          },
          async () => {
            await refreshData(40.7128, -74.0060);
            resolve();
          },
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 5 * 60 * 1000 }
        );
      });
    } catch (e) {
      await refreshData(40.7128, -74.0060);
    }
  }, [refreshData]);

  const navigation = useNavigation<any>();

  const onRefresh = useCallback(async () => {
		if (!selectedLocation) return;
		setRefreshing(true);
		try {
			await refreshData(selectedLocation.lat, selectedLocation.lon);
		} finally {
			setRefreshing(false);
		}
	}, [selectedLocation, refreshData]);

	const handleSearch = useCallback(async (text?: string) => {
		const query = (text ?? searchQuery).trim();
		if (!query) {
			Alert.alert('Search Error', 'Please enter a city name to search.');
			return;
		}
		
		console.log('🔍 User searching for:', query);
    setIsSearching(true);
		setSearchResults([]);
    
    try {
			const results = await weatherService.searchLocation(query);
			console.log('📱 Search results received:', results);
			
			if (results && results.length > 0) {
      setSearchResults(results);
				setShowSearchModal(true);
				console.log('✅ Search successful, showing', results.length, 'results');
			} else {
				console.log('❌ No search results found');
				Alert.alert('No Results', `No locations found for "${query}". Try a different city name.`);
			}
		} catch (error) {
			console.error('❌ Search error:', error);
			Alert.alert('Search Error', 'Failed to search for locations. Please check your internet connection and try again.');
    } finally {
      setIsSearching(false);
    }
	}, [searchQuery]);

	const handleLocationSelect = useCallback(async (location: LocationData) => {
    setShowSearchModal(false);
    setSearchQuery('');
    setSearchResults([]);
      await refreshData(location.lat, location.lon);
	}, [refreshData]);

	// Loading
	if (loading && !weatherData) {
    return (
			<View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
				<Text style={[styles.helperText, { color: theme.colors.textSecondary }]}>Loading weather data...</Text>
      </View>
    );
  }

	// Error
	if (error && !weatherData) {
    return (
			<View style={[styles.center, { backgroundColor: theme.colors.background }]}>
				<CustomIcon name="alert-circle-outline" library="material-community" size={48} color={theme.colors.accent} />
				<Text style={[styles.helperText, { color: theme.colors.textSecondary, marginTop: 12 }]}>{error}</Text>
				<TouchableOpacity style={[styles.retryButton, { backgroundColor: theme.colors.primary }]} onPress={getCurrentLocationAndRefresh}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

	const current = weatherData!.current;
	const hourly = weatherData!.hourly?.slice(0, 24) ?? [];
	const daily = weatherData!.daily?.slice(0, 7) ?? [];

  return (
    <View style={styles.container}>
			<StatusBar barStyle={isDayNow ? 'dark-content' : 'light-content'} backgroundColor="transparent" translucent />
			<LinearGradient colors={gradientColors} style={styles.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
				<SafeAreaView style={styles.flex}>
          <ScrollView
						style={styles.flex}
            contentContainerStyle={styles.scrollContent}
            refreshControl={
							<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.text} colors={[theme.colors.primary]} />
          }
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
								<Text style={[styles.title, { color: theme.colors.text }]}>WeatherMitra</Text>
								<Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
									{selectedLocation?.name || weatherData!.city}
              </Text>
            </View>
            <View style={styles.headerRight}>
              <TouchableOpacity style={[styles.iconBtn, { backgroundColor: `${theme.colors.primary}20` }]} onPress={getCurrentLocationAndRefresh}>
                <CustomIcon name="crosshairs-gps" library="material-community" size={20} color={theme.colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.iconBtn, { backgroundColor: `${theme.colors.primary}20`, marginLeft: 12 }]}
                onPress={() => navigation.navigate('Settings')}
                accessibilityRole="button"
                accessibilityLabel="Open settings"
              >
                <CustomIcon name="cog" library="material-community" size={20} color={theme.colors.primary} />
              </TouchableOpacity>
              {/* Share moved to precipitation section as requested */}
            </View>
          </View>

          {/* Search Bar */}
						<View style={[styles.searchBar, { backgroundColor: theme.colors.surface, shadowColor: theme.colors.shadow }]}>
							<CustomIcon name="magnify" library="material-community" size={20} color={theme.colors.textSecondary} />
            <TextInput
              style={[styles.searchInput, { color: theme.colors.text }]}
              placeholder="Search location..."
              placeholderTextColor={theme.colors.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
								onSubmitEditing={(e) => handleSearch(e.nativeEvent.text)}
              returnKeyType="search"
								onFocus={() => {
									if (searchQuery.trim()) {
										handleSearch();
									}
								}}
            />
            {isSearching ? (
              <ActivityIndicator size="small" color={theme.colors.primary} />
            ) : searchQuery.length > 0 ? (
								<View style={styles.searchActions}>
									<TouchableOpacity 
										style={[styles.searchActionBtn, { backgroundColor: theme.colors.primary }]}
										onPress={() => handleSearch()}
									>
										<CustomIcon name="magnify" library="material-community" size={16} color="#fff" />
              </TouchableOpacity>
									<TouchableOpacity 
										style={styles.searchActionBtn}
										onPress={() => setSearchQuery('')}
									>
										<CustomIcon name="close" library="material-community" size={16} color={theme.colors.textSecondary} />
									</TouchableOpacity>
								</View>
							) : (
								<TouchableOpacity 
									style={[styles.searchActionBtn, { backgroundColor: theme.colors.primary }]}
									onPress={() => {
										if (searchQuery.trim()) {
											handleSearch();
										} else {
											Alert.alert('Search', 'Please enter a city name to search.');
										}
									}}
								>
									<CustomIcon name="magnify" library="material-community" size={16} color="#fff" />
								</TouchableOpacity>
							)}
          </View>

          {/* Current Weather */}
						<View style={styles.sectionPadding}>
							<View style={[styles.card, { backgroundColor: `${theme.colors.surface}33` }]}>
								<View style={styles.currentRow}>
                <View>
										<Text style={[styles.currentTemp, { color: theme.colors.text }]}>{Math.round(current.temp)}°</Text>
										<Text style={[styles.currentFeels, { color: theme.colors.textSecondary }]}>Feels like {Math.round(current.feels_like)}°</Text>
                </View>
									<View style={styles.currentIconWrap}>
										<CustomIcon name={weatherService.getWeatherIcon(current.weather[0]?.id)} library="material-community" size={84} color={theme.colors.primary} />
                </View>
              </View>
								<Text style={[styles.currentCond, { color: theme.colors.text }]}>{weatherService.getWeatherCondition(current.weather[0]?.id)}</Text>

								<View style={styles.detailGrid}>
									<View style={styles.detailCol}>
										<Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>HUMIDITY</Text>
										<View style={styles.detailRowInline}>
											<CustomIcon name="water-percent" library="material-community" size={16} color={theme.colors.primary} />
											<Text style={[styles.detailValue, { color: theme.colors.text, marginLeft: 6 }]}>{current.humidity}%</Text>
                    </View>
                  </View>
									<View style={styles.detailCol}>
										<Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>WIND</Text>
										<View style={styles.detailRowInline}>
											<CustomIcon name="weather-windy" library="material-community" size={16} color={theme.colors.primary} />
											<Text style={[styles.detailValue, { color: theme.colors.text, marginLeft: 6 }]}>{Math.round(current.wind_speed)} km/h</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Precipitation Summary (with header + Share icon) */}
          <View style={[styles.card, { backgroundColor: `${theme.colors.surface}33`, marginTop: 12 }]}> 
            <View style={styles.sectionHeaderRow}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Precipitation</Text>
              <TouchableOpacity
                style={[styles.iconBtn, { width: 36, height: 36, borderRadius: 18, backgroundColor: `${theme.colors.primary}20`, zIndex: 2 }]}
                onPress={onPressShare}
                accessibilityLabel="Share precipitation forecast"
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                activeOpacity={0.7}
              >
                <CustomIcon name="share-variant" library="material-community" size={18} color={theme.colors.primary} />
              </TouchableOpacity>
            </View>
            <RainSummary />
          </View>

          {/* Hourly Forecast */}
						<View style={styles.sectionPadding}>
							<Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Hourly Forecast</Text>
            <FlatList
              horizontal
								data={hourly}
								keyExtractor={(item) => String(item.dt)}
              renderItem={({ item }) => (
                <View style={[styles.hourItem, { backgroundColor: theme.colors.surface }]}> 
                  <Text style={[styles.hourLabel, { color: theme.colors.textSecondary }]}>{new Date(item.dt * 1000).toLocaleTimeString([], { hour: 'numeric', hour12: true })}</Text>
                  <CustomIcon name={weatherService.getWeatherIcon(item.weather[0]?.id)} library="material-community" size={28} color={theme.colors.primary} />
                  <Text style={[styles.hourValue, { color: theme.colors.text }]}>{Math.round(item.temp)}°</Text>
                  <View style={styles.hourPopRow}>
                    <CustomIcon name="water" library="material-community" size={14} color={theme.colors.textSecondary} />
                    <Text style={[styles.hourPop, { color: theme.colors.textSecondary }]}> {Math.round(((item.pop || 0) * 100))}%</Text>
                  </View>
                </View>
              )}
              showsHorizontalScrollIndicator={false}
								contentContainerStyle={styles.hourList}
            />
          </View>

          {/* Daily Forecast */}
						<View style={styles.sectionPadding}>
							<Text style={[styles.sectionTitle, { color: theme.colors.text }]}>7-Day Forecast</Text>
							{daily.map((day, index) => {
								const label = index === 0 ? 'Today' : new Date(day.dt * 1000).toLocaleDateString([], { weekday: 'short' });
								return (
									<View key={day.dt} style={[styles.dayRow, { backgroundColor: theme.colors.surface }]}> 
										<Text style={[styles.dayLabel, { color: theme.colors.text }]}>{label}</Text>
										<View style={styles.dayWeather}>
											<CustomIcon name={weatherService.getWeatherIcon(day.weather[0]?.id)} library="material-community" size={28} color={theme.colors.primary} />
											<Text style={[styles.dayCond, { color: theme.colors.textSecondary, marginLeft: 8 }]}>
												{weatherService.getWeatherCondition(day.weather[0]?.id)}
											</Text>
										</View>
										<View style={styles.dayTemps}>
											<Text style={[styles.dayHigh, { color: theme.colors.text }]}>{Math.round(day.temp.max)}°</Text>
											<Text style={[styles.dayLow, { color: theme.colors.textSecondary, marginLeft: 8 }]}>{Math.round(day.temp.min)}°</Text>
											<View style={styles.dayPopRow}>
												<CustomIcon name="water" library="material-community" size={14} color={theme.colors.textSecondary} />
												<Text style={[styles.dayPop, { color: theme.colors.textSecondary }]}> {Math.round(((day.pop || 0) * 100))}%</Text>
											</View>
										</View>
									</View>
								);
							})}
						</View>

						{/* Search Results Modal */}
						<Modal
              visible={showSearchModal}
              transparent
              animationType="slide"
              onRequestClose={() => setShowSearchModal(false)}
            >
              <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.4)' }]}> 
                <View style={[styles.modalContent, { backgroundColor: theme.colors.surface }]}>                    
                  <View style={[styles.header, { marginBottom: 8 }]}> 
                    <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Select a location</Text>
                    <TouchableOpacity
                      style={[styles.iconBtn, { backgroundColor: `${theme.colors.primary}20` }]}
                      onPress={() => setShowSearchModal(false)}
                      accessibilityRole="button"
                      accessibilityLabel="Close search"
                    >
                      <CustomIcon name="close" library="material-community" size={18} color={theme.colors.primary} />
                    </TouchableOpacity>
                  </View>
                  <FlatList
                    data={searchResults}
                    keyExtractor={(item, idx) => `${item.name || 'loc'}-${item.lat},${item.lon}-${idx}`}
                    renderItem={({ item }) => (
                      <TouchableOpacity style={styles.resultItem} onPress={() => handleLocationSelect(item)}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                          <CustomIcon name="map-marker" library="material-community" size={20} color={theme.colors.primary} />
                          <Text style={[styles.resultText, { color: theme.colors.text }]}> {item.name || 'Unknown'} ({item.lat.toFixed(2)}, {item.lon.toFixed(2)})</Text>
                        </View>
                        <CustomIcon name="chevron-right" library="material-community" size={20} color={theme.colors.textSecondary} />
                      </TouchableOpacity>
                    )}
                    ListEmptyComponent={() => (
                      <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>No results</Text>
                    )}
                  />
                </View>
              </View>
            </Modal>

        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  </View>
);

};
