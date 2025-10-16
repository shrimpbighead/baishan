/**
 * 轨迹列表屏幕
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import TrackService from '../services/TrackService';
import ExportService from '../services/ExportService';
import { Track } from '../types';
import Icon from 'react-native-vector-icons/MaterialIcons';

const TracksScreen: React.FC = () => {
  const [tracks, setTracks] = useState<Track[]>([]);
  const navigation = useNavigation();

  useEffect(() => {
    loadTracks();
    
    // 监听屏幕焦点，刷新列表
    const unsubscribe = navigation.addListener('focus', () => {
      loadTracks();
    });

    return unsubscribe;
  }, [navigation]);

  // 加载轨迹列表
  const loadTracks = async () => {
    const allTracks = await TrackService.getAllTracks();
    setTracks(allTracks.sort((a, b) => b.startTime - a.startTime));
  };

  // 删除轨迹
  const handleDeleteTrack = (trackId: string) => {
    Alert.alert(
      '确认删除',
      '确定要删除这条轨迹吗？此操作不可恢复。',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: async () => {
            await TrackService.deleteTrack(trackId);
            loadTracks();
            Alert.alert('成功', '轨迹已删除');
          },
        },
      ]
    );
  };

  // 导出轨迹
  const handleExportTrack = (track: Track) => {
    Alert.alert(
      '导出轨迹',
      '选择导出格式',
      [
        {
          text: 'CSV',
          onPress: async () => {
            try {
              const filePath = await ExportService.exportTrack(track, 'csv');
              Alert.alert('成功', `文件已保存至:\n${filePath}`);
            } catch (error) {
              Alert.alert('错误', '导出失败');
            }
          },
        },
        {
          text: 'GPX',
          onPress: async () => {
            try {
              const filePath = await ExportService.exportTrack(track, 'gpx');
              Alert.alert('成功', `文件已保存至:\n${filePath}`);
            } catch (error) {
              Alert.alert('错误', '导出失败');
            }
          },
        },
        {
          text: 'KML',
          onPress: async () => {
            try {
              const filePath = await ExportService.exportTrack(track, 'kml');
              Alert.alert('成功', `文件已保存至:\n${filePath}`);
            } catch (error) {
              Alert.alert('错误', '导出失败');
            }
          },
        },
        { text: '取消', style: 'cancel' },
      ]
    );
  };

  // 查看轨迹详情
  const handleViewTrack = (track: Track) => {
    navigation.navigate('TrackDetail' as never, { track } as never);
  };

  // 格式化日期
  const formatDate = (timestamp: number): string => {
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

  // 格式化时间
  const formatDuration = (milliseconds: number): string => {
    const seconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}小时${minutes}分钟`;
    }
    return `${minutes}分钟`;
  };

  // 渲染轨迹项
  const renderTrackItem = ({ item }: { item: Track }) => {
    const stats = TrackService.getTrackStats(item);

    return (
      <TouchableOpacity
        style={styles.trackItem}
        onPress={() => handleViewTrack(item)}
      >
        <View style={styles.trackHeader}>
          <Text style={styles.trackName}>{item.name}</Text>
          <View style={styles.trackActions}>
            <TouchableOpacity
              onPress={() => handleExportTrack(item)}
              style={styles.actionButton}
            >
              <Icon name="share" size={24} color="#2196F3" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleDeleteTrack(item.id)}
              style={styles.actionButton}
            >
              <Icon name="delete" size={24} color="#F44336" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.trackInfo}>
          <View style={styles.infoRow}>
            <Icon name="schedule" size={16} color="#666" />
            <Text style={styles.infoText}>{formatDate(item.startTime)}</Text>
          </View>
          <View style={styles.infoRow}>
            <Icon name="straighten" size={16} color="#666" />
            <Text style={styles.infoText}>
              距离: {formatDistance(stats.distance)}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Icon name="timer" size={16} color="#666" />
            <Text style={styles.infoText}>
              时长: {formatDuration(stats.duration)}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Icon name="place" size={16} color="#666" />
            <Text style={styles.infoText}>
              标记点: {item.markers.length}个
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={tracks}
        renderItem={renderTrackItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="explore-off" size={64} color="#ccc" />
            <Text style={styles.emptyText}>暂无轨迹记录</Text>
            <Text style={styles.emptyHint}>
              点击主页面的"开始记录"按钮开始记录轨迹
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  listContainer: {
    padding: 15,
  },
  trackItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  trackHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  trackName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  trackActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    padding: 5,
  },
  trackInfo: {
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
    marginTop: 16,
  },
  emptyHint: {
    fontSize: 14,
    color: '#ccc',
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});

export default TracksScreen;

