import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  StyleSheet,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import Colors from '../theme/colors';
import Radius from '../theme/radius';
import { Spacing } from '../theme/spacing';
import { AppText } from '../components/ui';

const SPLASH_POSTER = require('../../assets/video/splash-poster.png');

const MIN_DURATION = 2400;
const EXIT_DURATION = 400;

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [reduceMotion, setReduceMotion] = useState(false);
  const [minElapsed, setMinElapsed] = useState(false);

  const [overlayOpacity] = useState(() => new Animated.Value(1));
  const [brandOpacity] = useState(() => new Animated.Value(0));
  const [brandTranslate] = useState(() => new Animated.Value(8));
  const [footerOpacity] = useState(() => new Animated.Value(0));
  const [progress] = useState(() => new Animated.Value(0));
  const [posterScale] = useState(() => new Animated.Value(1));
  const finished = useRef(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduceMotion
    );
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    const minTimer = setTimeout(() => setMinElapsed(true), MIN_DURATION);
    return () => clearTimeout(minTimer);
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      brandOpacity.setValue(1);
      brandTranslate.setValue(0);
      footerOpacity.setValue(1);
      progress.setValue(1);
      return;
    }

    Animated.parallel([
      Animated.timing(brandOpacity, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(brandTranslate, {
        toValue: 0,
        duration: 600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(footerOpacity, {
        toValue: 1,
        duration: 600,
        delay: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(progress, {
        toValue: 1,
        duration: MIN_DURATION,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(posterScale, {
            toValue: 1.04,
            duration: 5000,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(posterScale, {
            toValue: 1,
            duration: 5000,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      ),
    ]).start();
  }, [brandOpacity, brandTranslate, footerOpacity, posterScale, progress, reduceMotion]);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    Animated.timing(overlayOpacity, {
      toValue: 0,
      duration: EXIT_DURATION,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: true,
    }).start(() => onFinish());
  }, [onFinish, overlayOpacity]);

  useEffect(() => {
    if (finished.current) return;
    if (minElapsed) {
      finish();
    }
  }, [finish, minElapsed]);

  return (
    <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
      <StatusBar style="light" />
      <Animated.Image
        source={SPLASH_POSTER}
        style={[styles.poster, { transform: [{ scale: posterScale }] }]}
        resizeMode="cover"
      />
      <LinearGradient
        pointerEvents="none"
        colors={[
          'rgba(7, 11, 22, 0.92)',
          'rgba(7, 11, 22, 0.18)',
          'rgba(7, 11, 22, 0.42)',
          'rgba(7, 11, 22, 0.96)',
        ]}
        locations={[0, 0.32, 0.62, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.content} pointerEvents="none">
        <View style={styles.topRow}>
          <AppText variant="micro" color={Colors.textMuted}>
            ShopVerse · Logistics OS
          </AppText>
        </View>

        <Animated.View
          style={[
            styles.center,
            { opacity: brandOpacity, transform: [{ translateY: brandTranslate }] },
          ]}
        >
          <View style={styles.rule} />
          <View style={styles.monogram}>
            <AppText variant="heading" color={Colors.champagne} style={styles.monogramText}>
              SV
            </AppText>
          </View>
          <AppText variant="title" style={styles.wordmark}>
            SHOPVERSE
          </AppText>
          <AppText variant="micro" color={Colors.textSecondary} style={styles.subBrand}>
            LOGISTICS
          </AppText>
          <AppText variant="bodySm" color={Colors.textSecondary} style={styles.tagline}>
            Precision logistics, delivered.
          </AppText>
        </Animated.View>

        <Animated.View style={[styles.bottom, { opacity: footerOpacity }]}>
          <View style={styles.track}>
            <Animated.View
              style={[
                styles.trackFill,
                {
                  width: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0%', '100%'],
                  }),
                },
              ]}
            />
          </View>
          <AppText variant="micro" color={Colors.textMuted} style={styles.status}>
            Initializing dispatch network
          </AppText>
        </Animated.View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.ink,
    zIndex: 100,
    elevation: 100,
  },
  poster: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: undefined,
    height: undefined,
  },
  content: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: Spacing.xxl,
    paddingTop: 64,
    paddingBottom: 56,
    justifyContent: 'space-between',
  },
  topRow: {
    alignItems: 'center',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: Spacing.xxxl,
  },
  rule: {
    width: 48,
    height: 1,
    backgroundColor: Colors.champagneDim,
    marginBottom: Spacing.xl,
  },
  monogram: {
    width: 56,
    height: 56,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.champagne,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monogramText: {
    letterSpacing: 2,
  },
  wordmark: {
    marginTop: Spacing.xl,
    letterSpacing: 7,
    fontWeight: '600',
  },
  subBrand: {
    marginTop: Spacing.sm,
    letterSpacing: 5,
  },
  tagline: {
    marginTop: Spacing.lg,
    opacity: 0.78,
  },
  bottom: {
    width: '100%',
  },
  track: {
    height: 1,
    backgroundColor: 'rgba(232, 228, 218, 0.18)',
    overflow: 'hidden',
  },
  trackFill: {
    height: 1,
    backgroundColor: Colors.champagne,
  },
  status: {
    marginTop: Spacing.md,
  },
});

export default SplashScreen;
