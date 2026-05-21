import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { LiveAudioWaveform } from './components/LiveAudioWaveform';

export default function App() {
  const [amplitudes, setAmplitudes] = useState<number[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startDemo = useCallback(() => {
    if (intervalRef.current) return;
    setIsPlaying(true);
    setAmplitudes([]);

    intervalRef.current = setInterval(() => {
      const base = 0.1 + Math.random() * 0.5;
      const spike = Math.random() > 0.85 ? Math.random() * 0.4 : 0;
      const amp = Math.min(1, base + spike);
      setAmplitudes((prev) => [...prev, amp]);
    }, 100);
  }, []);

  const stopDemo = useCallback(() => {
    setIsPlaying(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.container}>
        <Text style={styles.title}>Voice Memo Waveform</Text>
        <Text style={styles.subtitle}>参考 iPhone 语音备忘录动画</Text>

        <View style={styles.waveformContainer}>
          <LiveAudioWaveform
            amplitudes={amplitudes}
            minHeight={12}
            maxHeight={58}
            barGap={6}
            barWidth={3}
            barColor="#0e0f0f"
            backgroundColor="#F2F2F7"
            style={styles.waveform}
          />
        </View>

        <View style={styles.controls}>
          <TouchableOpacity
            style={[styles.button, isPlaying && styles.buttonActive]}
            onPress={isPlaying ? stopDemo : startDemo}
          >
            <Text style={[styles.buttonText, isPlaying && styles.buttonTextActive]}>
              {isPlaying ? '停止' : '开始演示'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.infoText}>柱体高度: 12dp ~ 58dp</Text>
          <Text style={styles.infoText}>柱体间距: 6dp (边缘距)</Text>
          <Text style={styles.infoText}>柱体宽度: 3dp</Text>
          <Text style={styles.infoText}>圆角: 1.5dp</Text>
          <Text style={styles.infoText}>数据点: {amplitudes.length}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 40,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 40,
  },
  waveformContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 40,
  },
  waveform: {
    height: 62,
  },
  controls: {
    marginBottom: 40,
  },
  button: {
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#121213',
    minWidth: 160,
    alignItems: 'center',
  },
  buttonActive: {
    backgroundColor: '#FF3B30',
  },
  buttonText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  buttonTextActive: {
    color: '#FFFFFF',
  },
  infoContainer: {
    alignItems: 'flex-start',
    width: '100%',
    paddingHorizontal: 10,
  },
  infoText: {
    fontSize: 13,
    color: '#8E8E93',
    marginBottom: 4,
  },
});
