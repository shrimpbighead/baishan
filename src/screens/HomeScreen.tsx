/**
 * 主屏幕 - 轨迹记录
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import MapViewComponent from '../components/MapView';
import TrackService from '../services/TrackService';
import LocationService from '../services/LocationService';
import MarkerService from '../services/MarkerService';
import PermissionService from '../services/PermissionService';
import { Track, Location, RecordingState, Marker } from '../types';
import Icon from 'react-native-vector-icons/MaterialIcons';

const HomeScreen: React.FC = () => {
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [recordingState, setRecordingState] = useState<RecordingState>(
    RecordingState.IDLE
  );
  const [stats, setStats] = useState({
    distance: 0,
    duration: 0,
    speed: 0,
  });

  useEffect(() => {
    initializeApp();
    return () => {
      LocationService.stopWatching();
    };
  }, []);

  // 初始化应用
  const initializeApp = async () => {
    // 请求权限
    const hasPermissions = await PermissionService.requestAllPermissions();
    if (!hasPermissions) {
      Alert.alert('错误', '缺少必要权限，应用无法正常工作');
      return;
    }

    // 初始化定位服务
    await LocationService.initialize();

    // 获取当前位置
    try {
      const location = await LocationService.getCurrentLocation();
      setCurrentLocation(location);
    } catch (error) {
      console.error('获取位置失败:', error);
    }
  };

  // 开始记录
  const handleStartRecording = async () => {
    try {
      const track = await TrackService.startNewTrack();
      setCurrentTrack(track);
      setRecordingState(RecordingState.RECORDING);

      // 开始监听位置更新
      LocationService.startWatching(location => {
        setCurrentLocation(location);
        updateStats();
      });
    } catch (error) {
      Alert.alert('错误', '开始记录失败');
      console.error(error);
    }
  };

  // 暂停记录
  const handlePauseRecording = () => {
    TrackService.pauseTracking();
    setRecordingState(RecordingState.PAUSED);
  };

  // 继续记录
  const handleResumeRecording = () => {
    TrackService.resumeTracking();
    setRecordingState(RecordingState.RECORDING);
  };

  // 停止记录
  const handleStopRecording = async () => {
    Alert.alert(
      '确认',
      '确定要停止记录吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '停止',
          onPress: async () => {
            const savedTrack = await TrackService.stopTracking();
            setCurrentTrack(null);
            setRecordingState(RecordingState.IDLE);
            setStats({ distance: 0, duration: 0, speed: 0 });
            
            if (savedTrack) {
              Alert.alert('成功', '轨迹已保存');
            }
          },
        },
      ]
    );
  };

  // 添加标记点
  const handleAddMarker = async () => {
    if (!currentLocation) {
      Alert.alert('错误', '无法获取当前位置');
      return;
    }

    Alert.prompt(
      '添加标记点',
      '请输入标记点名称',
      async (text) => {
        if (text) {
          const marker = await MarkerService.createMarker(
            text,
            '',
            currentLocation
          );
          await TrackService.addMarker(marker);
          Alert.alert('成功', '标记点已添加');
        }
      }
    );
  };

  // 拍照并添加到标记点
  const handleTakePhoto = async () => {
    const hasPermission = await PermissionService.requestCameraPermission();
    if (!hasPermission) {
      Alert.alert('错误', '没有相机权限');
      return;
    }

    const photoUri = await MarkerService.takePhoto();
    if (photoUri && currentLocation) {
      Alert.prompt(
        '保存照片',
        '请输入标记点名称',
        async (text) => {
          if (text) {
            let marker = await MarkerService.createMarker(
              text,
              '带照片的标记点',
              currentLocation
            );
            marker = await MarkerService.addPhotoToMarker(marker, photoUri);
            await TrackService.addMarker(marker);
            Alert.alert('成功', '照片已保存到标记点');
          }
        }
      );
    }
  };

  // 更新统计信息
  const updateStats = () => {
    const track = TrackService.getCurrentTrack();
    if (track) {
      setStats({
        distance: track.distance,
        duration: track.duration,
        speed: currentLocation?.speed || 0,
      });
    }
  };

  // 格式化时间
  const formatDuration = (milliseconds: number): string => {
    const seconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // 格式化距离
  const formatDistance = (meters: number): string => {
    if (meters < 1000) {
      return `${meters.toFixed(0)}米`;
    }
    return `${(meters / 1000).toFixed(2)}公里`;
  };

  return (
    <View style={styles.container}>
      {/* 地图 */}
      <MapViewComponent
        track={currentTrack || undefined}
        currentLocation={currentLocation || undefined}
        followUser={recordingState === RecordingState.RECORDING}
      />

      {/* 统计信息面板 */}
      <View style={styles.statsPanel}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>距离</Text>
          <Text style={styles.statValue}>{formatDistance(stats.distance)}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>时间</Text>
          <Text style={styles.statValue}>{formatDuration(stats.duration)}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>速度</Text>
          <Text style={styles.statValue}>
            {(stats.speed * 3.6).toFixed(1)} km/h
          </Text>
        </View>
      </View>

      {/* 控制按钮 */}
      <View style={styles.controlPanel}>
        {recordingState === RecordingState.IDLE && (
          <TouchableOpacity
            style={[styles.button, styles.startButton]}
            onPress={handleStartRecording}
          >
            <Icon name="play-arrow" size={30} color="#fff" />
            <Text style={styles.buttonText}>开始记录</Text>
          </TouchableOpacity>
        )}

        {recordingState === RecordingState.RECORDING && (
          <>
            <TouchableOpacity
              style={[styles.button, styles.pauseButton]}
              onPress={handlePauseRecording}
            >
              <Icon name="pause" size={30} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.markerButton]}
              onPress={handleAddMarker}
            >
              <Icon name="place" size={30} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.cameraButton]}
              onPress={handleTakePhoto}
            >
              <Icon name="camera-alt" size={30} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.stopButton]}
              onPress={handleStopRecording}
            >
              <Icon name="stop" size={30} color="#fff" />
            </TouchableOpacity>
          </>
        )}

        {recordingState === RecordingState.PAUSED && (
          <>
            <TouchableOpacity
              style={[styles.button, styles.resumeButton]}
              onPress={handleResumeRecording}
            >
              <Icon name="play-arrow" size={30} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.stopButton]}
              onPress={handleStopRecording}
            >
              <Icon name="stop" size={30} color="#fff" />
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* 位置信息 */}
      {currentLocation && (
        <View style={styles.locationInfo}>
          <Text style={styles.locationText}>
            经度: {currentLocation.longitude.toFixed(6)}
          </Text>
          <Text style={styles.locationText}>
            纬度: {currentLocation.latitude.toFixed(6)}
          </Text>
          <Text style={styles.locationText}>
            海拔: {currentLocation.altitude.toFixed(1)}米
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  statsPanel: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-around',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  controlPanel: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 15,
  },
  button: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  startButton: {
    backgroundColor: '#4CAF50',
    width: 120,
    flexDirection: 'row',
    gap: 8,
  },
  pauseButton: {
    backgroundColor: '#FF9800',
  },
  resumeButton: {
    backgroundColor: '#4CAF50',
  },
  stopButton: {
    backgroundColor: '#F44336',
  },
  markerButton: {
    backgroundColor: '#2196F3',
  },
  cameraButton: {
    backgroundColor: '#9C27B0',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  locationInfo: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 10,
    borderRadius: 8,
  },
  locationText: {
    color: '#fff',
    fontSize: 12,
    marginVertical: 2,
  },
});

export default HomeScreen;

