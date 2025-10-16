/**
 * 标记点管理服务
 * 负责标记点的创建、编辑、删除和照片管理
 */

import { Marker } from '../types';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import RNFS from 'react-native-fs';
import LocationService from './LocationService';

class MarkerService {
  /**
   * 创建新标记点
   */
  async createMarker(
    title: string,
    description?: string,
    customLocation?: { latitude: number; longitude: number; altitude: number }
  ): Promise<Marker> {
    let location = customLocation;

    if (!location) {
      // 使用当前位置
      const currentLocation = await LocationService.getCurrentLocation();
      location = {
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        altitude: currentLocation.altitude,
      };
    }

    const marker: Marker = {
      id: `marker_${Date.now()}_${Math.random()}`,
      latitude: location.latitude,
      longitude: location.longitude,
      altitude: location.altitude,
      timestamp: Date.now(),
      title,
      description,
      photos: [],
    };

    return marker;
  }

  /**
   * 拍摄照片
   */
  async takePhoto(): Promise<string | null> {
    try {
      const result = await launchCamera({
        mediaType: 'photo',
        quality: 0.8,
        saveToPhotos: true,
        includeBase64: false,
      });

      if (result.didCancel || !result.assets || result.assets.length === 0) {
        return null;
      }

      const photo = result.assets[0];
      return photo.uri || null;
    } catch (error) {
      console.error('拍照失败:', error);
      return null;
    }
  }

  /**
   * 从相册选择照片
   */
  async pickPhoto(): Promise<string | null> {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.8,
        selectionLimit: 1,
      });

      if (result.didCancel || !result.assets || result.assets.length === 0) {
        return null;
      }

      const photo = result.assets[0];
      return photo.uri || null;
    } catch (error) {
      console.error('选择照片失败:', error);
      return null;
    }
  }

  /**
   * 添加照片到标记点
   */
  async addPhotoToMarker(marker: Marker, photoUri: string): Promise<Marker> {
    // 复制照片到应用目录
    const fileName = `marker_${marker.id}_${Date.now()}.jpg`;
    const destPath = `${RNFS.DocumentDirectoryPath}/photos/${fileName}`;

    try {
      // 确保目录存在
      await RNFS.mkdir(`${RNFS.DocumentDirectoryPath}/photos`);
      
      // 复制文件
      await RNFS.copyFile(photoUri, destPath);

      if (!marker.photos) {
        marker.photos = [];
      }
      marker.photos.push(destPath);

      return marker;
    } catch (error) {
      console.error('保存照片失败:', error);
      throw error;
    }
  }

  /**
   * 从标记点删除照片
   */
  async removePhotoFromMarker(marker: Marker, photoUri: string): Promise<Marker> {
    try {
      // 删除文件
      await RNFS.unlink(photoUri);

      // 从数组中移除
      if (marker.photos) {
        marker.photos = marker.photos.filter(p => p !== photoUri);
      }

      return marker;
    } catch (error) {
      console.error('删除照片失败:', error);
      throw error;
    }
  }

  /**
   * 格式化标记点信息
   */
  formatMarkerInfo(marker: Marker): string {
    const lat = marker.latitude.toFixed(6);
    const lon = marker.longitude.toFixed(6);
    const alt = marker.altitude.toFixed(1);
    const time = new Date(marker.timestamp).toLocaleString('zh-CN');

    return `
标题: ${marker.title}
${marker.description ? `描述: ${marker.description}\n` : ''}经度: ${lon}
纬度: ${lat}
海拔: ${alt}米
时间: ${time}
照片数量: ${marker.photos?.length || 0}
    `.trim();
  }

  /**
   * 计算标记点之间的距离
   */
  calculateDistanceBetweenMarkers(marker1: Marker, marker2: Marker): number {
    return LocationService.calculateDistance(
      marker1.latitude,
      marker1.longitude,
      marker2.latitude,
      marker2.longitude
    );
  }
}

export default new MarkerService();

