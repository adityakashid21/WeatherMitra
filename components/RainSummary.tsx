import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { useWeather } from '../contexts/WeatherContext';
import CustomIcon from './CustomIcon';

interface RainWindow {
  start: number; // epoch sec
  end: number;   // epoch sec
  maxPop: number;
}

const formatTime = (timestamp: number) =>
  new Date(timestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });

export const RainSummary: React.FC = () => {
  const { theme } = useTheme();
  const { weatherData } = useWeather();

  const { nowPop, todayMaxPop, nextWindow } = useMemo(() => {
    const nowPop = weatherData?.current?.precipitationProbability ?? weatherData?.hourly?.[0]?.pop ?? 0;

    // Compute today's max pop from hourly entries up to midnight
    const startOfDay = weatherData?.current?.dt
      ? new Date(new Date(weatherData.current.dt * 1000).setHours(0, 0, 0, 0)).getTime() / 1000
      : Math.floor(Date.now() / 1000);
    const endOfDay = startOfDay + 86400;

    const todayHours = (weatherData?.hourly || []).filter(h => h.dt >= startOfDay && h.dt < endOfDay);
    const todayMaxPop = todayHours.reduce((m, h) => Math.max(m, h.pop ?? 0), 0);

    // Find next rain window: first contiguous block where pop >= 0.3
    let nextWindow: RainWindow | null = null;
    const threshold = 0.3; // 30%
    let blockStart: number | null = null;
    let blockMax = 0;

    for (const h of weatherData?.hourly || []) {
      const pop = h.pop ?? 0;
      if (pop >= threshold) {
        if (blockStart == null) blockStart = h.dt;
        blockMax = Math.max(blockMax, pop);
      } else if (blockStart != null) {
        // Block ends at this hour
        nextWindow = { start: blockStart, end: h.dt, maxPop: blockMax };
        break;
      }
    }
    // If threshold block continues till the end
    if (!nextWindow && blockStart != null) {
      const last = weatherData?.hourly?.[weatherData.hourly.length - 1];
      if (last) nextWindow = { start: blockStart, end: last.dt, maxPop: blockMax };
    }

    return { nowPop, todayMaxPop, nextWindow };
  }, [weatherData]);

  if (!weatherData) return null;

  return (
    <View style={[styles.card, { backgroundColor: theme.colors.surface }]}> 
      <View style={styles.row}>
        <View style={styles.rowLeft}>
          <CustomIcon name="weather-rainy" size={24} color={theme.colors.primary} />
          <Text style={[styles.title, { color: theme.colors.text }]}>Precipitation</Text>
        </View>
        <Text style={[styles.now, { color: theme.colors.primary }]}>{Math.round((nowPop || 0) * 100)}%</Text>
      </View>

      <View style={styles.metricsRow}>
        <View style={styles.metric}>
          <Text style={[styles.metricLabel, { color: theme.colors.textSecondary }]}>Today max</Text>
          <Text style={[styles.metricValue, { color: theme.colors.text }]}>{Math.round((todayMaxPop || 0) * 100)}%</Text>
        </View>
        <View style={styles.metric}>
          <Text style={[styles.metricLabel, { color: theme.colors.textSecondary }]}>Type</Text>
          <Text style={[styles.metricValue, { color: theme.colors.text }]}>{weatherData.daily?.[0]?.rain ? 'Rain' : weatherData.daily?.[0]?.snow ? 'Snow' : 'None'}</Text>
        </View>
      </View>

      {nextWindow ? (
        <View style={styles.window}>
          <Text style={[styles.windowText, { color: theme.colors.text }]}>
            Expected between {formatTime(nextWindow.start)} – {formatTime(nextWindow.end)}
          </Text>
          <Text style={[styles.windowSub, { color: theme.colors.textSecondary }]}>
            Peak probability ~ {Math.round(nextWindow.maxPop * 100)}%
          </Text>
        </View>
      ) : (
        <Text style={[styles.windowSub, { color: theme.colors.textSecondary }]}>No significant rain expected soon</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  now: {
    fontSize: 18,
    fontWeight: '700',
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 12,
  },
  metric: {
    flex: 1,
  },
  metricLabel: {
    fontSize: 12,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 4,
  },
  window: {
    marginTop: 12,
  },
  windowText: {
    fontSize: 14,
    fontWeight: '500',
  },
  windowSub: {
    fontSize: 12,
    marginTop: 4,
  },
});

export default RainSummary;
