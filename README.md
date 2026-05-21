# Voice Memo Waveform

React Native (Expo) 音量波形动画组件，参考 iPhone 语音备忘录。

## 效果

- 柱体高度 12dp ~ 58dp，随音量实时变化
- 相邻柱体边缘间距 6dp
- 圆角柱体，垂直居中
- 波形从右往左滚动，新柱体从右侧淡入
- 使用循环缓冲区管理数据，支持持续流式输入

## 快速开始

```bash
npm install
npx expo start         # 手机/模拟器
npx expo start --web   # 浏览器预览
```

## 组件用法

```tsx
import { LiveAudioWaveform } from './components/LiveAudioWaveform';

<LiveAudioWaveform
  amplitudes={[0.2, 0.5, 0.8, 0.3, ...]}  // 振幅数组 (0.0 ~ 1.0)
  minHeight={12}
  maxHeight={58}
  barGap={6}
  barWidth={3}
  barColor="#007AFF"
  backgroundColor="#F2F2F7"
/>
```

### Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `amplitudes` | `number[]` | `[]` | 振幅数据 (0.0~1.0) |
| `minHeight` | `number` | `12` | 柱体最小高度 (dp) |
| `maxHeight` | `number` | `58` | 柱体最大高度 (dp) |
| `barGap` | `number` | `6` | 柱体边缘间距 (dp) |
| `barWidth` | `number` | `3` | 柱体宽度 (dp) |
| `barColor` | `string` | `#007AFF` | 柱体颜色 |
| `backgroundColor` | `string` | `transparent` | 背景色 |
| `barBorderRadius` | `number` | `barWidth / 2` | 圆角半径 |

## 技术方案

- **自定义渲染**：不依赖第三方波形库，精确控制柱体高度、间距、圆角
- **三层动画**：容器滚动 (translateX) + 柱体高度 (spring/timing) + 新柱体淡入 (opacity)
- **循环缓冲区**：`processedCount` 增量处理，避免重复计算
- **平滑重居中**：滚动累积超阈值时，缓冲区数据右移 + scrollOffset 回调，视觉无跳变

## 项目结构

```
WaveformApp/
├── App.tsx                          # 演示页面
├── components/
│   └── LiveAudioWaveform.tsx        # 核心组件
├── plan.md                          # 开发计划
└── README.md
```
