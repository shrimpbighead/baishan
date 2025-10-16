// 类型定义文件

export interface Location {
  latitude: number;
  longitude: number;
  altitude: number;
  speed: number;
  heading: number;
  timestamp: number;
  accuracy: number;
}

export interface TrackPoint extends Location {
  id: string;
}

export interface Marker {
  id: string;
  latitude: number;
  longitude: number;
  altitude: number;
  timestamp: number;
  title: string;
  description?: string;
  photos?: string[];
  icon?: string;
}

export interface Track {
  id: string;
  name: string;
  startTime: number;
  endTime?: number;
  points: TrackPoint[];
  markers: Marker[];
  distance: number; // 总距离（米）
  duration: number; // 持续时间（秒）
  isActive: boolean;
}

export interface NavigationState {
  isNavigating: boolean;
  targetTrack?: Track;
  currentPointIndex: number;
  distanceToNext: number;
  bearingToNext: number;
}

export enum RecordingState {
  IDLE = 'idle',
  RECORDING = 'recording',
  PAUSED = 'paused',
}

export interface AppState {
  recordingState: RecordingState;
  currentTrack?: Track;
  savedTracks: Track[];
  navigation: NavigationState;
  settings: AppSettings;
}

export interface AppSettings {
  recordInterval: number; // GPS记录间隔（毫秒）
  minDistance: number; // 最小记录距离（米）
  useOfflineMap: boolean;
  keepScreenOn: boolean;
  batteryOptimization: boolean;
}


