/**
 * 轨迹管理服务
 * 负责轨迹的记录、存储、查询和管理
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Track, TrackPoint, Marker, RecordingState } from '../types';
import LocationService from './LocationService';

class TrackService {
  private currentTrack: Track | null = null;
  private recordingState: RecordingState = RecordingState.IDLE;
  private locationUpdateInterval: NodeJS.Timeout | null = null;

  /**
   * 开始新的轨迹记录
   */
  async startNewTrack(name?: string): Promise<Track> {
    const now = Date.now();
    
    this.currentTrack = {
      id: `track_${now}`,
      name: name || `轨迹 ${new Date().toLocaleString('zh-CN')}`,
      startTime: now,
      points: [],
      markers: [],
      distance: 0,
      duration: 0,
      isActive: true,
    };

    this.recordingState = RecordingState.RECORDING;

    // 启动后台定位
    await LocationService.startBackgroundTracking(location => {
      this.addTrackPoint(location);
    });

    return this.currentTrack;
  }

  /**
   * 添加轨迹点
   */
  addTrackPoint(location: any): void {
    if (!this.currentTrack || this.recordingState !== RecordingState.RECORDING) {
      return;
    }

    const trackPoint: TrackPoint = {
      id: `point_${Date.now()}_${Math.random()}`,
      latitude: location.latitude,
      longitude: location.longitude,
      altitude: location.altitude,
      speed: location.speed,
      heading: location.heading,
      timestamp: location.timestamp,
      accuracy: location.accuracy,
    };

    // 计算距离
    if (this.currentTrack.points.length > 0) {
      const lastPoint = this.currentTrack.points[this.currentTrack.points.length - 1];
      const distance = LocationService.calculateDistance(
        lastPoint.latitude,
        lastPoint.longitude,
        trackPoint.latitude,
        trackPoint.longitude
      );
      this.currentTrack.distance += distance;
    }

    this.currentTrack.points.push(trackPoint);
    this.currentTrack.duration = Date.now() - this.currentTrack.startTime;
  }

  /**
   * 暂停轨迹记录
   */
  pauseTracking(): void {
    if (this.recordingState === RecordingState.RECORDING) {
      this.recordingState = RecordingState.PAUSED;
      // 不停止定位服务，只是不再添加点
    }
  }

  /**
   * 继续轨迹记录
   */
  resumeTracking(): void {
    if (this.recordingState === RecordingState.PAUSED) {
      this.recordingState = RecordingState.RECORDING;
    }
  }

  /**
   * 结束并保存轨迹
   */
  async stopTracking(): Promise<Track | null> {
    if (!this.currentTrack) {
      return null;
    }

    this.currentTrack.endTime = Date.now();
    this.currentTrack.isActive = false;
    this.currentTrack.duration = this.currentTrack.endTime - this.currentTrack.startTime;

    // 停止后台定位
    await LocationService.stopBackgroundTracking();

    // 保存轨迹
    await this.saveTrack(this.currentTrack);

    const savedTrack = { ...this.currentTrack };
    this.currentTrack = null;
    this.recordingState = RecordingState.IDLE;

    return savedTrack;
  }

  /**
   * 添加标记点
   */
  async addMarker(marker: Omit<Marker, 'id'>): Promise<Marker> {
    const newMarker: Marker = {
      ...marker,
      id: `marker_${Date.now()}_${Math.random()}`,
    };

    if (this.currentTrack) {
      this.currentTrack.markers.push(newMarker);
    }

    return newMarker;
  }

  /**
   * 更新标记点
   */
  async updateMarker(markerId: string, updates: Partial<Marker>): Promise<void> {
    if (this.currentTrack) {
      const index = this.currentTrack.markers.findIndex(m => m.id === markerId);
      if (index !== -1) {
        this.currentTrack.markers[index] = {
          ...this.currentTrack.markers[index],
          ...updates,
        };
      }
    }
  }

  /**
   * 删除标记点
   */
  async deleteMarker(markerId: string): Promise<void> {
    if (this.currentTrack) {
      this.currentTrack.markers = this.currentTrack.markers.filter(
        m => m.id !== markerId
      );
    }
  }

  /**
   * 保存轨迹到本地存储
   */
  async saveTrack(track: Track): Promise<void> {
    try {
      const tracks = await this.getAllTracks();
      tracks.push(track);
      await AsyncStorage.setItem('tracks', JSON.stringify(tracks));
    } catch (error) {
      console.error('保存轨迹失败:', error);
      throw error;
    }
  }

  /**
   * 获取所有已保存的轨迹
   */
  async getAllTracks(): Promise<Track[]> {
    try {
      const tracksJson = await AsyncStorage.getItem('tracks');
      return tracksJson ? JSON.parse(tracksJson) : [];
    } catch (error) {
      console.error('获取轨迹失败:', error);
      return [];
    }
  }

  /**
   * 根据ID获取轨迹
   */
  async getTrackById(trackId: string): Promise<Track | null> {
    const tracks = await this.getAllTracks();
    return tracks.find(t => t.id === trackId) || null;
  }

  /**
   * 删除轨迹
   */
  async deleteTrack(trackId: string): Promise<void> {
    try {
      const tracks = await this.getAllTracks();
      const filteredTracks = tracks.filter(t => t.id !== trackId);
      await AsyncStorage.setItem('tracks', JSON.stringify(filteredTracks));
    } catch (error) {
      console.error('删除轨迹失败:', error);
      throw error;
    }
  }

  /**
   * 获取当前轨迹
   */
  getCurrentTrack(): Track | null {
    return this.currentTrack;
  }

  /**
   * 获取记录状态
   */
  getRecordingState(): RecordingState {
    return this.recordingState;
  }

  /**
   * 计算轨迹统计信息
   */
  getTrackStats(track: Track): {
    distance: number;
    duration: number;
    avgSpeed: number;
    maxAltitude: number;
    minAltitude: number;
    totalAscent: number;
    totalDescent: number;
  } {
    const points = track.points;
    
    if (points.length === 0) {
      return {
        distance: 0,
        duration: 0,
        avgSpeed: 0,
        maxAltitude: 0,
        minAltitude: 0,
        totalAscent: 0,
        totalDescent: 0,
      };
    }

    let maxAltitude = points[0].altitude;
    let minAltitude = points[0].altitude;
    let totalAscent = 0;
    let totalDescent = 0;

    for (let i = 1; i < points.length; i++) {
      const altitude = points[i].altitude;
      maxAltitude = Math.max(maxAltitude, altitude);
      minAltitude = Math.min(minAltitude, altitude);

      const altitudeDiff = altitude - points[i - 1].altitude;
      if (altitudeDiff > 0) {
        totalAscent += altitudeDiff;
      } else {
        totalDescent += Math.abs(altitudeDiff);
      }
    }

    const avgSpeed = track.duration > 0 ? (track.distance / (track.duration / 1000)) : 0;

    return {
      distance: track.distance,
      duration: track.duration,
      avgSpeed,
      maxAltitude,
      minAltitude,
      totalAscent,
      totalDescent,
    };
  }
}

export default new TrackService();

