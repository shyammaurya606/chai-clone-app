/**
 * Home Tab — Character Discovery Feed
 * CHAI Clone
 */

import { useState, useMemo } from 'react'
import {
  View,
  ScrollView,
  StyleSheet,
  Pressable,
  FlatList,
  RefreshControl,
  Dimensions,
  ImageBackground,
} from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { Text } from '@/components/ui/Text'
import {
  ACCENT, ACCENT2, ACCENT_DIM, BG, SURFACE, SURFACE2,
  TEXT_PRIMARY, TEXT_SECONDARY, TEXT_TERTIARY, BORDER,
} from '@/lib/theme'
import { TAB_BAR_CLEARANCE } from '@/components/TabBar'
import {
  CHARACTERS,
  getFeaturedCharacters,
  getTrendingCharacters,
  getCharactersByCategory,
  formatChatCount,
  type Character,
} from '@/lib/characterData'
import { CHARACTER_CATEGORIES, type CharacterCategory } from '@/lib/constants'
import { useConversations } from '@/hooks/useConversations'
import { useProfile } from '@/hooks/useProfile'

const { width: SW } = Dimensions.get('window')
const FEATURED_CARD_W = SW * 0.75
const CHAR_CARD_W = (SW - 48 - 10) / 2

// ─── Avatar ───────────────────────────────────────────────────────────────────

function CharacterAvatar({ character, size = 56 }: { character: Character; size?: number }) {
  return (
    <View style={[av.wrap, { width: size, height: size, borderRadius: size / 2, backgroundColor: character.avatarColor + '33' }]}>
      <Text style={[av.emoji, { fontSize: size * 0.45 }]}>{character.avatarEmoji}</Text>
      {character.isOfficial && (
        <View style={[av.badge, { width: size * 0.28, height: size * 0.28, borderRadius: size * 0.14, bottom: -1, right: -1 }]}>
          <Ionicons name="checkmark" size={size * 0.16} color="#fff" />
        </View>
      )}
    </View>
  )
}

const av = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', overflow: 'visible' },
  emoji: {},
  badge: {
    position: 'absolute',
    backgroundColor: ACCENT,
    borderWidth: 1.5,
    borderColor: BG,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

// ─── Featured card ─────────────────────────────────────────────────────────────

function FeaturedCard({ character }: { character: Character }) {
  return (
    <Pressable
      onPress={() => router.push(`/character/${character.id}`)}
      style={({ pressed }) => [fc.card, pressed && { opacity: 0.88 }]}
    >
      <LinearGradient
        colors={[character.avatarColor + '55', character.avatarColor + '22', 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />
      <View style={fc.inner}>
        <CharacterAvatar character={character} size={72} />
        <View style={fc.info}>
          <View style={fc.nameRow}>
            <Text style={fc.name}>{character.name}</Text>
            {character.isTrending && (
              <View style={fc.trendBadge}>
                <Text style={fc.trendText}>🔥 Trending</Text>
              </View>
            )}
          </View>
          <Text style={fc.tagline} numberOfLines={2}>{character.tagline}</Text>
          <View style={fc.meta}>
            <Ionicons name="chatbubble-outline" size={11} color={TEXT_TERTIARY} />
            <Text style={fc.metaText}>{formatChatCount(character.chatCount)} chats</Text>
            <Text style={fc.dot}>·</Text>
            <Text style={fc.metaText}>by {character.creator}</Text>
          </View>
        </View>
      </View>
      <Pressable
        onPress={() => router.push(`/chat/${character.id}`)}
        style={fc.chatBtn}
      >
        <LinearGradient
          colors={[ACCENT, ACCENT2]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={fc.chatGrad}
        >
          <Text style={fc.chatBtnText}>Chat Now</Text>
          <Ionicons name="arrow-forward" size={13} color="#fff" />
        </LinearGradient>
      </Pressable>
    </Pressable>
  )
}

const fc = StyleSheet.create({
  card: {
    width: FEATURED_CARD_W,
    backgroundColor: SURFACE,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: BORDER,
    padding: 16,
    gap: 12,
  },
  inner: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  info: { flex: 1, gap: 6 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  name: { fontSize: 18, fontWeight: '800', color: TEXT_PRIMARY, letterSpacing: -0.3 },
  trendBadge: {
    backgroundColor: 'rgba(249,115,22,0.18)',
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  trendText: { fontSize: 10, fontWeight: '700', color: '#f97316' },
  tagline: { fontSize: 13, color: TEXT_SECONDARY, lineHeight: 19 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 11, color: TEXT_TERTIARY },
  dot: { color: TEXT_TERTIARY, fontSize: 11 },
  chatBtn: { borderRadius: 12, overflow: 'hidden' },
  chatGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
  },
  chatBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
})

// ─── Character grid card ──────────────────────────────────────────────────────

function CharacterGridCard({ character }: { character: Character }) {
  return (
    <Pressable
      onPress={() => router.push(`/character/${character.id}`)}
      style={({ pressed }) => [gc.card, pressed && { opacity: 0.82 }]}
    >
      <LinearGradient
        colors={[character.avatarColor + '30', 'transparent']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />
      <CharacterAvatar character={character} size={52} />
      <Text style={gc.name} numberOfLines={1}>{character.name}</Text>
      <Text style={gc.tagline} numberOfLines={2}>{character.tagline}</Text>
      <View style={gc.meta}>
        <Ionicons name="chatbubble-outline" size={10} color={TEXT_TERTIARY} />
        <Text style={gc.metaText}>{formatChatCount(character.chatCount)}</Text>
      </View>
    </Pressable>
  )
}

const gc = StyleSheet.create({
  card: {
    width: CHAR_CARD_W,
    backgroundColor: SURFACE,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: BORDER,
    padding: 14,
    gap: 8,
    alignItems: 'center',
  },
  name: { fontSize: 15, fontWeight: '700', color: TEXT_PRIMARY, textAlign: 'center' },
  tagline: { fontSize: 11.5, color: TEXT_SECONDARY, textAlign: 'center', lineHeight: 16 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 10.5, color: TEXT_TERTIARY },
})

// ─── Recent chat card ─────────────────────────────────────────────────────────

function RecentChatCard({ character, lastMessage }: { character: Character; lastMessage: string }) {
  return (
    <Pressable
      onPress={() => router.push(`/chat/${character.id}`)}
      style={({ pressed }) => [rc.card, pressed && { opacity: 0.82 }]}
    >
      <CharacterAvatar character={character} size={44} />
      <View style={rc.info}>
        <Text style={rc.name}>{character.name}</Text>
        <Text style={rc.last} numberOfLines={1}>{lastMessage}</Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={TEXT_TERTIARY} />
    </Pressable>
  )
}

const rc = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: SURFACE,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 12,
  },
  info: { flex: 1, gap: 3 },
  name: { fontSize: 14, fontWeight: '700', color: TEXT_PRIMARY },
  last: { fontSize: 12, color: TEXT_SECONDARY },
})

// ─── Main screen ──────────────────────────────────────────────────────────────

export default function HomeScreen() {
  const insets = useSafeAreaInsets()
  const [activeCategory, setActiveCategory] = useState<CharacterCategory>('all')
  const [refreshing, setRefreshing] = useState(false)
  const { conversations, refresh: refreshConvs } = useConversations()
  const { data: profile } = useProfile()

  const featured = useMemo(() => getFeaturedCharacters(), [])
  const trending = useMemo(() => getTrendingCharacters(), [])
  const categoryChars = useMemo(() => getCharactersByCategory(activeCategory), [activeCategory])

  const recentConvs = useMemo(() => {
    return conversations.slice(0, 4).map((conv) => {
      const char = CHARACTERS.find((c) => c.id === conv.characterId)
      return char ? { char, lastMessage: conv.lastMessage } : null
    }).filter(Boolean) as Array<{ char: Character; lastMessage: string }>
  }, [conversations])

  const onRefresh = async () => {
    setRefreshing(true)
    await refreshConvs()
    setRefreshing(false)
  }

  const greeting = (() => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  })()

  const firstName = (profile?.fullName ?? '').split(' ')[0]

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: BG }}
      contentContainerStyle={[s.container, { paddingTop: insets.top + 12, paddingBottom: TAB_BAR_CLEARANCE + 20 }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={ACCENT} />}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Header ── */}
      <View style={s.header}>
        <View>
          <Text style={s.greeting}>{greeting}{firstName ? `, ${firstName}` : ''} 👋</Text>
          <Text style={s.subGreeting}>Who do you want to talk to today?</Text>
        </View>
        <Pressable
          onPress={() => router.push('/search')}
          style={({ pressed }) => [s.searchBtn, pressed && { opacity: 0.7 }]}
        >
          <Ionicons name="search" size={20} color={TEXT_SECONDARY} />
        </Pressable>
      </View>

      {/* ── Recent conversations ── */}
      {recentConvs.length > 0 && (
        <View style={s.section}>
          <Text style={s.sectionTitle}>CONTINUE CHATTING</Text>
          <View style={s.recentList}>
            {recentConvs.map(({ char, lastMessage }) => (
              <RecentChatCard key={char.id} character={char} lastMessage={lastMessage} />
            ))}
          </View>
        </View>
      )}

      {/* ── Featured ── */}
      <View style={s.section}>
        <View style={s.sectionRow}>
          <Text style={s.sectionTitle}>FEATURED</Text>
        </View>
        <FlatList
          data={featured}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(c) => c.id}
          contentContainerStyle={s.hList}
          ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
          renderItem={({ item }) => <FeaturedCard character={item} />}
          scrollEventThrottle={16}
        />
      </View>

      {/* ── Category filter ── */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>BROWSE CHARACTERS</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.catRow}>
          {CHARACTER_CATEGORIES.map((cat) => {
            const active = cat.key === activeCategory
            return (
              <Pressable
                key={cat.key}
                onPress={() => setActiveCategory(cat.key)}
                style={[s.catChip, active && s.catChipActive]}
              >
                <Text style={[s.catText, active && s.catTextActive]}>{cat.label}</Text>
              </Pressable>
            )
          })}
        </ScrollView>
      </View>

      {/* ── Character grid ── */}
      <View style={s.grid}>
        {categoryChars.map((char, i) => (
          <CharacterGridCard key={char.id} character={char} />
        ))}
      </View>

      {/* ── Create your own CTA ── */}
      <Pressable
        onPress={() => router.push('/create-character')}
        style={({ pressed }) => [s.createCta, pressed && { opacity: 0.85 }]}
      >
        <LinearGradient
          colors={[ACCENT + '33', ACCENT2 + '22']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
        <View style={s.createCtaIcon}>
          <Ionicons name="add" size={22} color={ACCENT} />
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={s.createCtaTitle}>Create Your Own Character</Text>
          <Text style={s.createCtaSub}>Design a companion with any personality, backstory, and style</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={ACCENT} />
      </Pressable>
    </ScrollView>
  )
}

const s = StyleSheet.create({
  container: { paddingHorizontal: 16, gap: 0 },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  greeting: { fontSize: 24, fontWeight: '800', color: TEXT_PRIMARY, letterSpacing: -0.5 },
  subGreeting: { fontSize: 13.5, color: TEXT_SECONDARY, marginTop: 3 },
  searchBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: SURFACE,
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: { marginBottom: 22 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: TEXT_TERTIARY,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  hList: { paddingHorizontal: 0 },
  recentList: { gap: 8 },
  catRow: { gap: 8, paddingBottom: 4 },
  catChip: {
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: SURFACE,
  },
  catChipActive: {
    backgroundColor: ACCENT + '22',
    borderColor: ACCENT + '60',
  },
  catText: { fontSize: 12.5, color: TEXT_SECONDARY, fontWeight: '600' },
  catTextActive: { color: ACCENT },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 22,
  },
  createCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: ACCENT + '40',
    overflow: 'hidden',
    padding: 16,
    marginBottom: 8,
  },
  createCtaIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: ACCENT_DIM,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createCtaTitle: { fontSize: 15, fontWeight: '700', color: TEXT_PRIMARY },
  createCtaSub: { fontSize: 12, color: TEXT_SECONDARY, lineHeight: 17 },
})
