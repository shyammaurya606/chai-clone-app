import { useEffect } from 'react'
import { View, Pressable, StyleSheet, Dimensions, FlatList } from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
  withRepeat,
  withSequence,
  Easing,
} from 'react-native-reanimated'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { Text } from '@/components/ui/Text'
import { ACCENT, ACCENT2, ACCENT_DIM, BG, BORDER, SURFACE } from '@/lib/theme'
import { APP_NAME, APP_TAGLINE, APP_DESCRIPTION } from '@/lib/constants'
import { adjustBrightness } from '@/lib/utils'
import { CHARACTERS } from '@/lib/characterData'

const { width: SW, height: SH } = Dimensions.get('window')

// Sample characters to show on landing
const PREVIEW_CHARS = CHARACTERS.slice(0, 6)

export default function LandingScreen() {
  const insets = useSafeAreaInsets()

  const headerY = useSharedValue(-20)
  const headerOpacity = useSharedValue(0)
  const heroScale = useSharedValue(0.92)
  const heroOpacity = useSharedValue(0)
  const charsY = useSharedValue(30)
  const charsOpacity = useSharedValue(0)
  const footerOpacity = useSharedValue(0)
  const orbOneY = useSharedValue(0)
  const orbTwoY = useSharedValue(0)

  useEffect(() => {
    headerY.value = withSpring(0, { damping: 16, stiffness: 120 })
    headerOpacity.value = withTiming(1, { duration: 500 })

    heroScale.value = withDelay(160, withSpring(1, { damping: 14, stiffness: 100 }))
    heroOpacity.value = withDelay(160, withTiming(1, { duration: 500 }))

    charsY.value = withDelay(350, withSpring(0, { damping: 16, stiffness: 110 }))
    charsOpacity.value = withDelay(350, withTiming(1, { duration: 480 }))

    footerOpacity.value = withDelay(520, withTiming(1, { duration: 500 }))

    orbOneY.value = withRepeat(
      withSequence(
        withTiming(-18, { duration: 3600, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 3600, easing: Easing.inOut(Easing.sin) })
      ), -1, true
    )
    orbTwoY.value = withRepeat(
      withSequence(
        withTiming(14, { duration: 2900, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 2900, easing: Easing.inOut(Easing.sin) })
      ), -1, true
    )
  }, [])

  const headerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: headerY.value }],
    opacity: headerOpacity.value,
  }))
  const heroStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heroScale.value }],
    opacity: heroOpacity.value,
  }))
  const charsStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: charsY.value }],
    opacity: charsOpacity.value,
  }))
  const footerStyle = useAnimatedStyle(() => ({ opacity: footerOpacity.value }))
  const orbOneStyle = useAnimatedStyle(() => ({ transform: [{ translateY: orbOneY.value }] }))
  const orbTwoStyle = useAnimatedStyle(() => ({ transform: [{ translateY: orbTwoY.value }] }))

  return (
    <View style={s.root}>
      <LinearGradient
        pointerEvents="none"
        colors={[BG, '#0d0a1a', '#100815', BG]}
        locations={[0, 0.3, 0.65, 1]}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Floating orbs */}
      <Animated.View pointerEvents="none" style={[s.orbOne, orbOneStyle]} />
      <Animated.View pointerEvents="none" style={[s.orbTwo, orbTwoStyle]} />

      {/* ── Header bar ── */}
      <Animated.View style={[s.headerOuter, { marginTop: insets.top + 10 }, headerStyle]}>
        <View style={s.headerBar}>
          <View style={s.headerLeft}>
            <LinearGradient
              colors={[ACCENT, ACCENT2]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={s.headerLogo}
            >
              <Text style={s.headerLogoText}>C</Text>
            </LinearGradient>
            <Text style={s.headerAppName}>{APP_NAME}</Text>
          </View>
          <Pressable
            onPress={() => router.push('/(auth)/login')}
            style={({ pressed }) => [s.headerCta, pressed && { opacity: 0.82, transform: [{ scale: 0.97 }] }]}
          >
            <LinearGradient
              colors={[ACCENT, ACCENT2]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={s.headerCtaGrad}
            >
              <Text style={s.headerCtaText}>Get Started</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </Animated.View>

      {/* ── Hero ── */}
      <Animated.View style={[s.heroWrap, heroStyle]}>
        <View style={s.heroBadge}>
          <Ionicons name="sparkles" size={13} color={ACCENT} />
          <Text style={s.heroBadgeText}>AI Character Chat Platform</Text>
        </View>
        <Text style={s.heroTitle}>Chat with AI that{'\n'}actually <Text style={s.heroAccent}>feels real</Text></Text>
        <Text style={s.heroDesc}>{APP_DESCRIPTION}</Text>
      </Animated.View>

      {/* ── Character preview strip ── */}
      <Animated.View style={[s.charsWrap, charsStyle]}>
        <Text style={s.charsLabel}>1000+ unique characters</Text>
        <FlatList
          data={PREVIEW_CHARS}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(c) => c.id}
          contentContainerStyle={s.charsList}
          renderItem={({ item }) => (
            <View style={[s.charPreview, { backgroundColor: item.avatarColor + '25' }]}>
              <Text style={s.charEmoji}>{item.avatarEmoji}</Text>
              <Text style={s.charName}>{item.name}</Text>
            </View>
          )}
        />
      </Animated.View>

      {/* ── Footer ── */}
      <Animated.View style={[s.footer, footerStyle, { paddingBottom: insets.bottom + 20 }]}>
        <Pressable
          onPress={() => router.push('/(auth)/login')}
          style={({ pressed }) => [s.mainCta, pressed && { opacity: 0.9 }]}
        >
          <LinearGradient
            colors={[ACCENT, ACCENT2]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={s.mainCtaGrad}
          >
            <Ionicons name="chatbubble-ellipses" size={18} color="#fff" />
            <Text style={s.mainCtaText}>Start Chatting for Free</Text>
          </LinearGradient>
        </Pressable>

        <Pressable
          onPress={() => router.push('/(auth)/login')}
          hitSlop={8}
          style={({ pressed }) => [pressed && { opacity: 0.7 }]}
        >
          <Text style={s.signInText}>Already have an account? <Text style={s.signInLink}>Sign in</Text></Text>
        </Pressable>

        <Text style={s.legal}>
          By continuing you agree to our{' '}
          <Text onPress={() => router.push('/terms')} style={s.legalLink}>Terms</Text>
          {' '}and{' '}
          <Text onPress={() => router.push('/privacy')} style={s.legalLink}>Privacy Policy</Text>
        </Text>
      </Animated.View>
    </View>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
  orbOne: {
    position: 'absolute',
    right: -SW * 0.3,
    top: SH * 0.05,
    width: SW * 0.8,
    height: SW * 0.8,
    borderRadius: 999,
    backgroundColor: `${ACCENT}12`,
  },
  orbTwo: {
    position: 'absolute',
    left: -SW * 0.35,
    bottom: SH * 0.15,
    width: SW * 0.7,
    height: SW * 0.7,
    borderRadius: 999,
    backgroundColor: `${ACCENT2}0C`,
  },
  headerOuter: { alignItems: 'center', paddingHorizontal: 20 },
  headerBar: {
    width: '95%',
    height: 58,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: BORDER,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 6,
    paddingRight: 6,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerLogo: {
    width: 38,
    height: 38,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerLogoText: { fontSize: 18, fontWeight: '800', color: '#fff' },
  headerAppName: { color: '#fff', fontSize: 16, fontWeight: '800', letterSpacing: -0.2 },
  headerCta: { borderRadius: 999, overflow: 'hidden' },
  headerCtaGrad: { paddingHorizontal: 18, paddingVertical: 9, borderRadius: 999 },
  headerCtaText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  heroWrap: {
    paddingHorizontal: 24,
    paddingTop: 40,
    gap: 14,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: ACCENT_DIM,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: ACCENT + '40',
  },
  heroBadgeText: { fontSize: 12, fontWeight: '700', color: ACCENT },
  heroTitle: {
    color: '#fff',
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -1,
    lineHeight: 44,
  },
  heroAccent: { color: ACCENT },
  heroDesc: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 14.5,
    lineHeight: 22,
    maxWidth: 320,
  },
  charsWrap: { flex: 1, justifyContent: 'center', paddingLeft: 24, gap: 12 },
  charsLabel: { fontSize: 12, color: 'rgba(255,255,255,0.35)', fontWeight: '600' },
  charsList: { gap: 10 },
  charPreview: {
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    gap: 6,
    width: 74,
    borderWidth: 1,
    borderColor: BORDER,
  },
  charEmoji: { fontSize: 28 },
  charName: { fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.6)', textAlign: 'center' },
  footer: {
    paddingHorizontal: 20,
    gap: 12,
    alignItems: 'center',
  },
  mainCta: { width: '100%', borderRadius: 16, overflow: 'hidden' },
  mainCtaGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  mainCtaText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  signInText: { color: 'rgba(255,255,255,0.35)', fontSize: 13 },
  signInLink: { color: ACCENT, fontWeight: '600' },
  legal: {
    color: 'rgba(255,255,255,0.2)',
    textAlign: 'center',
    fontSize: 11,
    lineHeight: 17,
    paddingHorizontal: 8,
  },
  legalLink: { color: 'rgba(255,255,255,0.35)', textDecorationLine: 'underline' },
})
