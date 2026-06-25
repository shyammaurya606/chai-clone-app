/**
 * Explore Tab — Search & Browse Characters
 * CHAI Clone
 */

import { useState, useMemo } from 'react'
import {
  View,
  ScrollView,
  StyleSheet,
  Pressable,
  TextInput,
  RefreshControl,
  Dimensions,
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
  getCharactersByCategory,
  formatChatCount,
  type Character,
} from '@/lib/characterData'
import { CHARACTER_CATEGORIES, type CharacterCategory } from '@/lib/constants'

const { width: SW } = Dimensions.get('window')

// ─── Character List Card ──────────────────────────────────────────────────────

function CharacterListCard({ character }: { character: Character }) {
  return (
    <Pressable
      onPress={() => router.push(`/character/${character.id}` as any)}
      style={({ pressed }) => [lc.card, pressed && { opacity: 0.82 }]}
    >
      <View style={[lc.avatarWrap, { backgroundColor: character.avatarColor + '30' }]}>
        <Text style={lc.emoji}>{character.avatarEmoji}</Text>
      </View>

      <View style={lc.info}>
        <View style={lc.nameRow}>
          <Text style={lc.name}>{character.name}</Text>
          {character.isOfficial && (
            <Ionicons name="checkmark-circle" size={14} color={ACCENT} />
          )}
          {character.isTrending && (
            <View style={lc.trendBadge}>
              <Text style={lc.trendText}>🔥</Text>
            </View>
          )}
        </View>
        <Text style={lc.tagline} numberOfLines={1}>{character.tagline}</Text>
        <View style={lc.meta}>
          <Ionicons name="chatbubble-outline" size={10} color={TEXT_TERTIARY} />
          <Text style={lc.metaText}>{formatChatCount(character.chatCount)} chats</Text>
          <Text style={lc.dot}>·</Text>
          <Text style={lc.metaText}>{character.category}</Text>
        </View>
      </View>

      <Pressable
        onPress={() => router.push(`/chat/${character.id}` as any)}
        style={({ pressed }) => [lc.chatBtn, pressed && { opacity: 0.8 }]}
      >
        <Ionicons name="chatbubble" size={15} color={ACCENT} />
      </Pressable>
    </Pressable>
  )
}

const lc = StyleSheet.create({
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
  avatarWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  emoji: { fontSize: 26 },
  info: { flex: 1, gap: 4 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  name: { fontSize: 15, fontWeight: '700', color: TEXT_PRIMARY },
  trendBadge: { paddingHorizontal: 4 },
  trendText: { fontSize: 12 },
  tagline: { fontSize: 12.5, color: TEXT_SECONDARY, lineHeight: 18 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 11, color: TEXT_TERTIARY },
  dot: { color: TEXT_TERTIARY, fontSize: 10 },
  chatBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: ACCENT_DIM,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
})

// ─── Main screen ──────────────────────────────────────────────────────────────

export default function ExploreScreen() {
  const insets = useSafeAreaInsets()
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<CharacterCategory>('all')
  const [refreshing, setRefreshing] = useState(false)

  const filtered = useMemo(() => {
    let chars = getCharactersByCategory(activeCategory)

    if (query.trim()) {
      const q = query.trim().toLowerCase()
      chars = chars.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.tagline.toLowerCase().includes(q) ||
          c.tags.some((t) => t.includes(q)) ||
          c.category.includes(q)
      )
    }

    return chars
  }, [activeCategory, query])

  const trending = useMemo(() => CHARACTERS.filter((c) => c.isTrending).slice(0, 3), [])

  const onRefresh = async () => {
    setRefreshing(true)
    await new Promise((r) => setTimeout(r, 600))
    setRefreshing(false)
  }

  const isSearching = query.trim().length > 0

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: BG }}
      contentContainerStyle={[s.container, { paddingTop: insets.top + 12, paddingBottom: TAB_BAR_CLEARANCE + 20 }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={ACCENT} />}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* ── Header ── */}
      <View style={s.header}>
        <Text style={s.title}>Explore</Text>
        <Text style={s.subtitle}>Find your perfect AI companion</Text>
      </View>

      {/* ── Search bar ── */}
      <View style={s.searchBar}>
        <Ionicons name="search" size={17} color={TEXT_TERTIARY} />
        <TextInput
          style={s.searchInput}
          placeholder="Search characters, personalities..."
          placeholderTextColor={TEXT_TERTIARY}
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
          autoCapitalize="none"
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={17} color={TEXT_TERTIARY} />
          </Pressable>
        )}
      </View>

      {!isSearching && (
        <>
          {/* ── Trending banner ── */}
          <View style={s.trendingSection}>
            <Text style={s.sectionTitle}>🔥 TRENDING NOW</Text>
            <View style={s.trendingList}>
              {trending.map((char, i) => (
                <Pressable
                  key={char.id}
                  onPress={() => router.push(`/character/${char.id}` as any)}
                  style={({ pressed }) => [s.trendCard, pressed && { opacity: 0.85 }]}
                >
                  <LinearGradient
                    colors={[char.avatarColor + '44', char.avatarColor + '11']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFillObject}
                  />
                  <Text style={s.trendRank}>#{i + 1}</Text>
                  <Text style={s.trendEmoji}>{char.avatarEmoji}</Text>
                  <View style={s.trendInfo}>
                    <Text style={s.trendName}>{char.name}</Text>
                    <Text style={s.trendChats}>{formatChatCount(char.chatCount)} chats</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>

          {/* ── Category filter ── */}
          <View style={s.catSection}>
            <Text style={s.sectionTitle}>BROWSE BY CATEGORY</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={s.catRow}
            >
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
        </>
      )}

      {/* ── Results / Character list ── */}
      {isSearching && (
        <Text style={[s.sectionTitle, { marginBottom: 10 }]}>
          {filtered.length} RESULT{filtered.length !== 1 ? 'S' : ''} FOR "{query.toUpperCase()}"
        </Text>
      )}

      {filtered.length === 0 ? (
        <View style={s.empty}>
          <Text style={s.emptyEmoji}>🔍</Text>
          <Text style={s.emptyTitle}>No characters found</Text>
          <Text style={s.emptySub}>Try a different keyword or category</Text>
        </View>
      ) : (
        <View style={s.list}>
          {filtered.map((char) => (
            <CharacterListCard key={char.id} character={char} />
          ))}
        </View>
      )}

      {/* ── Create character CTA ── */}
      <Pressable
        onPress={() => router.push('/create-character' as any)}
        style={({ pressed }) => [s.createCta, pressed && { opacity: 0.85 }]}
      >
        <LinearGradient
          colors={[ACCENT + '22', ACCENT2 + '11']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
        <Ionicons name="sparkles" size={18} color={ACCENT} />
        <Text style={s.createCtaText}>Can't find what you're looking for? Create your own character →</Text>
      </Pressable>
    </ScrollView>
  )
}

const s = StyleSheet.create({
  container: { paddingHorizontal: 16, gap: 16 },
  header: { gap: 4 },
  title: { fontSize: 26, fontWeight: '800', color: TEXT_PRIMARY, letterSpacing: -0.5 },
  subtitle: { fontSize: 13.5, color: TEXT_SECONDARY },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: SURFACE,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  searchInput: {
    flex: 1,
    color: TEXT_PRIMARY,
    fontSize: 15,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: TEXT_TERTIARY,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  trendingSection: { gap: 12 },
  trendingList: { gap: 8 },
  trendCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER,
    overflow: 'hidden',
    padding: 14,
  },
  trendRank: { fontSize: 18, fontWeight: '800', color: TEXT_TERTIARY, width: 28 },
  trendEmoji: { fontSize: 28 },
  trendInfo: { flex: 1, gap: 3 },
  trendName: { fontSize: 16, fontWeight: '700', color: TEXT_PRIMARY },
  trendChats: { fontSize: 12, color: TEXT_SECONDARY },
  catSection: { gap: 12 },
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
  list: { gap: 8 },
  empty: { alignItems: 'center', paddingVertical: 32, gap: 8 },
  emptyEmoji: { fontSize: 42 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: TEXT_PRIMARY },
  emptySub: { fontSize: 13, color: TEXT_SECONDARY },
  createCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: ACCENT + '40',
    overflow: 'hidden',
    padding: 14,
  },
  createCtaText: { flex: 1, fontSize: 13.5, color: TEXT_SECONDARY, lineHeight: 19 },
})
