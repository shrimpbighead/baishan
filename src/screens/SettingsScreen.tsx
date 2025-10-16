/**
 * 设置屏幕
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppSettings } from '../types';
import Icon from 'react-native-vector-icons/MaterialIcons';
import BatteryService from '../services/BatteryService';

const SettingsScreen: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>({
    recordInterval: 1000,
    minDistance: 5,
    useOfflineMap: false,
    keepScreenOn: false,
    batteryOptimization: true,
  });

  const [batteryLevel, setBatteryLevel] = useState(100);
  const [isCharging, setIsCharging] = useState(false);

  useEffect(() => {
    loadSettings();
    initializeBatteryMonitor();
  }, []);

  // 加载设置
  const loadSettings = async () => {
    try {
      const settingsJson = await AsyncStorage.getItem('app_settings');
      if (settingsJson) {
        setSettings(JSON.parse(settingsJson));
      }
    } catch (error) {
      console.error('加载设置失败:', error);
    }
  };

  // 保存设置
  const saveSettings = async (newSettings: AppSettings) => {
    try {
      await AsyncStorage.setItem('app_settings', JSON.stringify(newSettings));
      setSettings(newSettings);
      Alert.alert('成功', '设置已保存');
    } catch (error) {
      Alert.alert('错误', '保存设置失败');
    }
  };

  // 初始化电池监控
  const initializeBatteryMonitor = () => {
    BatteryService.initialize();
    BatteryService.watchBatteryLevel((level, charging) => {
      setBatteryLevel(level);
      setIsCharging(charging);
    });
  };

  // 更新设置项
  const updateSetting = <K extends keyof AppSettings>(
    key: K,
    value: AppSettings[K]
  ) => {
    const newSettings = { ...settings, [key]: value };
    saveSettings(newSettings);
  };

  // 清除所有数据
  const handleClearAllData = () => {
    Alert.alert(
      '警告',
      '确定要清除所有数据吗？这将删除所有轨迹和标记点，此操作不可恢复！',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.clear();
              Alert.alert('成功', '所有数据已清除');
            } catch (error) {
              Alert.alert('错误', '清除数据失败');
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* 电池状态 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>电池状态</Text>
        <View style={styles.batteryInfo}>
          <Icon
            name={isCharging ? 'battery-charging-full' : 'battery-std'}
            size={48}
            color={batteryLevel < 20 ? '#F44336' : '#4CAF50'}
          />
          <View style={styles.batteryText}>
            <Text style={styles.batteryLevel}>{batteryLevel}%</Text>
            <Text style={styles.batteryStatus}>
              {isCharging ? '充电中' : '未充电'}
            </Text>
            <Text style={styles.batteryEstimate}>
              预计可记录: {BatteryService.estimateRemainingTime()}分钟
            </Text>
          </View>
        </View>

        {/* 省电建议 */}
        {batteryLevel < 50 && (
          <View style={styles.tipsContainer}>
            <Text style={styles.tipsTitle}>省电建议：</Text>
            {BatteryService.getOptimizationTips().map((tip, index) => (
              <Text key={index} style={styles.tipText}>
                • {tip}
              </Text>
            ))}
          </View>
        )}
      </View>

      {/* GPS设置 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>GPS设置</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>记录间隔</Text>
            <Text style={styles.settingDescription}>
              GPS位置更新频率（毫秒）
            </Text>
          </View>
          <Text style={styles.settingValue}>{settings.recordInterval}ms</Text>
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>最小距离</Text>
            <Text style={styles.settingDescription}>
              记录轨迹点的最小距离（米）
            </Text>
          </View>
          <Text style={styles.settingValue}>{settings.minDistance}m</Text>
        </View>
      </View>

      {/* 地图设置 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>地图设置</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>使用离线地图</Text>
            <Text style={styles.settingDescription}>
              在无网络环境下使用离线地图
            </Text>
          </View>
          <Switch
            value={settings.useOfflineMap}
            onValueChange={(value) => updateSetting('useOfflineMap', value)}
          />
        </View>
      </View>

      {/* 电源管理 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>电源管理</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>保持屏幕常亮</Text>
            <Text style={styles.settingDescription}>
              记录时保持屏幕不熄灭
            </Text>
          </View>
          <Switch
            value={settings.keepScreenOn}
            onValueChange={(value) => updateSetting('keepScreenOn', value)}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>电池优化</Text>
            <Text style={styles.settingDescription}>
              低电量时自动降低记录频率
            </Text>
          </View>
          <Switch
            value={settings.batteryOptimization}
            onValueChange={(value) => updateSetting('batteryOptimization', value)}
          />
        </View>
      </View>

      {/* 关于 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>关于</Text>
        
        <View style={styles.aboutItem}>
          <Text style={styles.aboutLabel}>应用名称</Text>
          <Text style={styles.aboutValue}>拜山轨迹记录</Text>
        </View>

        <View style={styles.aboutItem}>
          <Text style={styles.aboutLabel}>版本号</Text>
          <Text style={styles.aboutValue}>1.0.0</Text>
        </View>

        <View style={styles.aboutItem}>
          <Text style={styles.aboutLabel}>支持格式</Text>
          <Text style={styles.aboutValue}>CSV, GPX, KML</Text>
        </View>
      </View>

      {/* 危险操作 */}
      <View style={styles.section}>
        <TouchableOpacity
          style={styles.dangerButton}
          onPress={handleClearAllData}
        >
          <Icon name="delete-forever" size={24} color="#fff" />
          <Text style={styles.dangerButtonText}>清除所有数据</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 10,
    padding: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  batteryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
  },
  batteryText: {
    marginLeft: 20,
  },
  batteryLevel: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  batteryStatus: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  batteryEstimate: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  tipsContainer: {
    marginTop: 15,
    padding: 12,
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#F57C00',
    marginBottom: 8,
  },
  tipText: {
    fontSize: 12,
    color: '#E65100',
    marginVertical: 2,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingInfo: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    color: '#333',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 12,
    color: '#999',
  },
  settingValue: {
    fontSize: 16,
    color: '#2196F3',
    fontWeight: 'bold',
  },
  aboutItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  aboutLabel: {
    fontSize: 14,
    color: '#666',
  },
  aboutValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  dangerButton: {
    backgroundColor: '#F44336',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 12,
    gap: 10,
  },
  dangerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default SettingsScreen;

