/**
 * 权限管理服务
 */

import { Platform, PermissionsAndroid, Alert } from 'react-native';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';

class PermissionService {
  /**
   * 请求位置权限
   */
  async requestLocationPermission(): Promise<boolean> {
    if (Platform.OS === 'ios') {
      const permission = PERMISSIONS.IOS.LOCATION_ALWAYS;
      const result = await request(permission);
      return result === RESULTS.GRANTED;
    } else {
      try {
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
          PermissionsAndroid.PERMISSIONS.ACCESS_BACKGROUND_LOCATION,
        ]);

        return (
          granted['android.permission.ACCESS_FINE_LOCATION'] ===
            PermissionsAndroid.RESULTS.GRANTED &&
          granted['android.permission.ACCESS_COARSE_LOCATION'] ===
            PermissionsAndroid.RESULTS.GRANTED
        );
      } catch (err) {
        console.error('请求位置权限失败:', err);
        return false;
      }
    }
  }

  /**
   * 请求相机权限
   */
  async requestCameraPermission(): Promise<boolean> {
    if (Platform.OS === 'ios') {
      const result = await request(PERMISSIONS.IOS.CAMERA);
      return result === RESULTS.GRANTED;
    } else {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.error('请求相机权限失败:', err);
        return false;
      }
    }
  }

  /**
   * 请求存储权限
   */
  async requestStoragePermission(): Promise<boolean> {
    if (Platform.OS === 'ios') {
      return true; // iOS不需要单独请求存储权限
    } else {
      try {
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        ]);

        return (
          granted['android.permission.READ_EXTERNAL_STORAGE'] ===
            PermissionsAndroid.RESULTS.GRANTED &&
          granted['android.permission.WRITE_EXTERNAL_STORAGE'] ===
            PermissionsAndroid.RESULTS.GRANTED
        );
      } catch (err) {
        console.error('请求存储权限失败:', err);
        return false;
      }
    }
  }

  /**
   * 请求所有必要权限
   */
  async requestAllPermissions(): Promise<boolean> {
    const locationGranted = await this.requestLocationPermission();
    if (!locationGranted) {
      Alert.alert('权限不足', '需要位置权限才能记录轨迹');
      return false;
    }

    const cameraGranted = await this.requestCameraPermission();
    const storageGranted = await this.requestStoragePermission();

    return locationGranted && cameraGranted && storageGranted;
  }

  /**
   * 检查权限状态
   */
  async checkLocationPermission(): Promise<boolean> {
    if (Platform.OS === 'ios') {
      const result = await check(PERMISSIONS.IOS.LOCATION_ALWAYS);
      return result === RESULTS.GRANTED;
    } else {
      const result = await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
      );
      return result;
    }
  }
}

export default new PermissionService();

