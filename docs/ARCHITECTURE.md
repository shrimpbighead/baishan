# 架构设计文档

## 总体架构

```
┌─────────────────────────────────────────┐
│            UI Layer (React)              │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐ │
│  │  Home   │  │ Tracks  │  │Settings │ │
│  └─────────┘  └─────────┘  └─────────┘ │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│         Service Layer (业务逻辑)         │
│  ┌──────────────┐  ┌──────────────┐    │
│  │Location      │  │Track         │    │
│  │Service       │  │Service       │    │
│  └──────────────┘  └──────────────┘    │
│  ┌──────────────┐  ┌──────────────┐    │
│  │Marker        │  │Navigation    │    │
│  │Service       │  │Service       │    │
│  └──────────────┘  └──────────────┘    │
│  ┌──────────────┐  ┌──────────────┐    │
│  │Export        │  │Permission    │    │
│  │Service       │  │Service       │    │
│  └──────────────┘  └──────────────┘    │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│     Platform Layer (原生能力)            │
│  ┌──────────┐  ┌──────────┐  ┌────────┐│
│  │  GPS     │  │  Camera  │  │ Storage││
│  └──────────┘  └──────────┘  └────────┘│
│  ┌──────────┐  ┌──────────┐            │
│  │  AMap    │  │AsyncStore│            │
│  └──────────┘  └──────────┘            │
└─────────────────────────────────────────┘
```

## 分层设计

### 1. UI层（Presentation Layer）

**职责：**
- 渲染用户界面
- 处理用户交互
- 显示数据和状态

**主要组件：**
- `HomeScreen` - 主页面，轨迹记录
- `TracksScreen` - 轨迹列表
- `TrackDetailScreen` - 轨迹详情
- `SettingsScreen` - 设置页面
- `MapView` - 地图组件

**技术栈：**
- React Native
- React Hooks
- React Navigation

### 2. 服务层（Service Layer）

**职责：**
- 封装业务逻辑
- 提供统一的API接口
- 管理数据状态

**核心服务：**

#### LocationService
- GPS定位
- 位置监听
- 后台定位
- 距离/方位计算

#### TrackService
- 轨迹记录
- 数据存储
- 轨迹管理
- 统计分析

#### MarkerService
- 标记点创建
- 照片管理
- 位置绑定

#### NavigationService
- 轨迹导航
- 路线跟随
- 偏离检测

#### ExportService
- CSV导出
- GPX导出
- KML导出

#### PermissionService
- 权限请求
- 权限检查

#### BatteryService
- 电量监控
- 优化建议

### 3. 平台层（Platform Layer）

**职责：**
- 访问原生功能
- 第三方SDK集成
- 设备能力调用

**主要模块：**
- GPS模块（Geolocation）
- 高德地图SDK
- 相机（Camera）
- 文件系统（RNFS）
- 本地存储（AsyncStorage）

## 数据流

### 轨迹记录流程

```
用户点击开始
    ↓
UI层调用TrackService.startNewTrack()
    ↓
TrackService创建新轨迹对象
    ↓
TrackService调用LocationService.startBackgroundTracking()
    ↓
LocationService启动GPS监听
    ↓
GPS位置更新
    ↓
LocationService回调位置数据
    ↓
TrackService添加轨迹点
    ↓
UI层更新显示
```

### 数据导出流程

```
用户选择导出格式
    ↓
UI层调用ExportService.exportTrack()
    ↓
ExportService生成对应格式数据
    ↓
调用RNFS保存文件
    ↓
返回文件路径
    ↓
UI层显示成功提示
```

## 状态管理

### 本地状态（useState）
- UI组件内部状态
- 临时数据

### 全局状态（Service单例）
- 当前轨迹
- 记录状态
- 导航状态

### 持久化状态（AsyncStorage）
- 已保存的轨迹
- 应用设置
- 用户偏好

## 设计模式

### 1. 单例模式（Singleton）
所有Service都是单例，保证全局唯一实例。

```typescript
class LocationService {
  private static instance: LocationService;
  
  private constructor() {}
  
  static getInstance(): LocationService {
    if (!this.instance) {
      this.instance = new LocationService();
    }
    return this.instance;
  }
}

export default new LocationService();
```

### 2. 观察者模式（Observer）
位置更新使用回调机制。

```typescript
LocationService.startWatching((location) => {
  // 位置更新时调用
});
```

### 3. 策略模式（Strategy）
不同的导出格式使用不同的策略。

```typescript
switch (format) {
  case 'csv': return exportToCSV();
  case 'gpx': return exportToGPX();
  case 'kml': return exportToKML();
}
```

## 错误处理

### 分层错误处理

1. **Service层**
   - 捕获异常
   - 记录日志
   - 抛出业务错误

2. **UI层**
   - 捕获Service错误
   - 显示用户友好提示
   - 提供重试选项

### 错误类型

- `PermissionError` - 权限错误
- `LocationError` - 定位错误
- `StorageError` - 存储错误
- `ExportError` - 导出错误

## 性能优化

### 1. 组件优化
- 使用`React.memo`避免不必要的重渲染
- 使用`useMemo`缓存计算结果
- 使用`useCallback`缓存回调函数

### 2. 数据优化
- 轨迹点抽样（大量数据时）
- 分页加载轨迹列表
- 图片压缩

### 3. 后台优化
- 降低GPS更新频率
- 电池优化模式
- 智能唤醒策略

## 安全性

### 1. 数据安全
- 所有数据本地存储
- 不上传到云端
- 用户完全控制

### 2. 权限管理
- 最小权限原则
- 运行时权限请求
- 权限状态检查

### 3. 隐私保护
- 不收集个人信息
- 位置数据仅用于功能
- 照片仅保存在本地

## 可扩展性

### 1. 模块化设计
每个功能独立成Service，易于维护和扩展。

### 2. 接口抽象
Service提供统一接口，实现可替换。

### 3. 插件化
未来可支持第三方插件扩展功能。

## 测试策略

### 1. 单元测试
- Service层方法测试
- 工具函数测试
- 数据计算测试

### 2. 集成测试
- 服务间交互测试
- 数据流测试

### 3. E2E测试
- 关键流程测试
- 用户场景测试

## 部署架构

```
开发环境
  ↓ (npm run android/ios)
真机调试
  ↓ (测试通过)
打包构建
  ↓
发布
  ├─ Android: Google Play / APK
  └─ iOS: App Store / TestFlight
```

## 技术债务

### 当前已知问题
- 缺少离线地图下载功能
- 缺少轨迹编辑功能
- 缺少云端备份

### 未来优化方向
- 引入状态管理库（Redux/MobX）
- 实现代码分割
- 性能监控
- 崩溃上报

## 依赖关系

```
UI层依赖
  └─ Service层
      └─ Platform层

原则：
- 上层可以依赖下层
- 下层不能依赖上层
- 同层之间可以相互调用
```

## 版本控制

- 主分支：`main`
- 开发分支：`develop`
- 功能分支：`feature/*`
- 修复分支：`fix/*`
- 发布分支：`release/*`

