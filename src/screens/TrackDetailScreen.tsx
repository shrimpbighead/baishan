/**
 * 轨迹详情屏幕
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import MapViewComponent from '../components/MapView';
import NavigationService from '../services/NavigationService';
import TrackService from '../services/TrackService';
import { Track } from '../types';
import Icon from 'react-native-vector-icons/MaterialIcons';

interface TrackDetailScreenProps {
  route: {
    params: {
      track: Track;
    };
  };
  navigation: any;
}

const TrackDetailScreen: React.FC<TrackDetailScreenProps> = ({ route, navigation }) => {
  const { track } = route.params;
  const [selectedMarkerIndex, setSelectedMarkerIndex] = useState<number | null>(null);
  const stats = TrackService.getTrackStats(track);

  // 开始导航
  const handleStartNavigation = () => {
    try {
      NavigationService.startNavigation(track, (state) => {
        // 导航状态更新回调
        console.log('导航更新:', state);
      });
      
      Alert.alert('成功', '导航已开始');
      navigation.goBack();
    } catch (error: any) {
      Alert.alert('错误', error.message);
    }
  };

  // 格式化时间
  const formatTime = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleString('zh-CN');
  };

  // 格式化距离
  const formatDistance = (meters: number): string => {
    if (meters < 1000) {
      return `${meters.toFixed(0)}米`;
    }
    return `${(meters / 1000).toFixed(2)}公里`;
  };

  // 格式化时长
  const formatDuration = (milliseconds: number): string => {
    const seconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}小时${minutes}分钟${secs}秒`;
    }
    return `${minutes}分钟${secs}秒`;
  };

  return (
    <View style={styles.container}>
      {/* 地图 */}
      <View style={styles.mapContainer}>
        <MapViewComponent
          track={track}
          showTrack={true}
          followUser={false}
          onMarkerPress={(marker) => {
            const index = track.markers.findIndex(m => m.id === marker.id);
            setSelectedMarkerIndex(index);
          }}
        />
      </View>

      {/* 详情面板 */}
      <ScrollView style={styles.detailsContainer}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{track.name}</Text>
          <Text style={styles.sectionSubtitle}>
            {formatTime(track.startTime)}
          </Text>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Icon name="straighten" size={24} color="#2196F3" />
            <Text style={styles.statLabel}>距离</Text>
            <Text style={styles.statValue}>{formatDistance(stats.distance)}</Text>
          </View>
          <View style={styles.statBox}>
            <Icon name="timer" size={24} color="#4CAF50" />
            <Text style={styles.statLabel}>时长</Text>
            <Text style={styles.statValue}>{formatDuration(stats.duration)}</Text>
          </View>
          <View style={styles.statBox}>
            <Icon name="speed" size={24} color="#FF9800" />
            <Text style={styles.statLabel}>平均速度</Text>
            <Text style={styles.statValue}>
              {(stats.avgSpeed * 3.6).toFixed(1)} km/h
            </Text>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Icon name="terrain" size={24} color="#9C27B0" />
            <Text style={styles.statLabel}>最高海拔</Text>
            <Text style={styles.statValue}>{stats.maxAltitude.toFixed(0)}米</Text>
          </View>
          <View style={styles.statBox}>
            <Icon name="arrow-upward" size={24} color="#F44336" />
            <Text style={styles.statLabel}>累计爬升</Text>
            <Text style={styles.statValue}>{stats.totalAscent.toFixed(0)}米</Text>
          </View>
          <View style={styles.statBox}>
            <Icon name="arrow-downward" size={24} color="#00BCD4" />
            <Text style={styles.statLabel}>累计下降</Text>
            <Text style={styles.statValue}>{stats.totalDescent.toFixed(0)}米</Text>
          </View>
        </View>

        {/* 标记点列表 */}
        {track.markers.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>标记点 ({track.markers.length})</Text>
            {track.markers.map((marker, index) => (
              <TouchableOpacity
                key={marker.id}
                style={[
                  styles.markerItem,
                  selectedMarkerIndex === index && styles.markerItemSelected,
                ]}
                onPress={() => setSelectedMarkerIndex(index)}
              >
                <Icon name="place" size={24} color="#F44336" />
                <View style={styles.markerInfo}>
                  <Text style={styles.markerTitle}>{marker.title}</Text>
                  {marker.description && (
                    <Text style={styles.markerDescription}>{marker.description}</Text>
                  )}
                  <Text style={styles.markerCoords}>
                    {marker.latitude.toFixed(6)}, {marker.longitude.toFixed(6)} | 
                    海拔: {marker.altitude.toFixed(1)}米
                  </Text>
                  <Text style={styles.markerTime}>{formatTime(marker.timestamp)}</Text>
                  {marker.photos && marker.photos.length > 0 && (
                    <View style={styles.photoContainer}>
                      {marker.photos.map((photo, photoIndex) => (
                        <Image
                          key={photoIndex}
                          source={{ uri: photo }}
                          style={styles.photo}
                        />
                      ))}
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* 导航按钮 */}
        <TouchableOpacity
          style={styles.navigationButton}
          onPress={handleStartNavigation}
        >
          <Icon name="navigation" size={24} color="#fff" />
          <Text style={styles.navigationButtonText}>使用此轨迹导航</Text>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  mapContainer: {
    height: 250,
  },
  detailsContainer: {
    flex: 1,
  },
  section: {
    backgroundColor: '#fff',
    padding: 15,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  statsGrid: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 10,
    marginTop: 1,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    padding: 10,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 3,
  },
  markerItem: {
    flexDirection: 'row',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    alignItems: 'flex-start',
  },
  markerItemSelected: {
    backgroundColor: '#E3F2FD',
  },
  markerInfo: {
    flex: 1,
    marginLeft: 12,
  },
  markerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  markerDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  markerCoords: {
    fontSize: 12,
    color: '#999',
    marginBottom: 2,
  },
  markerTime: {
    fontSize: 12,
    color: '#999',
  },
  photoContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    gap: 8,
  },
  photo: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  navigationButton: {
    backgroundColor: '#2196F3',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    margin: 15,
    borderRadius: 12,
    gap: 10,
  },
  navigationButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default TrackDetailScreen;

