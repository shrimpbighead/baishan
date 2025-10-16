# 拜山轨迹记录与导航 App

一款专为山区拜山活动设计的移动应用，支持GPS轨迹记录、标记点管理、导航和数据导出等功能。

## 📱 主要功能

### 1. 轨迹记录
- ✅ 实时GPS定位（无需网络）
- ✅ 后台持续记录
- ✅ 支持暂停/继续/结束
- ✅ 记录经纬度、海拔、速度、方向等数据

### 2. 标记点管理
- ✅ 手动添加标记点
- ✅ 为标记点拍照并保存
- ✅ 添加文字备注
- ✅ 记录精确位置（经纬度+海拔）
- ✅ 编辑和删除标记点

### 3. 地图显示
- ✅ 基于高德地图SDK
- ✅ 实时显示轨迹折线
- ✅ 显示所有标记点
- ✅ 支持标准/卫星地图切换
- ✅ 支持离线地图

### 4. 导航功能
- ✅ 选择已有轨迹进行导航
- ✅ 显示当前位置到目标点的距离和方向
- ✅ 实时更新导航状态
- ✅ 偏离轨迹提醒

### 5. 数据导出
- ✅ CSV格式（表格查看）
- ✅ GPX格式（GPS标准格式）
- ✅ KML格式（Google Earth兼容）
- ✅ 支持单条或批量导出

### 6. 后台运行
- ✅ 屏幕关闭时继续记录
- ✅ 电量监控和提醒
- ✅ 省电模式优化
- ✅ 预估剩余记录时间

## 🚀 快速开始

### 环境要求

- Node.js >= 16
- React Native 0.72+
- Android SDK（Android开发）
- Xcode（iOS开发）

### 安装依赖

```bash
# 安装npm依赖
npm install

# iOS需要安装CocoaPods依赖
cd ios && pod install && cd ..
```

### 高德地图配置

1. 前往[高德开放平台](https://lbs.amap.com/)注册账号
2. 创建应用并获取API Key
3. 配置Android和iOS的API Key

#### Android配置

在 `android/app/src/main/AndroidManifest.xml` 中添加：

```xml
<application>
  ...
  <meta-data
    android:name="com.amap.api.v2.apikey"
    android:value="你的高德地图Android API Key"/>
</application>
```

#### iOS配置

在 `ios/你的项目名/AppDelegate.m` 中添加：

```objective-c
#import <AMapFoundationKit/AMapFoundationKit.h>

- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
  [AMapServices sharedServices].apiKey = @"你的高德地图iOS API Key";
  ...
}
```

### 运行应用

```bash
# Android
npm run android

# iOS
npm run ios
```

## 📖 使用指南

### 记录轨迹

1. 打开App，进入"记录"页面
2. 点击"开始记录"按钮
3. App会自动开始记录GPS轨迹
4. 在记录过程中可以：
   - 点击"暂停"按钮暂停记录
   - 点击"标记"按钮添加标记点
   - 点击"相机"按钮拍照并添加到标记点
5. 结束后点击"停止"按钮保存轨迹

### 查看轨迹

1. 进入"轨迹"页面
2. 查看所有已保存的轨迹
3. 点击任意轨迹查看详情
4. 在详情页可以：
   - 查看完整轨迹地图
   - 查看统计数据（距离、时间、速度等）
   - 查看所有标记点和照片
   - 使用该轨迹进行导航

### 导出数据

1. 在轨迹列表页点击"分享"图标
2. 选择导出格式（CSV/GPX/KML）
3. 文件会保存到设备的下载目录
4. 可以通过文件管理器访问导出的文件

### 导航

1. 在轨迹详情页点击"使用此轨迹导航"
2. 返回主页面开始导航
3. App会显示到下一个点的距离和方向
4. 到达某个点后自动切换到下一个点
5. 偏离轨迹时会收到提醒

### 设置

在"设置"页面可以配置：
- GPS记录间隔
- 最小记录距离
- 离线地图开关
- 屏幕常亮
- 电池优化选项

## 🏗️ 项目结构

```
baishang/
├── src/
│   ├── components/          # UI组件
│   │   └── MapView.tsx      # 地图组件
│   ├── screens/             # 页面组件
│   │   ├── HomeScreen.tsx   # 主页-轨迹记录
│   │   ├── TracksScreen.tsx # 轨迹列表
│   │   ├── TrackDetailScreen.tsx # 轨迹详情
│   │   └── SettingsScreen.tsx # 设置页面
│   ├── services/            # 服务模块
│   │   ├── LocationService.ts    # GPS定位服务
│   │   ├── TrackService.ts       # 轨迹管理服务
│   │   ├── MarkerService.ts      # 标记点服务
│   │   ├── NavigationService.ts  # 导航服务
│   │   ├── ExportService.ts      # 数据导出服务
│   │   ├── PermissionService.ts  # 权限管理
│   │   └── BatteryService.ts     # 电池管理
│   ├── types/               # TypeScript类型定义
│   │   └── index.ts
│   └── App.tsx              # 应用入口
├── android/                 # Android原生代码
├── ios/                     # iOS原生代码
├── package.json
├── tsconfig.json
└── README.md
```

## 🔧 核心技术

- **React Native** - 跨平台移动应用框架
- **TypeScript** - 类型安全
- **高德地图SDK** - 地图显示和定位
- **React Navigation** - 页面导航
- **AsyncStorage** - 本地数据存储
- **React Native Background Geolocation** - 后台定位

## 📊 数据格式

### CSV格式示例
```csv
类型,名称,经度,纬度,海拔(米),时间,速度(m/s),方向(度),描述
轨迹点,,116.404269,39.915196,50.5,2024-01-01T10:00:00Z,1.2,45,
标记点,坟墓位置,116.404269,39.915196,50.5,2024-01-01T10:00:00Z,,,重要位置
```

### GPX格式
标准的GPS交换格式，可导入到各种GPS设备和软件中。

### KML格式
Google Earth兼容格式，支持在Google Earth中查看。

## ⚠️ 注意事项

1. **权限要求**
   - 位置权限（前台和后台）
   - 相机权限
   - 存储权限

2. **电量消耗**
   - GPS持续定位会消耗较多电量
   - 建议携带充电宝
   - 启用电池优化功能

3. **数据备份**
   - 定期导出轨迹数据
   - 避免数据丢失

4. **网络要求**
   - 轨迹记录不需要网络
   - 地图显示需要网络（可使用离线地图）

## 🔐 隐私声明

- 所有位置数据仅存储在本地设备
- 不会上传到任何服务器
- 用户完全掌控自己的数据

## 📝 开发计划

- [ ] 支持多条轨迹合并
- [ ] 轨迹编辑功能
- [ ] 3D地形显示
- [ ] 轨迹分享功能
- [ ] 云端备份
- [ ] 社交功能

## 🤝 贡献

欢迎提交Issue和Pull Request！

## 📄 许可证

MIT License

## 📞 联系方式

如有问题或建议，请通过以下方式联系：
- 提交GitHub Issue
- 发送邮件至：support@example.com

---

**祝您拜山顺利！🏔️**

