/**
 * GPS定位服务
 * 负责获取设备位置信息，支持后台运行
 */

import Geolocation from '@react-native-community/geolocation';
import BackgroundGeolocation from 'react-native-background-geolocation';
import { Location } from '../types';

class LocationService {
  private watchId: number | null = null;
  private isBackgroundEnabled: boolean = false;

  /**
   * 初始化定位服务
   */
  async initialize(): Promise<void> {
    // 配置后台定位
    await BackgroundGeolocation.ready({
      desiredAccuracy: BackgroundGeolocation.DESIRED_ACCURACY_HIGH,
      distanceFilter: 5, // 最小位移5米
      stopTimeout: 5,
      debug: false,
      logLevel: BackgroundGeolocation.LOG_LEVEL_VERBOSE,
      stopOnTerminate: false,
      startOnBoot: true,
      // Android配置
      notification: {
        title: '拜山轨迹记录',
        text: '正在记录您的行走轨迹',
      },
      // iOS配置
      activityType: BackgroundGeolocation.ACTIVITY_TYPE_FITNESS,
      pausesLocationUpdatesAutomatically: false,
      locationAuthorizationRequest: 'Always',
    });
  }

  /**
   * 获取当前位置（单次）
   */
  getCurrentLocation(): Promise<Location> {
    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        position => {
          resolve(this.formatLocation(position));
        },
        error => {
          console.error('获取位置失败:', error);
          reject(error);
        },
        {
          enableHighAccuracy: true,
          timeout: 20000,
          maximumAge: 0,
        }
      );
    });
  }

  /**
   * 开始监听位置变化
   */
  startWatching(
    onLocationUpdate: (location: Location) => void,
    options?: { interval?: number; minDistance?: number }
  ): void {
    const { interval = 1000, minDistance = 5 } = options || {};

    // 前台定位
    this.watchId = Geolocation.watchPosition(
      position => {
        onLocationUpdate(this.formatLocation(position));
      },
      error => {
        console.error('位置监听错误:', error);
      },
      {
        enableHighAccuracy: true,
        distanceFilter: minDistance,
        interval: interval,
        fastestInterval: interval / 2,
      }
    );
  }

  /**
   * 停止监听位置变化
   */
  stopWatching(): void {
    if (this.watchId !== null) {
      Geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
  }

  /**
   * 启动后台定位
   */
  async startBackgroundTracking(
    onLocationUpdate: (location: Location) => void
  ): Promise<void> {
    BackgroundGeolocation.onLocation(position => {
      onLocationUpdate({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        altitude: position.coords.altitude || 0,
        speed: position.coords.speed || 0,
        heading: position.coords.heading || 0,
        timestamp: position.timestamp,
        accuracy: position.coords.accuracy,
      });
    });

    BackgroundGeolocation.onMotionChange(event => {
      console.log('[运动状态变化]', event.isMoving);
    });

    await BackgroundGeolocation.start();
    this.isBackgroundEnabled = true;
  }

  /**
   * 停止后台定位
   */
  async stopBackgroundTracking(): Promise<void> {
    await BackgroundGeolocation.stop();
    this.isBackgroundEnabled = false;
  }

  /**
   * 格式化位置数据
   */
  private formatLocation(position: any): Location {
    return {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      altitude: position.coords.altitude || 0,
      speed: position.coords.speed || 0,
      heading: position.coords.heading || 0,
      timestamp: position.timestamp,
      accuracy: position.coords.accuracy,
    };
  }

  /**
   * 计算两点间距离（米）
   * 使用Haversine公式
   */
  calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371e3; // 地球半径（米）
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  /**
   * 计算方位角（度）
   */
  calculateBearing(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const y = Math.sin(Δλ) * Math.cos(φ2);
    const x =
      Math.cos(φ1) * Math.sin(φ2) -
      Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);

    const θ = Math.atan2(y, x);
    const bearing = ((θ * 180) / Math.PI + 360) % 360;

    return bearing;
  }

  /**
   * 检查是否正在后台运行
   */
  isBackgroundRunning(): boolean {
    return this.isBackgroundEnabled;
  }
}

export default new LocationService();


