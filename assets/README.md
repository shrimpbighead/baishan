# 资源文件说明

本目录存放应用所需的图片、图标等资源文件。

## 需要添加的资源

### 应用图标
- `icon.png` - 应用图标（1024x1024）
- `splash.png` - 启动画面

### 地图标记图标
- `marker-red.png` - 标记点图标（红色）
- `location-blue.png` - 当前位置图标（蓝色）

## 图标要求

### 应用图标
- 尺寸：1024x1024px
- 格式：PNG
- 背景：不透明
- 内容：清晰的应用标识

### 标记图标
- 尺寸：48x48px 或 64x64px
- 格式：PNG
- 背景：透明
- 颜色：
  - 标记点：红色 (#F44336)
  - 当前位置：蓝色 (#2196F3)

## 生成图标

可以使用以下工具生成不同尺寸的图标：

- [App Icon Generator](https://appicon.co/)
- [Android Asset Studio](https://romannurik.github.io/AndroidAssetStudio/)
- [iOS App Icon Generator](https://www.appicon.build/)

## 目录结构

```
assets/
├── README.md
├── icon.png               # 应用图标
├── splash.png            # 启动画面
├── marker-red.png        # 红色标记
└── location-blue.png     # 蓝色定位点
```

## 注意事项

1. 所有图标应使用PNG格式
2. 保持图标简洁清晰
3. 使用合适的DPI（建议@3x）
4. 遵循Material Design / iOS设计规范

