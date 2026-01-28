
import { SpectrumDataPoint, Notification, HistoricalMetric } from './types';

export const COLORS = {
  primary: '#10b981', // emerald-500
  secondary: '#06b6d4', // cyan-500
  warning: '#f59e0b', // amber-500
  background: '#0a0e14',
  card: '#161b22',
  accent: '#238636',
};

export const MOCK_SPECTRUM_DATA: SpectrumDataPoint[] = [
  { frequency: 0, amplitude: 18, zone: 'none' },
  { frequency: 100, amplitude: 18, zone: 'pest' },
  { frequency: 200, amplitude: 22, zone: 'pest' },
  { frequency: 250, amplitude: 18, zone: 'pest' },
  { frequency: 300, amplitude: 45, zone: 'pest' },
  { frequency: 350, amplitude: 10, zone: 'growth' },
  { frequency: 400, amplitude: 25, zone: 'growth' },
  { frequency: 450, amplitude: 18, zone: 'growth' },
  { frequency: 500, amplitude: 24, zone: 'growth' },
  { frequency: 600, amplitude: 18, zone: 'none' },
];

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    icon: 'fa-list-check',
    title: 'New device deployed: Unit 148',
    message: 'Low wind in section B - check units',
    timestamp: '2m ago'
  },
  {
    id: '2',
    icon: 'fa-user-astronaut',
    title: 'Network Optimization',
    message: 'Pest activity low - last 24h',
    timestamp: '15m ago'
  }
];

export const MOCK_HISTORICAL_DATA: HistoricalMetric[] = [
  { date: '01 May', humidity: 72, windSpeed: 10.2, pestActivity: 15 },
  { date: '02 May', humidity: 75, windSpeed: 12.5, pestActivity: 22 },
  { date: '03 May', humidity: 68, windSpeed: 15.1, pestActivity: 18 },
  { date: '04 May', humidity: 65, windSpeed: 14.2, pestActivity: 12 },
  { date: '05 May', humidity: 70, windSpeed: 11.8, pestActivity: 25 },
  { date: '06 May', humidity: 82, windSpeed: 9.4, pestActivity: 35 },
  { date: '07 May', humidity: 78, windSpeed: 12.4, pestActivity: 28 },
];
