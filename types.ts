
export interface SpectrumDataPoint {
  frequency: number;
  amplitude: number;
  zone: 'pest' | 'growth' | 'none';
}

export interface MetricData {
  label: string;
  value: string | number;
  trend?: number;
  unit?: string;
}

export interface Notification {
  id: string;
  icon: string;
  title: string;
  message: string;
  timestamp: string;
}

export interface NetworkStatus {
  active: boolean;
  online: number;
  offline: number;
}

export interface GroundingLink {
  uri: string;
  title: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isThinking?: boolean;
  links?: GroundingLink[];
}

export interface HistoricalMetric {
  date: string;
  humidity: number;
  windSpeed: number;
  pestActivity: number;
}
