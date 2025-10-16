# 项目总览

## 📁 完整项目结构

```
baishang/
│
├── 📱 应用代码
│   └── src/
│       ├── components/              # UI组件
│       │   └── MapView.tsx         # 地图显示组件
│       │
│       ├── screens/                 # 页面组件
│       │   ├── HomeScreen.tsx      # 主页-轨迹记录
│       │   ├── TracksScreen.tsx    # 轨迹列表页
│       │   ├── TrackDetailScreen.tsx  # 轨迹详情页
│       │   └── SettingsScreen.tsx  # 设置页面
│       │
│       ├── services/                # 服务模块（核心业务逻辑）
│       │   ├── LocationService.ts   # GPS定位服务
│       │   ├── TrackService.ts      # 轨迹管理服务
│       │   ├── MarkerService.ts     # 标记点服务
│       │   ├── NavigationService.ts # 导航服务
│       │   ├── ExportService.ts     # 数据导出服务
│       │   ├── PermissionService.ts # 权限管理服务
│       │   └── BatteryService.ts    # 电池管理服务
│       │
│       ├── types/                   # TypeScript类型定义
│       │   └── index.ts
│       │
│       └── App.tsx                  # 应用入口
│
├── 📱 平台特定代码
│   ├── android/                     # Android原生代码
│   │   └── app/src/main/
│   │       └── AndroidManifest.xml # Android配置文件
│   │
│   └── ios/                         # iOS原生代码
│       └── BaiShangTracker/
│           └── Info.plist          # iOS配置文件
│
├── 📖 文档
│   ├── README.md                    # 项目说明
│   ├── INSTALLATION.md              # 安装指南
│   ├── USER_MANUAL.md               # 用户手册
│   ├── CHANGELOG.md                 # 更新日志
│   ├── CONTRIBUTING.md              # 贡献指南
│   ├── LICENSE                      # 许可证
│   ├── PROJECT_OVERVIEW.md          # 项目总览（本文件）
│   └── docs/
│       ├── API.md                   # API文档
│       └── ARCHITECTURE.md          # 架构设计文档
│
├── 🎨 资源文件
│   └── assets/
│       ├── README.md                # 资源说明
│       ├── icon.png                 # 应用图标（需添加）
│       ├── splash.png               # 启动画面（需添加）
│       ├── marker-red.png           # 红色标记（需添加）
│       └── location-blue.png        # 蓝色定位点（需添加）
│
├── ⚙️ 配置文件
│   ├── package.json                 # 项目依赖
│   ├── tsconfig.json                # TypeScript配置
│   ├── babel.config.js              # Babel配置
│   ├── .eslintrc.js                 # ESLint配置
│   ├── .prettierrc.js               # Prettier配置
│   ├── .gitignore                   # Git忽略文件
│   ├── app.json                     # 应用配置
│   └── index.js                     # 入口文件
│
└── 📦 依赖和构建
    └── node_modules/                # npm依赖包
```

## 🎯 核心功能模块

### 1. GPS轨迹记录
- **实现文件**: `src/services/LocationService.ts`
- **页面**: `src/screens/HomeScreen.tsx`
- **功能**: 实时GPS定位、轨迹点记录、后台运行

### 2. 标记点管理
- **实现文件**: `src/services/MarkerService.ts`
- **功能**: 创建标记点、拍照、位置绑定

### 3. 地图显示
- **实现文件**: `src/components/MapView.tsx`
- **SDK**: 高德地图 React Native SDK
- **功能**: 显示轨迹、标记点、实时位置

### 4. 轨迹管理
- **实现文件**: `src/services/TrackService.ts`
- **页面**: `src/screens/TracksScreen.tsx`
- **功能**: 保存、查询、删除轨迹

### 5. 导航功能
- **实现文件**: `src/services/NavigationService.ts`
- **页面**: `src/screens/TrackDetailScreen.tsx`
- **功能**: 轨迹跟随、方向指示、偏离提醒

### 6. 数据导出
- **实现文件**: `src/services/ExportService.ts`
- **格式**: CSV、GPX、KML
- **功能**: 单条/批量导出、文件保存

### 7. 后台运行
- **实现文件**: `src/services/LocationService.ts`
- **依赖**: react-native-background-geolocation
- **功能**: 屏幕关闭时继续记录

### 8. 电量优化
- **实现文件**: `src/services/BatteryService.ts`
- **页面**: `src/screens/SettingsScreen.tsx`
- **功能**: 电量监控、优化建议、省电模式

## 📊 数据模型

### Location（位置点）
```typescript
{
  latitude: number,      // 纬度
  longitude: number,     // 经度
  altitude: number,      // 海拔
  speed: number,         // 速度
  heading: number,       // 方向
  timestamp: number,     // 时间戳
  accuracy: number       // 精度
}
```

### Track（轨迹）
```typescript
{
  id: string,           // 唯一ID
  name: string,         // 名称
  startTime: number,    // 开始时间
  endTime?: number,     // 结束时间
  points: TrackPoint[], // 轨迹点数组
  markers: Marker[],    // 标记点数组
  distance: number,     // 总距离（米）
  duration: number,     // 持续时间（毫秒）
  isActive: boolean     // 是否正在记录
}
```

### Marker（标记点）
```typescript
{
  id: string,           // 唯一ID
  latitude: number,     // 纬度
  longitude: number,    // 经度
  altitude: number,     // 海拔
  timestamp: number,    // 时间戳
  title: string,        // 标题
  description?: string, // 描述
  photos?: string[]     // 照片URI数组
}
```

## 🔌 技术栈

### 前端框架
- **React Native 0.72** - 跨平台移动应用框架
- **TypeScript** - 类型安全的JavaScript
- **React Navigation** - 页面导航

### 地图服务
- **高德地图SDK** - 地图显示和定位
- **react-native-amap3d** - React Native封装

### 核心库
- **@react-native-community/geolocation** - GPS定位
- **react-native-background-geolocation** - 后台定位
- **react-native-fs** - 文件系统
- **react-native-image-picker** - 相机/相册
- **@react-native-async-storage/async-storage** - 本地存储

### UI组件
- **react-native-paper** - Material Design组件
- **react-native-vector-icons** - 图标库
- **react-native-modal** - 模态框

### 开发工具
- **ESLint** - 代码检查
- **Prettier** - 代码格式化
- **Jest** - 单元测试

## 🚀 快速开始

### 1. 安装依赖
```bash
npm install
```

### 2. 配置高德地图
- 获取API Key（见INSTALLATION.md）
- 配置AndroidManifest.xml和Info.plist

### 3. 运行应用
```bash
# Android
npm run android

# iOS
npm run ios
```

### 4. 开发调试
```bash
# 启动Metro服务器
npm start

# 清除缓存
npm start --reset-cache
```

## 📚 文档导航

### 新用户
1. 阅读 [README.md](README.md) - 了解项目概况
2. 阅读 [INSTALLATION.md](INSTALLATION.md) - 安装配置
3. 阅读 [USER_MANUAL.md](USER_MANUAL.md) - 使用指南

### 开发者
1. 阅读 [ARCHITECTURE.md](docs/ARCHITECTURE.md) - 架构设计
2. 阅读 [API.md](docs/API.md) - API文档
3. 阅读 [CONTRIBUTING.md](CONTRIBUTING.md) - 贡献指南

## 🔑 关键文件说明

### 配置文件
| 文件 | 说明 |
|------|------|
| `package.json` | 项目依赖和脚本 |
| `tsconfig.json` | TypeScript编译配置 |
| `babel.config.js` | Babel转译配置 |
| `.eslintrc.js` | 代码检查规则 |
| `app.json` | 应用元信息 |

### 平台配置
| 文件 | 说明 |
|------|------|
| `android/app/src/main/AndroidManifest.xml` | Android权限和配置 |
| `ios/BaiShangTracker/Info.plist` | iOS权限和配置 |

### 核心代码
| 文件 | 说明 |
|------|------|
| `src/App.tsx` | 应用入口和路由 |
| `src/services/LocationService.ts` | GPS核心逻辑 |
| `src/services/TrackService.ts` | 轨迹管理核心逻辑 |
| `src/screens/HomeScreen.tsx` | 主界面 |

## 🛠️ 开发工作流

### 添加新功能
1. 创建功能分支
2. 实现Service层逻辑
3. 实现UI层界面
4. 添加类型定义
5. 编写测试
6. 更新文档

### 修复Bug
1. 创建修复分支
2. 定位问题
3. 编写测试用例
4. 修复代码
5. 验证测试通过
6. 提交PR

### 发布版本
1. 更新版本号
2. 更新CHANGELOG.md
3. 打包构建
4. 测试验证
5. 发布上线

## ❓ 常见问题

### 编译问题
- 清除缓存：`npm start --reset-cache`
- 清除Android：`cd android && ./gradlew clean`
- 清除iOS：删除`ios/Pods`文件夹

### 地图不显示
- 检查API Key配置
- 检查网络连接
- 检查权限授予

### GPS不准确
- 等待GPS稳定
- 到空旷处测试
- 检查手机GPS功能

## 📞 获取帮助

- 📖 查看文档目录
- 🐛 提交Issue
- 💬 社区讨论
- 📧 邮件支持: support@example.com

## 🎉 项目特色

- ✅ **完全离线** - GPS记录不需要网络
- ✅ **高精度** - 支持亚米级定位
- ✅ **后台运行** - 屏幕关闭也能记录
- ✅ **多格式导出** - CSV/GPX/KML
- ✅ **照片绑定** - 标记点可关联照片
- ✅ **电量优化** - 智能省电模式
- ✅ **隐私安全** - 所有数据本地存储
- ✅ **开源免费** - MIT许可证

---

**开始您的拜山轨迹记录之旅！** 🏔️

