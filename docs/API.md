# API 文档

## 服务模块

### LocationService（定位服务）

负责GPS定位和位置计算。

#### 方法

##### `initialize(): Promise<void>`
初始化定位服务。

```typescript
await LocationService.initialize();
```

##### `getCurrentLocation(): Promise<Location>`
获取当前位置（单次）。

```typescript
const location = await LocationService.getCurrentLocation();
// location: { latitude, longitude, altitude, speed, heading, timestamp, accuracy }
```

##### `startWatching(onLocationUpdate, options?): void`
开始监听位置变化。

```typescript
LocationService.startWatching(
  (location) => {
    console.log('位置更新:', location);
  },
  {
    interval: 1000,      // 更新间隔（毫秒）
    minDistance: 5       // 最小距离（米）
  }
);
```

##### `stopWatching(): void`
停止监听位置变化。

```typescript
LocationService.stopWatching();
```

##### `startBackgroundTracking(onLocationUpdate): Promise<void>`
启动后台定位。

```typescript
await LocationService.startBackgroundTracking((location) => {
  console.log('后台位置更新:', location);
});
```

##### `stopBackgroundTracking(): Promise<void>`
停止后台定位。

```typescript
await LocationService.stopBackgroundTracking();
```

##### `calculateDistance(lat1, lon1, lat2, lon2): number`
计算两点间距离（米）。

```typescript
const distance = LocationService.calculateDistance(
  39.9, 116.4,  // 点1
  40.0, 116.5   // 点2
);
```

##### `calculateBearing(lat1, lon1, lat2, lon2): number`
计算方位角（度，0-360）。

```typescript
const bearing = LocationService.calculateBearing(
  39.9, 116.4,  // 起点
  40.0, 116.5   // 终点
);
```

---

### TrackService（轨迹服务）

负责轨迹的记录和管理。

#### 方法

##### `startNewTrack(name?): Promise<Track>`
开始新的轨迹记录。

```typescript
const track = await TrackService.startNewTrack('拜山轨迹');
```

##### `pauseTracking(): void`
暂停轨迹记录。

```typescript
TrackService.pauseTracking();
```

##### `resumeTracking(): void`
继续轨迹记录。

```typescript
TrackService.resumeTracking();
```

##### `stopTracking(): Promise<Track | null>`
停止并保存轨迹。

```typescript
const savedTrack = await TrackService.stopTracking();
```

##### `addMarker(marker): Promise<Marker>`
添加标记点到当前轨迹。

```typescript
const marker = await TrackService.addMarker({
  latitude: 39.9,
  longitude: 116.4,
  altitude: 50,
  timestamp: Date.now(),
  title: '祖坟位置',
  description: '主坟',
  photos: []
});
```

##### `getAllTracks(): Promise<Track[]>`
获取所有已保存的轨迹。

```typescript
const tracks = await TrackService.getAllTracks();
```

##### `getTrackById(trackId): Promise<Track | null>`
根据ID获取轨迹。

```typescript
const track = await TrackService.getTrackById('track_123456');
```

##### `deleteTrack(trackId): Promise<void>`
删除轨迹。

```typescript
await TrackService.deleteTrack('track_123456');
```

##### `getTrackStats(track): object`
获取轨迹统计信息。

```typescript
const stats = TrackService.getTrackStats(track);
// {
//   distance: 1000,       // 总距离（米）
//   duration: 3600000,    // 持续时间（毫秒）
//   avgSpeed: 0.28,       // 平均速度（米/秒）
//   maxAltitude: 100,     // 最高海拔
//   minAltitude: 50,      // 最低海拔
//   totalAscent: 50,      // 累计爬升
//   totalDescent: 30      // 累计下降
// }
```

---

### MarkerService（标记点服务）

负责标记点和照片管理。

#### 方法

##### `createMarker(title, description?, customLocation?): Promise<Marker>`
创建新标记点。

```typescript
const marker = await MarkerService.createMarker(
  '祖坟',
  '位于山腰处',
  { latitude: 39.9, longitude: 116.4, altitude: 50 }
);
```

##### `takePhoto(): Promise<string | null>`
拍摄照片。

```typescript
const photoUri = await MarkerService.takePhoto();
```

##### `pickPhoto(): Promise<string | null>`
从相册选择照片。

```typescript
const photoUri = await MarkerService.pickPhoto();
```

##### `addPhotoToMarker(marker, photoUri): Promise<Marker>`
添加照片到标记点。

```typescript
const updatedMarker = await MarkerService.addPhotoToMarker(marker, photoUri);
```

##### `removePhotoFromMarker(marker, photoUri): Promise<Marker>`
从标记点删除照片。

```typescript
const updatedMarker = await MarkerService.removePhotoFromMarker(marker, photoUri);
```

##### `formatMarkerInfo(marker): string`
格式化标记点信息为文本。

```typescript
const info = MarkerService.formatMarkerInfo(marker);
```

---

### NavigationService（导航服务）

负责轨迹导航功能。

#### 方法

##### `startNavigation(track, onUpdate): void`
开始导航。

```typescript
NavigationService.startNavigation(track, (state) => {
  console.log('导航状态:', state);
  // state: { isNavigating, targetTrack, currentPointIndex, distanceToNext, bearingToNext }
});
```

##### `stopNavigation(): void`
停止导航。

```typescript
NavigationService.stopNavigation();
```

##### `getNavigationState(): NavigationState`
获取当前导航状态。

```typescript
const state = NavigationService.getNavigationState();
```

##### `getProgress(): number`
获取导航进度（0-100）。

```typescript
const progress = NavigationService.getProgress();
```

##### `getRemainingDistance(): number`
获取剩余距离（米）。

```typescript
const remaining = NavigationService.getRemainingDistance();
```

##### `getDirectionText(bearing): string`
获取方向文字描述。

```typescript
const direction = NavigationService.getDirectionText(45);
// "东北"
```

##### `isOffTrack(currentLocation, maxDeviation?): boolean`
判断是否偏离轨迹。

```typescript
const offTrack = NavigationService.isOffTrack(currentLocation, 50);
```

---

### ExportService（导出服务）

负责数据导出功能。

#### 方法

##### `exportTrack(track, format): Promise<string>`
导出轨迹。

```typescript
const filePath = await ExportService.exportTrack(track, 'gpx');
// 返回文件路径
```

##### `exportToCSV(track): Promise<string>`
导出为CSV格式。

```typescript
const csv = await ExportService.exportToCSV(track);
```

##### `exportToGPX(track): Promise<string>`
导出为GPX格式。

```typescript
const gpx = await ExportService.exportToGPX(track);
```

##### `exportToKML(track): Promise<string>`
导出为KML格式。

```typescript
const kml = await ExportService.exportToKML(track);
```

##### `exportMultipleTracks(tracks, format): Promise<string[]>`
批量导出多条轨迹。

```typescript
const filePaths = await ExportService.exportMultipleTracks(tracks, 'gpx');
```

---

### PermissionService（权限服务）

负责权限管理。

#### 方法

##### `requestLocationPermission(): Promise<boolean>`
请求位置权限。

```typescript
const granted = await PermissionService.requestLocationPermission();
```

##### `requestCameraPermission(): Promise<boolean>`
请求相机权限。

```typescript
const granted = await PermissionService.requestCameraPermission();
```

##### `requestStoragePermission(): Promise<boolean>`
请求存储权限。

```typescript
const granted = await PermissionService.requestStoragePermission();
```

##### `requestAllPermissions(): Promise<boolean>`
请求所有必要权限。

```typescript
const allGranted = await PermissionService.requestAllPermissions();
```

---

### BatteryService（电池服务）

负责电量监控和优化。

#### 方法

##### `initialize(): void`
初始化电池监控。

```typescript
BatteryService.initialize();
```

##### `checkBatteryLevel(): Promise<number>`
检查电池电量。

```typescript
const level = await BatteryService.checkBatteryLevel();
```

##### `watchBatteryLevel(callback): void`
监听电池电量变化。

```typescript
BatteryService.watchBatteryLevel((level, isCharging) => {
  console.log(`电量: ${level}%, 充电中: ${isCharging}`);
});
```

##### `estimateRemainingTime(): number`
估算剩余记录时间（分钟）。

```typescript
const remainingMinutes = BatteryService.estimateRemainingTime();
```

##### `getOptimizationTips(): string[]`
获取电量优化建议。

```typescript
const tips = BatteryService.getOptimizationTips();
```

---

## 类型定义

### Location
```typescript
interface Location {
  latitude: number;
  longitude: number;
  altitude: number;
  speed: number;
  heading: number;
  timestamp: number;
  accuracy: number;
}
```

### Track
```typescript
interface Track {
  id: string;
  name: string;
  startTime: number;
  endTime?: number;
  points: TrackPoint[];
  markers: Marker[];
  distance: number;
  duration: number;
  isActive: boolean;
}
```

### Marker
```typescript
interface Marker {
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
```

### NavigationState
```typescript
interface NavigationState {
  isNavigating: boolean;
  targetTrack?: Track;
  currentPointIndex: number;
  distanceToNext: number;
  bearingToNext: number;
}
```

