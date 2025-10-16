# 安装与配置指南

## 📋 前置要求

### 系统要求
- macOS（用于iOS开发）
- Windows/Linux/macOS（用于Android开发）

### 软件要求
- Node.js 16.0 或更高版本
- npm 或 yarn
- React Native CLI
- Android Studio（Android开发）
- Xcode 12+（iOS开发）

## 🔧 详细安装步骤

### 1. 克隆或下载项目

```bash
cd baishang
```

### 2. 安装依赖

```bash
# 使用npm
npm install

# 或使用yarn
yarn install
```

### 3. 配置高德地图

#### 3.1 注册高德开放平台账号

1. 访问 https://lbs.amap.com/
2. 注册并登录账号
3. 进入"应用管理" -> "我的应用"
4. 点击"创建新应用"

#### 3.2 获取API Key

**Android平台：**
1. 在应用中添加新Key
2. 选择平台：Android
3. 输入PackageName：`com.baishangtracker`
4. 输入SHA1值（调试版本的SHA1）

获取SHA1的方法：
```bash
# Windows
cd android
gradlew signingReport

# macOS/Linux
cd android
./gradlew signingReport
```

找到 `Variant: debug` 下的 SHA1 值并填入。

**iOS平台：**
1. 在应用中添加新Key
2. 选择平台：iOS
3. 输入Bundle ID：`com.baishangtracker`

#### 3.3 配置API Key

**Android配置：**

打开 `android/app/src/main/AndroidManifest.xml`，找到以下行：

```xml
<meta-data
    android:name="com.amap.api.v2.apikey"
    android:value="请替换为你的高德地图Android API Key"/>
```

将 `请替换为你的高德地图Android API Key` 替换为实际的Key。

**iOS配置：**

方法1：修改Info.plist
打开 `ios/BaiShangTracker/Info.plist`，找到：

```xml
<key>AMapApiKey</key>
<string>请替换为你的高德地图iOS API Key</string>
```

替换为实际的Key。

方法2：在AppDelegate中配置
打开 `ios/BaiShangTracker/AppDelegate.m`：

```objective-c
#import <AMapFoundationKit/AMapFoundationKit.h>

- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
  [AMapServices sharedServices].apiKey = @"你的iOS API Key";
  // ... 其他代码
}
```

### 4. iOS专属配置

```bash
cd ios
pod install
cd ..
```

如果遇到问题，尝试：
```bash
cd ios
pod deintegrate
pod install
cd ..
```

### 5. Android专属配置

确保已安装Android SDK，并配置了环境变量：
- `ANDROID_HOME` 指向Android SDK路径
- 将 `platform-tools` 添加到PATH

检查配置：
```bash
adb version
```

### 6. 运行应用

#### Android
```bash
# 启动Metro服务器
npm start

# 在另一个终端运行Android
npm run android
```

或直接：
```bash
npx react-native run-android
```

#### iOS
```bash
# 启动Metro服务器
npm start

# 在另一个终端运行iOS
npm run ios
```

或在Xcode中打开 `ios/BaiShangTracker.xcworkspace` 并运行。

## 🛠️ 常见问题

### 问题1：Metro服务器端口被占用

```bash
# 杀死占用8081端口的进程
# Windows
netstat -ano | findstr :8081
taskkill /PID <进程ID> /F

# macOS/Linux
lsof -ti:8081 | xargs kill
```

### 问题2：Android编译失败

```bash
cd android
./gradlew clean
cd ..
npm run android
```

### 问题3：iOS CocoaPods安装失败

```bash
# 更新CocoaPods
sudo gem install cocoapods

# 清理缓存
cd ios
pod cache clean --all
rm -rf Pods
rm Podfile.lock
pod install
cd ..
```

### 问题4：权限问题

确保在设备设置中授予应用以下权限：
- 位置权限（始终允许）
- 相机权限
- 存储权限

### 问题5：高德地图显示空白

检查：
1. API Key是否正确配置
2. PackageName/Bundle ID是否匹配
3. 是否有网络连接（首次加载地图需要）

## 📱 真机测试

### Android真机测试

1. 启用开发者选项和USB调试
2. 连接设备
3. 运行 `adb devices` 确认设备已连接
4. 运行 `npm run android`

### iOS真机测试

1. 在Xcode中配置开发者证书
2. 选择真机设备
3. 点击运行按钮

## 🔐 权限配置

### Android权限（AndroidManifest.xml）

已配置的权限：
- `ACCESS_FINE_LOCATION` - 精确位置
- `ACCESS_COARSE_LOCATION` - 粗略位置
- `ACCESS_BACKGROUND_LOCATION` - 后台位置
- `CAMERA` - 相机
- `READ_EXTERNAL_STORAGE` - 读取存储
- `WRITE_EXTERNAL_STORAGE` - 写入存储
- `WAKE_LOCK` - 保持唤醒
- `FOREGROUND_SERVICE` - 前台服务

### iOS权限（Info.plist）

已配置的权限说明：
- 位置权限（使用时/始终）
- 相机权限
- 相册权限
- 运动数据权限

## 📦 打包发布

### Android打包

1. 生成签名密钥：
```bash
keytool -genkeypair -v -storetype PKCS12 -keystore baishang-release.keystore -alias baishang -keyalg RSA -keysize 2048 -validity 10000
```

2. 配置 `android/gradle.properties`：
```
MYAPP_RELEASE_STORE_FILE=baishang-release.keystore
MYAPP_RELEASE_KEY_ALIAS=baishang
MYAPP_RELEASE_STORE_PASSWORD=***
MYAPP_RELEASE_KEY_PASSWORD=***
```

3. 打包：
```bash
cd android
./gradlew assembleRelease
```

APK位置：`android/app/build/outputs/apk/release/app-release.apk`

### iOS打包

1. 在Xcode中选择 Product -> Archive
2. 上传到App Store 或导出IPA文件

## 🔍 调试工具

### React Native Debugger
```bash
npm install -g react-native-debugger
```

### Flipper
下载安装：https://fbflipper.com/

## 📞 获取帮助

如遇到问题：
1. 查看React Native官方文档
2. 查看高德地图开发文档
3. 提交GitHub Issue
4. 联系技术支持

## ✅ 验证安装

运行以下命令验证环境：

```bash
# 检查Node版本
node --version

# 检查React Native环境
npx react-native doctor

# Android
adb devices

# iOS
xcodebuild -version
```

全部检查通过后即可开始开发！

