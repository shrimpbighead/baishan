/**
 * 导航服务
 * 负责轨迹导航功能
 */

import { Track, NavigationState, Location } from '../types';
import LocationService from './LocationService';

class NavigationService {
  private navigationState: NavigationState = {
    isNavigating: false,
    currentPointIndex: 0,
    distanceToNext: 0,
    bearingToNext: 0,
  };

  private onNavigationUpdate?: (state: NavigationState) => void;

  /**
   * 开始导航
   */
  startNavigation(
    track: Track,
    onUpdate: (state: NavigationState) => void
  ): void {
    if (track.points.length === 0) {
      throw new Error('轨迹没有点数据');
    }

    this.navigationState = {
      isNavigating: true,
      targetTrack: track,
      currentPointIndex: 0,
      distanceToNext: 0,
      bearingToNext: 0,
    };

    this.onNavigationUpdate = onUpdate;

    // 开始监听位置更新
    LocationService.startWatching(location => {
      this.updateNavigation(location);
    });
  }

  /**
   * 停止导航
   */
  stopNavigation(): void {
    this.navigationState = {
      isNavigating: false,
      currentPointIndex: 0,
      distanceToNext: 0,
      bearingToNext: 0,
    };

    LocationService.stopWatching();
  }

  /**
   * 更新导航状态
   */
  private updateNavigation(currentLocation: Location): void {
    if (!this.navigationState.targetTrack || !this.navigationState.isNavigating) {
      return;
    }

    const track = this.navigationState.targetTrack;
    const targetPoint = track.points[this.navigationState.currentPointIndex];

    // 计算到目标点的距离和方向
    const distance = LocationService.calculateDistance(
      currentLocation.latitude,
      currentLocation.longitude,
      targetPoint.latitude,
      targetPoint.longitude
    );

    const bearing = LocationService.calculateBearing(
      currentLocation.latitude,
      currentLocation.longitude,
      targetPoint.latitude,
      targetPoint.longitude
    );

    this.navigationState.distanceToNext = distance;
    this.navigationState.bearingToNext = bearing;

    // 如果接近目标点（10米以内），切换到下一个点
    if (distance < 10 && this.navigationState.currentPointIndex < track.points.length - 1) {
      this.navigationState.currentPointIndex++;
    }

    // 通知更新
    if (this.onNavigationUpdate) {
      this.onNavigationUpdate({ ...this.navigationState });
    }
  }

  /**
   * 获取当前导航状态
   */
  getNavigationState(): NavigationState {
    return { ...this.navigationState };
  }

  /**
   * 获取导航进度百分比
   */
  getProgress(): number {
    if (!this.navigationState.targetTrack) {
      return 0;
    }

    const totalPoints = this.navigationState.targetTrack.points.length;
    const currentIndex = this.navigationState.currentPointIndex;

    return totalPoints > 0 ? (currentIndex / totalPoints) * 100 : 0;
  }

  /**
   * 获取剩余距离
   */
  getRemainingDistance(): number {
    if (!this.navigationState.targetTrack || !this.navigationState.isNavigating) {
      return 0;
    }

    const track = this.navigationState.targetTrack;
    let remainingDistance = this.navigationState.distanceToNext;

    // 计算剩余路径点之间的距离
    for (
      let i = this.navigationState.currentPointIndex;
      i < track.points.length - 1;
      i++
    ) {
      const p1 = track.points[i];
      const p2 = track.points[i + 1];
      remainingDistance += LocationService.calculateDistance(
        p1.latitude,
        p1.longitude,
        p2.latitude,
        p2.longitude
      );
    }

    return remainingDistance;
  }

  /**
   * 获取方向提示文字
   */
  getDirectionText(bearing: number): string {
    const directions = [
      '北', '东北', '东', '东南',
      '南', '西南', '西', '西北'
    ];
    
    const index = Math.round(bearing / 45) % 8;
    return directions[index];
  }

  /**
   * 查找最近的轨迹点
   */
  findNearestPoint(track: Track, location: Location): number {
    let minDistance = Infinity;
    let nearestIndex = 0;

    track.points.forEach((point, index) => {
      const distance = LocationService.calculateDistance(
        location.latitude,
        location.longitude,
        point.latitude,
        point.longitude
      );

      if (distance < minDistance) {
        minDistance = distance;
        nearestIndex = index;
      }
    });

    return nearestIndex;
  }

  /**
   * 判断是否偏离轨迹
   */
  isOffTrack(currentLocation: Location, maxDeviation: number = 50): boolean {
    if (!this.navigationState.targetTrack) {
      return false;
    }

    const nearestIndex = this.findNearestPoint(
      this.navigationState.targetTrack,
      currentLocation
    );

    const nearestPoint = this.navigationState.targetTrack.points[nearestIndex];
    const distance = LocationService.calculateDistance(
      currentLocation.latitude,
      currentLocation.longitude,
      nearestPoint.latitude,
      nearestPoint.longitude
    );

    return distance > maxDeviation;
  }
}

export default new NavigationService();

