import AsyncStorage from '@react-native-async-storage/async-storage';
import { secureStorage } from '../utils/secureStorage';

export interface WeatherData {
  city: string;
  current: {
    temp: number;
    feels_like: number;
    pressure: number;
    humidity: number;
    uvi: number;
    visibility: number;
    wind_speed: number;
    wind_deg: number;
    weather: Array<{
      id: number;
      main: string;
      description: string;
      icon: string;
    }>;
    sunrise: number;
    sunset: number;
    dt: number;
    // Additional Tomorrow.io specific fields
    dewPoint?: number;
    windGust?: number;
    cloudCover?: number;
    precipitationProbability?: number;
    precipitationType?: number;
    uvHealthConcern?: number;
    thunderstormProbability?: number;
    heatStressIndex?: number;
  };
  hourly: Array<{
    dt: number;
    temp: number;
    feels_like: number;
    humidity: number;
    wind_speed: number;
    weather: Array<{
      id: number;
      main: string;
      description: string;
      icon: string;
    }>;
    pop: number; // Probability of precipitation
  }>;
  daily: Array<{
    dt: number;
    temp: {
      day: number;
      min: number;
      max: number;
      night: number;
      eve: number;
      morn: number;
    };
    feels_like: {
      day: number;
      night: number;
      eve: number;
      morn: number;
    };
    weather: Array<{
      id: number;
      main: string;
      description: string;
      icon: string;
    }>;
    sunrise: number;
    sunset: number;
    humidity: number;
    wind_speed: number;
    wind_deg: number;
    uvi: number;
    pop: number; // Probability of precipitation
    rain?: number;
    snow?: number;
  }>;
  alerts?: Array<{
    sender_name: string;
    event: string;
    start: number;
    end: number;
    description: string;
    tags: string[];
  }>;
}

export interface LocationData {
  lat: number;
  lon: number;
  name: string;
}

class WeatherService {
  // NOTE: We read the API key from secure storage key 'TOMORROW_API_KEY'.
  // If not set, we fallback to the existing value to keep the app working.
  // Consider moving this to react-native-config for build-time injection.
  // IMPORTANT: Do not hardcode API keys in source control. Provide via secure storage or env.
  private readonly FALLBACK_API_KEY = '';
  private readonly BASE_URL = 'https://api.tomorrow.io/v4';
  private readonly CACHE_DURATION = 30 * 60 * 1000; // 30 minutes in milliseconds
  private readonly REQUEST_TIMEOUT = 10000; // 10s
  private readonly RETRIES = 1; // retry once on transient errors

  private async getApiKey(): Promise<string> {
    try {
      const stored = await secureStorage.getItem('TOMORROW_API_KEY');
      if (stored && typeof stored === 'string' && stored.trim().length > 0) {
        return stored.trim();
      }
    } catch {}
    // Return empty when not configured; upstream fetch will fail and DEV will use mock data.
    return this.FALLBACK_API_KEY;
  }

  private maskApiKey(url: string): string {
    return url.replace(/(apikey=)[^&]+/i, '$1****');
  }

  private async fetchJson(
    url: string,
    init: RequestInit = {},
    timeoutMs: number = this.REQUEST_TIMEOUT,
    retries: number = this.RETRIES,
  ): Promise<any> {
    let attempt = 0;
    let lastErr: any;
    while (attempt <= retries) {
      attempt += 1;
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await fetch(url, { ...init, signal: controller.signal });
        clearTimeout(id);
        if (!res.ok) {
          // Don't retry on 4xx except 429
          if (res.status >= 400 && res.status < 500 && res.status !== 429) {
            const text = await res.text().catch(() => '');
            throw new Error(`HTTP ${res.status}: ${text}`);
          }
          // transient or rate limit -> maybe retry
          const text = await res.text().catch(() => '');
          lastErr = new Error(`HTTP ${res.status}: ${text}`);
        } else {
          return await res.json();
        }
      } catch (e: any) {
        clearTimeout(id);
        lastErr = e;
        // AbortError or network errors may retry
      }
      // brief delay before retry
      await new Promise<void>(resolve => setTimeout(() => resolve(), 300));
    }
    throw lastErr;
  }

  private async getCachedData(key: string): Promise<WeatherData | null> {
    try {
      const cached = await AsyncStorage.getItem(key);
      if (cached) {
        const { data, timestamp } = JSON.parse(cached);
        const now = Date.now();
        if (now - timestamp < this.CACHE_DURATION) {
          return data;
        }
        // Remove expired cache
        await AsyncStorage.removeItem(key);
      }
    } catch (error) {
      console.error('Error reading cache:', error);
    }
    return null;
  }

  private async setCachedData(key: string, data: WeatherData): Promise<void> {
    try {
      const cacheData = {
        data,
        timestamp: Date.now(),
      };
      await AsyncStorage.setItem(key, JSON.stringify(cacheData));
    } catch (error) {
      console.error('Error setting cache:', error);
    }
  }

  async getWeatherData(lat: number, lon: number, forceRefresh = false): Promise<WeatherData> {
    // Validate and clamp coordinates
    const vLat = Math.max(-90, Math.min(90, Number(lat)));
    const vLon = Math.max(-180, Math.min(180, Number(lon)));
    const cacheKey = `v2_weather_${vLat}_${vLon}`; // versioned cache key
    
    // Check cache first unless force refresh
    if (!forceRefresh) {
      const cachedData = await this.getCachedData(cacheKey);
      if (cachedData) {
        if (__DEV__) console.log('Using cached weather data');
        return cachedData;
      }
    }

    try {
      // Get city name from reverse geocoding (using Tomorrow.io)
      const cityName = await this.getCityName(vLat, vLon);
      
      // Get comprehensive weather data from Tomorrow.io Forecast API
      // This single call provides: current, hourly, daily, and more with all essential fields
      const fields = [
        'temperature', 'temperatureApparent', 'dewPoint', 'humidity',
        'windSpeed', 'windDirection', 'windGust', 'pressureSeaLevel', 'pressureSurfaceLevel',
        'precipitationIntensity', 'precipitationProbability', 'precipitationType',
        'rainIntensity', 'snowIntensity', 'sleetIntensity', 'freezingRainIntensity',
        'visibility', 'cloudCover', 'cloudBase', 'cloudCeiling',
        'uvIndex', 'uvHealthConcern', 'moonPhase',
        'sunriseTime', 'sunsetTime', 'weatherCode',
        'thunderstormProbability', 'ezHeatStressIndex'
      ].join(',');
      
      const nowIso = new Date().toISOString();
      const endIso = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      const apiKey = await this.getApiKey();
      const weatherUrl = `${this.BASE_URL}/weather/forecast?location=${vLat},${vLon}&apikey=${apiKey}&units=metric&timesteps=1h,1d&fields=${fields}&timezone=auto&startTime=${encodeURIComponent(nowIso)}&endTime=${encodeURIComponent(endIso)}`;
      
      if (__DEV__) console.log('Fetching weather from Tomorrow.io:', this.maskApiKey(weatherUrl));
      const rawWeatherData = await this.fetchJson(weatherUrl);
      
      // Structure the data according to our interface
      const structuredData: WeatherData = this.transformTomorrowIoData(rawWeatherData, cityName);
      
      // Cache the data for future use (30 minutes)
      await this.setCachedData(cacheKey, structuredData);
      if (__DEV__) console.log('Weather data cached successfully for:', cityName);
      
      return structuredData;
    } catch (error) {
      console.error('Error fetching weather data from Tomorrow.io:', (error as any)?.message || error);
      
      // Try to return cached data as fallback
      const cachedData = await this.getCachedData(cacheKey);
      if (cachedData) {
        if (__DEV__) console.log('Using cached weather data as fallback');
        return cachedData;
      }
      
      if (__DEV__) {
        // Return mock data only in development to prevent app crash
        console.warn('Using mock data as fallback due to API error (DEV only)');
        return this.getMockWeatherData();
      }
      // In production, bubble up so UI can show an error state
      throw error;
    }
  }

  private async getCityName(lat: number, lon: number): Promise<string> {
    try {
      // Use a free geocoding service for reverse geocoding
      const reverseGeoUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`;
      const response = await this.fetchJson(reverseGeoUrl, {}, 8000, 0);
      const data = response;
      
      if (data && data.city) {
        return `${data.city}, ${data.countryCode}`;
      } else if (data && data.locality) {
        return `${data.locality}, ${data.countryCode}`;
      }
      
      return 'Unknown Location';
    } catch (error) {
      console.error('Error getting city name:', error);
      return 'Unknown Location';
    }
  }

  async searchLocation(query: string): Promise<LocationData[]> {
    console.log('🔍 Starting search for:', query);
    
    try {
      // First try: OpenStreetMap Nominatim (free, no API key required, more reliable)
      console.log('📍 Trying OpenStreetMap Nominatim...');
      const q = (query || '').trim();
      if (q.length < 2) {
        return [];
      }
      const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=10&addressdetails=1&countrycodes=us,gb,ca,au,in,jp,de,fr,it,es,br,mx,cn,kr`;
      const nominatimData = await this.fetchJson(nominatimUrl, {
        headers: {
          'User-Agent': 'WeatherMitra/1.0',
          'Accept': 'application/json'
        }
      }, 8000, 0);
        console.log('📍 Nominatim results:', nominatimData.length);
        
        if (nominatimData && nominatimData.length > 0) {
          const results = nominatimData.slice(0, 8).map((item: any) => ({
            lat: parseFloat(item.lat),
            lon: parseFloat(item.lon),
            name: item.display_name,
          }));
          console.log('✅ Nominatim search successful, returning', results.length, 'results');
          return results;
        }
      
      
      // Second try: Tomorrow.io geocoding API (if API key is valid)
      console.log('🌤️ Trying Tomorrow.io geocoding...');
      const apiKey = await this.getApiKey();
      const tomorrowUrl = `https://api.tomorrow.io/v4/map/geocoding?query=${encodeURIComponent(q)}&apikey=${apiKey}`;
      const tomorrowData = await this.fetchJson(tomorrowUrl, {}, 8000, 1);
      console.log('🌤️ Tomorrow.io results received');
        
        if (tomorrowData.results && tomorrowData.results.length > 0) {
          const results = tomorrowData.results.slice(0, 8).map((item: any) => ({
            lat: item.lat || item.latitude,
            lon: item.lon || item.longitude,
            name: item.name || item.formatted_address || `${item.lat}, ${item.lon}`,
          }));
          console.log('✅ Tomorrow.io search successful, returning', results.length, 'results');
          return results;
        }
      
      
      console.log('❌ No results from either API');
      return [];
      
    } catch (error) {
      console.error('❌ Error in searchLocation:', error);
      
      // Only use fallback if there's a network error, not if APIs return no results
      if (error instanceof TypeError && error.message.includes('fetch')) {
        console.log('🌐 Network error, using fallback cities');
        const fallbackLocations = [
          { lat: 40.7128, lon: -74.0060, name: 'New York, NY, USA' },
          { lat: 51.5074, lon: -0.1278, name: 'London, UK' },
          { lat: 35.6762, lon: 139.6503, name: 'Tokyo, Japan' },
          { lat: 28.6139, lon: 77.2090, name: 'New Delhi, India' },
          { lat: -33.8688, lon: 151.2093, name: 'Sydney, Australia' },
          { lat: 48.8566, lon: 2.3522, name: 'Paris, France' },
          { lat: 52.5200, lon: 13.4050, name: 'Berlin, Germany' },
          { lat: 55.7558, lon: 37.6176, name: 'Moscow, Russia' },
        ];
        
        // Filter fallback locations based on query
        const filtered = fallbackLocations.filter(loc => 
          loc.name.toLowerCase().includes(query.toLowerCase())
        );
        
        if (filtered.length > 0) {
          console.log('✅ Fallback cities found:', filtered.length);
          return filtered;
        }
      }
      
      console.log('❌ No results found');
      return [];
    }
  }

  // Weather code mapping for Tomorrow.io
  getWeatherInfo(weatherCode: number) {
    const code = Number(weatherCode);
    switch (code) {
      case 1000: return { main: 'Clear', description: 'Clear', icon: 'weather-sunny' };
      case 1100: return { main: 'Mostly Clear', description: 'Mostly Clear', icon: 'weather-partly-cloudy' };
      case 1101: return { main: 'Partly Cloudy', description: 'Partly Cloudy', icon: 'weather-partly-cloudy' };
      case 1102: return { main: 'Mostly Cloudy', description: 'Mostly Cloudy', icon: 'weather-cloudy' };
      case 1001: return { main: 'Cloudy', description: 'Cloudy', icon: 'weather-cloudy' };
      case 2000: return { main: 'Fog', description: 'Fog', icon: 'weather-fog' };
      case 2100: return { main: 'Light Fog', description: 'Light Fog', icon: 'weather-fog' };
      case 4000: return { main: 'Drizzle', description: 'Drizzle', icon: 'weather-rainy' };
      case 4001: return { main: 'Rain', description: 'Rain', icon: 'weather-rainy' };
      case 4200: return { main: 'Light Rain', description: 'Light Rain', icon: 'weather-partly-rainy' };
      case 4201: return { main: 'Heavy Rain', description: 'Heavy Rain', icon: 'weather-pouring' };
      case 5000: return { main: 'Snow', description: 'Snow', icon: 'weather-snowy' };
      case 5001: return { main: 'Flurries', description: 'Flurries', icon: 'weather-snowy' };
      case 5100: return { main: 'Light Snow', description: 'Light Snow', icon: 'weather-snowy-rainy' };
      case 5101: return { main: 'Heavy Snow', description: 'Heavy Snow', icon: 'weather-snowy-heavy' };
      case 6000: return { main: 'Freezing Drizzle', description: 'Freezing Drizzle', icon: 'weather-hail' };
      case 6001: return { main: 'Freezing Rain', description: 'Freezing Rain', icon: 'weather-hail' };
      case 6200: return { main: 'Light Freezing Rain', description: 'Light Freezing Rain', icon: 'weather-hail' };
      case 6201: return { main: 'Heavy Freezing Rain', description: 'Heavy Freezing Rain', icon: 'weather-hail' };
      case 7000: return { main: 'Ice Pellets', description: 'Ice Pellets', icon: 'weather-hail' };
      case 7101: return { main: 'Heavy Ice Pellets', description: 'Heavy Ice Pellets', icon: 'weather-hail' };
      case 7102: return { main: 'Light Ice Pellets', description: 'Light Ice Pellets', icon: 'weather-hail' };
      case 8000: return { main: 'Thunderstorm', description: 'Thunderstorm', icon: 'weather-lightning' };
      default: return { main: 'Unknown', description: 'Unknown', icon: 'help-circle-outline' };
    }
  }

  getWeatherIcon(weatherCode: number): string {
    return this.getWeatherInfo(weatherCode).icon;
  }

  getWeatherCondition(weatherCode: number): string {
    return this.getWeatherInfo(weatherCode).description;
  }

  // Transform Tomorrow.io API response to our WeatherData interface
  private transformTomorrowIoData(rawData: any, cityName: string): WeatherData {
    // Normalize Tomorrow.io responses to arrays: [{ time, values }]
    const normalize = () => {
      // Case A: Already shaped as { timelines: { hourly: [], daily: [] } }
      if (rawData?.timelines?.hourly || rawData?.timelines?.daily) {
        return {
          hourly: rawData.timelines.hourly || [],
          daily: rawData.timelines.daily || [],
        };
      }

      // Case B: Timelines API style: { data: { timelines: [ { timestep: '1h', intervals: [...] }, { timestep: '1d', intervals: [...] } ] } }
      const timelinesArr = rawData?.data?.timelines || rawData?.timelines || [];
      if (Array.isArray(timelinesArr) && timelinesArr.length) {
        const findByStep = (step: string) => timelinesArr.find((t: any) => (t.timestep || t.timeStep || '').toLowerCase() === step.toLowerCase());
        const h = findByStep('1h') || findByStep('hourly');
        const d = findByStep('1d') || findByStep('daily');
        const toEntries = (t: any) => (t?.intervals || []).map((it: any) => ({ time: it.startTime || it.time, values: it.values || {} }));
        return {
          hourly: h ? toEntries(h) : [],
          daily: d ? toEntries(d) : [],
        };
      }

      // Case C: Forecast endpoint variant: { forecast: { hourly: [...], daily: [...] } } or similar
      const forecastObj = rawData?.forecast || {};
      if (forecastObj?.hourly || forecastObj?.daily) {
        const adapt = (arr: any[]) => (arr || []).map((it: any) => ({ time: it.time || it.startTime, values: it.values || it }));
        return {
          hourly: adapt(forecastObj.hourly),
          daily: adapt(forecastObj.daily),
        };
      }

      // Fallback: empty
      return { hourly: [], daily: [] };
    };

    const { hourly: hourlyRaw, daily: dailyRaw } = normalize();

    // Current from first hourly entry
    const currentHourVals = hourlyRaw?.[0]?.values || {};
    const currentWeatherInfo = this.getWeatherInfo(currentHourVals.weatherCode || 1000);

    return {
      city: cityName,
      current: {
        temp: currentHourVals.temperature ?? 20,
        feels_like: currentHourVals.temperatureApparent ?? currentHourVals.temperature ?? 20,
        pressure: currentHourVals.pressureSeaLevel ?? currentHourVals.pressureSurfaceLevel ?? 1013,
        humidity: currentHourVals.humidity ?? 50,
        uvi: currentHourVals.uvIndex ?? 0,
        visibility: ((currentHourVals.visibility ?? 10) as number) * 1000, // km to m
        wind_speed: currentHourVals.windSpeed ?? 0,
        wind_deg: currentHourVals.windDirection ?? 0,
        weather: [{
          id: currentHourVals.weatherCode || 1000,
          main: currentWeatherInfo.main,
          description: currentWeatherInfo.description,
          icon: currentWeatherInfo.icon,
        }],
        sunrise: currentHourVals.sunriseTime ? new Date(currentHourVals.sunriseTime).getTime() / 1000 : Math.floor(Date.now() / 1000),
        sunset: currentHourVals.sunsetTime ? new Date(currentHourVals.sunsetTime).getTime() / 1000 : Math.floor(Date.now() / 1000),
        dt: Math.floor(Date.now() / 1000),
        // Extras
        dewPoint: currentHourVals.dewPoint ?? 0,
        windGust: currentHourVals.windGust ?? 0,
        cloudCover: currentHourVals.cloudCover ?? 0,
        precipitationProbability: currentHourVals.precipitationProbability ?? 0,
        precipitationType: currentHourVals.precipitationType ?? 0,
        uvHealthConcern: currentHourVals.uvHealthConcern ?? 0,
        thunderstormProbability: currentHourVals.thunderstormProbability ?? 0,
        heatStressIndex: currentHourVals.ezHeatStressIndex ?? 0,
      },
      hourly: (hourlyRaw || []).slice(0, 48).map((h: any) => {
        const vals = h.values || {};
        const info = this.getWeatherInfo(vals.weatherCode || 1000);
        return {
          dt: new Date(h.time).getTime() / 1000,
          temp: vals.temperature ?? 20,
          feels_like: vals.temperatureApparent ?? vals.temperature ?? 20,
          humidity: vals.humidity ?? 50,
          wind_speed: vals.windSpeed ?? 0,
          weather: [{ id: vals.weatherCode || 1000, main: info.main, description: info.description, icon: info.icon }],
          pop: ((vals.precipitationProbability ?? 0) as number) / 100,
        };
      }),
      // Map exactly 7 daily entries using robust Tomorrow.io fields
      daily: (dailyRaw || []).slice(0, 7).map((d: any) => {
        const vals = d.values || {};
        const info = this.getWeatherInfo(vals.weatherCode || 1000);
        const t = (num: any, def: number) => (typeof num === 'number' ? num : def);
        const tMax = t(vals.temperatureMax, t(vals.temperature, 20) + 3);
        const tMin = t(vals.temperatureMin, t(vals.temperature, 20) - 3);
        const base = Math.round(((tMax + tMin) / 2));
        return {
          dt: new Date(d.time).getTime() / 1000,
          temp: {
            day: base,
            min: tMin,
            max: tMax,
            night: t(vals.temperatureNight, base - 2),
            eve: t(vals.temperatureEvening, base + 1),
            morn: t(vals.temperatureMorning, base - 1),
          },
          feels_like: {
            day: t(vals.temperatureApparent, base),
            night: t(vals.temperatureApparentNight, base - 2),
            eve: t(vals.temperatureApparentEvening, base + 1),
            morn: t(vals.temperatureApparentMorning, base - 1),
          },
          weather: [{ id: vals.weatherCode || 1000, main: info.main, description: info.description, icon: info.icon }],
          sunrise: vals.sunriseTime ? new Date(vals.sunriseTime).getTime() / 1000 : Math.floor(Date.now() / 1000),
          sunset: vals.sunsetTime ? new Date(vals.sunsetTime).getTime() / 1000 : Math.floor(Date.now() / 1000),
          humidity: t(vals.humidity, 50),
          wind_speed: t(vals.windSpeed, 0),
          wind_deg: t(vals.windDirection, 0),
          uvi: t(vals.uvIndex, 0),
          pop: (t(vals.precipitationProbability, 0) as number) / 100,
        };
      }),
      alerts: [],
    };
  }

  // Mock data for development/demo purposes
  getMockWeatherData(): WeatherData {
    return {
      city: 'New York, US',
      current: {
        temp: 24,
        feels_like: 26,
        pressure: 1013,
        humidity: 65,
        uvi: 6,
        visibility: 10000,
        wind_speed: 12,
        wind_deg: 180,
        weather: [
          {
            id: 1000,
            main: 'Clear',
            description: 'Clear',
            icon: 'weather-sunny',
          },
        ],
        sunrise: 1642734000,
        sunset: 1642770000,
        dt: 1642752000,
      },
      hourly: Array.from({ length: 48 }, (_, i) => ({
        dt: Date.now() / 1000 + i * 3600,
        temp: 20 + Math.random() * 10,
        feels_like: 22 + Math.random() * 8,
        humidity: 60 + Math.random() * 30,
        wind_speed: 5 + Math.random() * 15,
        weather: [
          {
            id: 1000,
            main: 'Clear',
            description: 'Clear',
            icon: 'weather-sunny',
          },
        ],
        pop: Math.random() * 0.3, // 0-30% chance of precipitation
      })),
      daily: Array.from({ length: 8 }, (_, i) => ({
        dt: Date.now() / 1000 + i * 86400,
        temp: {
          day: 20 + Math.random() * 10,
          min: 15 + Math.random() * 5,
          max: 25 + Math.random() * 10,
          night: 18 + Math.random() * 6,
          eve: 22 + Math.random() * 8,
          morn: 16 + Math.random() * 7,
        },
        feels_like: {
          day: 22 + Math.random() * 8,
          night: 20 + Math.random() * 6,
          eve: 24 + Math.random() * 8,
          morn: 18 + Math.random() * 7,
        },
        weather: [
          {
            id: 1000,
            main: 'Clear',
            description: 'Clear',
            icon: 'weather-sunny',
          },
        ],
        sunrise: 1642734000,
        sunset: 1642770000,
        humidity: 60 + Math.random() * 20,
        wind_speed: 5 + Math.random() * 15,
        wind_deg: Math.random() * 360,
        uvi: Math.random() * 10,
        pop: Math.random() * 0.4, // 0-40% chance of precipitation
        rain: Math.random() > 0.7 ? Math.random() * 5 : undefined,
        snow: Math.random() > 0.9 ? Math.random() * 2 : undefined,
      })),
      alerts: [],
    };
  }
}

export const weatherService = new WeatherService();
