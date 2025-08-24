import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Alert, PermissionsAndroid, Platform } from 'react-native';
import { weatherService, WeatherData, LocationData } from '../services/weatherService';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface WeatherContextType {
	weatherData: WeatherData | null;
	loading: boolean;
	error: string | null;
	refreshData: (lat: number, lon: number) => Promise<void>;
	selectedLocation: LocationData | null;
	setSelectedLocation: (location: LocationData | null) => void;
}

const WeatherContext = createContext<WeatherContextType | undefined>(undefined);

export const WeatherProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
	const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(null);
	const LAST_LOCATION_KEY = 'LAST_LOCATION';

	const refreshData = useCallback(async (lat: number, lon: number) => {
		try {
			setLoading(true);
			setError(null);

			const data = await weatherService.getWeatherData(lat, lon);
			setWeatherData(data);

			// Update selected location from returned city name
			setSelectedLocation({ name: data.city, lat, lon });
		} catch (err) {
			console.error('Error refreshing weather data:', err);
			setError('Failed to fetch weather data. Please try again.');
			throw err;
		} finally {
			setLoading(false);
		}
	}, []);

	// Request location permission on Android
	const requestAndroidLocationPermission = async (): Promise<boolean> => {
		try {
			const granted = await PermissionsAndroid.request(
				PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
				{
					title: 'Location Permission',
					message: 'WeatherMitra needs access to your location to show local weather.',
					buttonPositive: 'OK',
				}
			);
			return granted === PermissionsAndroid.RESULTS.GRANTED;
		} catch (e) {
			console.warn('Location permission request failed:', e);
			return false;
		}
	};

	// Persist location whenever it changes
	useEffect(() => {
		(async () => {
			try {
				if (selectedLocation) {
					await AsyncStorage.setItem(LAST_LOCATION_KEY, JSON.stringify(selectedLocation));
				}
			} catch (e) {
				if (__DEV__) console.warn('Failed to persist last location', e);
			}
		})();
	}, [selectedLocation]);

	// Initial data fetch
	useEffect(() => {
		const fetchInitialData = async () => {
			try {
				// 1) Try last saved location first
				try {
					const saved = await AsyncStorage.getItem(LAST_LOCATION_KEY);
					if (saved) {
						const parsed: LocationData = JSON.parse(saved);
						await refreshData(parsed.lat, parsed.lon);
						setSelectedLocation(parsed);
						return;
					}
				} catch (e) {
					if (__DEV__) console.warn('Failed to load last location', e);
				}

				let hasPermission = true;
				if (Platform.OS === 'android') {
					hasPermission = await requestAndroidLocationPermission();
				}

				if (!hasPermission) {
					setError('Location permission not granted');
					// Fallback to a default location (New York)
					await refreshData(40.7128, -74.0060);
					return;
				}

				// Use the browser-like geolocation available in RN environment
				// Types are not guaranteed, so we use any
				// eslint-disable-next-line @typescript-eslint/no-explicit-any
				const geolocation = (globalThis as any)?.navigator?.geolocation;

				if (!geolocation?.getCurrentPosition) {
					setError('Geolocation not available on this device');
					await refreshData(40.7128, -74.0060);
					return;
				}

				await new Promise<void>((resolve) => {
					geolocation.getCurrentPosition(
						async (position: any) => {
							try {
								const { latitude, longitude } = position.coords || {};
								await refreshData(latitude, longitude);
								setSelectedLocation({ name: weatherData?.city || 'Current Location', lat: latitude, lon: longitude });
								resolve();
							} catch (err) {
								console.error('Error fetching weather for current position:', err);
								resolve();
							}
						},
						async (geoError: any) => {
							console.warn('Geolocation error:', geoError);
							setError('Unable to retrieve your location');
							// Fallback to New York
							await refreshData(40.7128, -74.0060);
							resolve();
						},
						{ enableHighAccuracy: true, timeout: 10000, maximumAge: 5 * 60 * 1000 }
					);
				});
			} catch (err) {
				console.error('Error in initial data fetch:', err);
				setError('Failed to load weather data. Pull to refresh.');
			}
		};

		fetchInitialData();
	}, [refreshData]);

	return (
		<WeatherContext.Provider 
			value={{
				weatherData,
				loading,
				error,
				refreshData,
				selectedLocation,
				setSelectedLocation
			}}
		>
			{children}
		</WeatherContext.Provider>
	);
};

export const useWeather = (): WeatherContextType => {
	const context = useContext(WeatherContext);
	if (context === undefined) {
		throw new Error('useWeather must be used within a WeatherProvider');
	}
	return context;
};
