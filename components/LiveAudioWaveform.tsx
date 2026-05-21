import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, ViewStyle } from 'react-native';

interface LiveAudioWaveformProps {
  amplitudes: number[];
  minHeight?: number;
  maxHeight?: number;
  barGap?: number;
  barWidth?: number;
  barColor?: string;
  backgroundColor?: string;
  barBorderRadius?: number;
  style?: ViewStyle;
}

const MAX_BARS = 50;
const DEFAULT_MIN_HEIGHT = 12;
const DEFAULT_MAX_HEIGHT = 58;
const DEFAULT_BAR_GAP = 6;
const DEFAULT_BAR_WIDTH = 3;
const DEFAULT_BAR_COLOR = '#007AFF';
const DEFAULT_BG_COLOR = 'transparent';
const SCROLL_RESET_THRESHOLD = 200;

export const LiveAudioWaveform: React.FC<LiveAudioWaveformProps> = ({
  amplitudes,
  minHeight = DEFAULT_MIN_HEIGHT,
  maxHeight = DEFAULT_MAX_HEIGHT,
  barGap = DEFAULT_BAR_GAP,
  barWidth = DEFAULT_BAR_WIDTH,
  barColor = DEFAULT_BAR_COLOR,
  backgroundColor = DEFAULT_BG_COLOR,
  barBorderRadius,
  style,
}) => {
  const barSlotWidth = barWidth + barGap;
  const borderRadius = barBorderRadius ?? barWidth / 2;
  const containerWidth = MAX_BARS * barSlotWidth;
  const containerHeight = maxHeight + 4;

  const scrollX = useRef(new Animated.Value(0)).current;
  const barHeights = useRef<Animated.Value[]>(
    Array.from({ length: MAX_BARS }, () => new Animated.Value(minHeight))
  ).current;
  const barOpacities = useRef<Animated.Value[]>(
    Array.from({ length: MAX_BARS }, () => new Animated.Value(1))
  ).current;

  // Circular buffer for bar heights
  const heightBuffer = useRef<number[]>(new Array(MAX_BARS).fill(minHeight));
  const processedCount = useRef(0);
  const scrollOffset = useRef(0);

  // Process new amplitudes incrementally
  useEffect(() => {
    const newCount = amplitudes.length - processedCount.current;
    if (newCount <= 0) return;

    for (let n = 0; n < newCount; n++) {
      const amp = amplitudes[processedCount.current + n];
      const clamped = Math.max(0, Math.min(1, amp));
      const height = minHeight + clamped * (maxHeight - minHeight);

      // Shift buffer left, add new height at end
      for (let i = 0; i < MAX_BARS - 1; i++) {
        heightBuffer.current[i] = heightBuffer.current[i + 1];
      }
      heightBuffer.current[MAX_BARS - 1] = height;

      // Update bar heights via circular index mapping
      for (let i = 0; i < MAX_BARS; i++) {
        const circularIndex = (i + processedCount.current + n + 1) % MAX_BARS;
        const target = heightBuffer.current[circularIndex];
        if (i === MAX_BARS - 1) {
          // Newest bar: spring entrance
          Animated.spring(barHeights[i], {
            toValue: target,
            useNativeDriver: false,
            damping: 15,
            stiffness: 180,
          }).start();
        } else {
          barHeights[i].setValue(target);
        }
      }

      // Scroll container left by one bar slot
      scrollOffset.current -= barSlotWidth;
      Animated.timing(scrollX, {
        toValue: scrollOffset.current,
        duration: 100,
        useNativeDriver: true,
      }).start();

      // Newest bar fade-in from right edge
      barOpacities[MAX_BARS - 1].setValue(0);
      Animated.timing(barOpacities[MAX_BARS - 1], {
        toValue: 1,
        duration: 120,
        useNativeDriver: true,
      }).start();

      // Re-center: shift buffer back, reset scroll offset
      // Bars shift right by 1 slot (off-screen right), new bar still enters from right
      if (Math.abs(scrollOffset.current) >= SCROLL_RESET_THRESHOLD) {
        for (let i = MAX_BARS - 1; i > 0; i--) {
          heightBuffer.current[i] = heightBuffer.current[i - 1];
        }
        scrollOffset.current += barSlotWidth;
        scrollX.setValue(scrollOffset.current);
      }
    }

    processedCount.current = amplitudes.length;
  }, [amplitudes]);

  // Reset when amplitudes array is cleared
  useEffect(() => {
    if (amplitudes.length === 0 && processedCount.current > 0) {
      processedCount.current = 0;
      scrollOffset.current = 0;
      scrollX.setValue(0);
      for (let i = 0; i < MAX_BARS; i++) {
        barHeights[i].setValue(minHeight);
        barOpacities[i].setValue(1);
      }
      heightBuffer.current = new Array(MAX_BARS).fill(minHeight);
    }
  }, [amplitudes]);

  return (
    <View
      style={[
        styles.container,
        { width: containerWidth, height: containerHeight, backgroundColor },
        style,
      ]}
    >
      <Animated.View
        style={[
          styles.inner,
          {
            width: containerWidth + barSlotWidth,
            height: containerHeight,
            transform: [{ translateX: scrollX }],
          },
        ]}
      >
        {Array.from({ length: MAX_BARS }, (_, i) => (
          <View
            key={i}
            style={[
              styles.barSlot,
              {
                left: i * barSlotWidth,
                width: barWidth,
                height: containerHeight,
              },
            ]}
          >
            <Animated.View
              style={{
                width: barWidth,
                height: barHeights[i],
                backgroundColor: barColor,
                borderRadius,
                opacity: barOpacities[i],
              }}
            />
          </View>
        ))}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    justifyContent: 'center',
  },
  inner: {
    position: 'relative',
  },
  barSlot: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
