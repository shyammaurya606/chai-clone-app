/**
 * Character Profile Screen
 * CHAI Clone
 */

import { useState } from 'react'
import {
  View,
  ScrollView,
  StyleSheet,
  Pressable,
  Dimensions,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { Text } from '@/components/ui/Text'
import { Card } from '@/components/ui/Card'
import {
  ACCENT, ACCENT2, ACCENT_DIM, BG, SURFACE, SURFACE2,
  TEXT_PRIMARY, TEXT_SECONDARY, TEXT_TERTIARY, BORDER,
} from '@/lib/theme'
import { formatChatCount, CHARACTERS } from '@/lib/characterData'
import { useCharacter } from '@/hooks/useCharacter'

const { width: SW } = Dimensions.get('window')

export default function CharacterScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const insets = useSafeAreaInsets()
  const [liked, setLiked] = useState(false)

  const { character } = useCharacter(id ?? '')

  if (!character) {
    return (
      <View style={{ flex: 1, backgroundColor: BG, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: TEXT_SECONDARY }}>Character not found</Text>
        <Pressable onPress={() => router.back()} style={{ marginTop: 16 }}>
          <Text style={{ color: ACCENT }}>Go back</Text>
        </Pressable>
      </View>
    )
  }

  // Related characters — same category
  const related = CHARACTERS.filter((c) => c.category === character.category && c.id !== character.id).slice(0, 4)

  return (
    <View style={{ flex: 1, backgroundColor: BG }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero ── */}
        <View style={s.hero}>
          <LinearGradient
            colors={[character.avatarColor + '55', character.avatarColor + '22', 'transparent']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />

          {/* Back button */}
          <View style={[s.topBar, { marginTop: insets.top + 8 }]}>
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => [s.backBtn, pressed && { opacity: 0.7 }]}
            >
              <Ionicons name="chevron-back" size={22} color="#fff" />
            </Pressable>
            <Pressable
              onPress={() => setLiked(!liked)}
              style={({ pressed }) => [s.backBtn, pressed && { opacity: 0.7 }]}
            >
              <Ionicons
                name={liked ? 'heart' : 'heart-outline'}
                size={22}
                color={liked ? '#f43f5e' : '#fff'}
              />
            </Pressable>
          </View>

          {/* Avatar */}
          <View style={s.avatarContainer}>
            <View style={[s.avatarOuter, { backgroundColor: character.avatarColor + '33' }]}>
              <Text style={s.avatarEmoji}>{character.avatarEmoji}</Text>
            </View>
            {character.isOfficial && (
              <View style={s.officialBadge}>
                <Ionicons name="checkmark-circle" size={18} color={ACCENT} />
                <Text style={s.officialText}>Official</Text>
              </View>
            )}
          </View>

          <Text style={s.name}>{character.name}</Text>
          <Text style={s.tagline}>{character.tagline}</Text>

          {/* Stats row */}
          <View style={s.statsRow}>
            <View style={s.stat}>
              <Ionicons name="chatbubble-outline" size={14} color={TEXT_TERTIARY} />
              <Text style={s.statValue}>{formatChatCount(character.chatCount)}</Text>
              <Text style={s.statLabel}>chats</Text>
            </View>
            <View style={s.statDivider} />
            <View style={s.stat}>
              <Ionicons name="heart-outline" size={14} color={TEXT_TERTIARY} />
              <Text style={s.statValue}>{formatChatCount(character.likes)}</Text>
              <Text style={s.statLabel}>likes</Text>
            </View>
            <View style={s.statDivider} />
            <View style={s.stat}>
              <Ionicons name="person-outline" size={14} color={TEXT_TERTIARY} />
              <Text style={s.statValue}>{character.creator}</Text>
              <Text style={s.statLabel}>creator</Text>
            </View>
          </View>

          {/* Tags */}
          <View style={s.tagsRow}>
            {character.tags.map((tag) => (
              <View key={tag} style={s.tag}>
                <Text style={s.tagText}>#{tag}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── Description ── */}
        <View style={s.content}>
          <Card style={s.section}>
            <Text style={s.sectionLabel}>ABOUT</Text>
            <Text style={s.description}>{character.description}</Text>
          </Card>

          {/* ── Personality ── */}
          <Card style={s.section}>
            <Text style={s.sectionLabel}>PERSONALITY</Text>
            <Text style={s.description}>{character.personality}</Text>
          </Card>

          {/* ── Backstory ── */}
          <Card style={s.section}>
            <Text style={s.sectionLabel}>BACKSTORY</Text>
            <Text style={s.description}>{character.backstory}</Text>
          </Card>

          {/* ── Greeting preview ── */}
          <Card style={s.section}>
            <Text style={s.sectionLabel}>OPENING LINE</Text>
            <View style={s.greetingBubble}>
              <Text style={s.greetingText}>{character.greeting}</Text>
            </View>
          </Card>

          {/* ── Related characters ── */}
          {related.length > 0 && (
            <View>
              <Text style={s.relatedTitle}>SIMILAR CHARACTERS</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.relatedRow}>
                {related.map((c) => (
                  <Pressable
                    key={c.id}
                    onPress={() => router.replace(`/character/${c.id}` as any)}
                    style={({ pressed }) => [s.relatedCard, pressed && { opacity: 0.8 }]}
                  >
                    <LinearGradient
                      colors={[c.avatarColor + '30', 'transparent']}
                      start={{ x: 0.5, y: 0 }}
                      end={{ x: 0.5, y: 1 }}
                      style={StyleSheet.absoluteFillObject}
                    />
                    <Text style={s.relatedEmoji}>{c.avatarEmoji}</Text>
                    <Text style={s.relatedName}>{c.name}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          )}
        </View>
      </ScrollView>

      {/* ── Fixed bottom CTA ── */}
      <View style={[s.bottomBar, { paddingBottom: insets.bottom + 16 }]}>
        <LinearGradient
          colors={[BG + '00', BG + 'ee', BG]}
          style={StyleSheet.absoluteFillObject}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 0.6 }}
        />
        <Pressable
          onPress={() => router.push(`/chat/${character.id}` as any)}
          style={({ pressed }) => [s.chatBtn, pressed && { opacity: 0.88 }]}
        >
          <LinearGradient
            colors={[ACCENT, ACCENT2]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={s.chatBtnGrad}
          >
            <Ionicons name="chatbubble" size={18} color="#fff" />
            <Text style={s.chatBtnText}>Start Chatting with {character.name}</Text>
          </LinearGradient>
        </Pressable>
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  hero: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 28,
    overflow: 'hidden',
  },
  topBar: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarContainer: { alignItems: 'center', gap: 8, marginBottom: 14 },
  avatarOuter: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  avatarEmoji: { fontSize: 46 },
  officialBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: ACCENT_DIM,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  officialText: { fontSize: 12, fontWeight: '600', color: ACCENT },
  name: { fontSize: 28, fontWeight: '800', color: TEXT_PRIMARY, letterSpacing: -0.6, textAlign: 'center' },
  tagline: { fontSize: 14, color: TEXT_SECONDARY, textAlign: 'center', marginTop: 6, lineHeight: 20, paddingHorizontal: 20 },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SURFACE,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 14,
    marginTop: 16,
    gap: 16,
  },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statValue: { fontSize: 14, fontWeight: '700', color: TEXT_PRIMARY },
  statLabel: { fontSize: 10, color: TEXT_TERTIARY },
  statDivider: { width: 1, height: 28, backgroundColor: BORDER },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12, justifyContent: 'center' },
  tag: {
    backgroundColor: SURFACE,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: BORDER,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: { fontSize: 11.5, color: TEXT_TERTIARY, fontWeight: '600' },
  content: { paddingHorizontal: 16, gap: 12 },
  section: { gap: 10 },
  sectionLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    color: TEXT_TERTIARY,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  description: { fontSize: 14, color: TEXT_SECONDARY, lineHeight: 22 },
  greetingBubble: {
    backgroundColor: SURFACE2,
    borderRadius: 16,
    borderTopLeftRadius: 4,
    padding: 14,
  },
  greetingText: { fontSize: 14, color: TEXT_PRIMARY, lineHeight: 22 },
  relatedTitle: {
    fontSize: 10.5,
    fontWeight: '700',
    color: TEXT_TERTIARY,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    marginBottom: 10,
    marginTop: 4,
  },
  relatedRow: { gap: 10, paddingBottom: 4 },
  relatedCard: {
    width: 100,
    backgroundColor: SURFACE,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER,
    overflow: 'hidden',
    alignItems: 'center',
    padding: 12,
    gap: 6,
  },
  relatedEmoji: { fontSize: 30 },
  relatedName: { fontSize: 12.5, fontWeight: '700', color: TEXT_PRIMARY, textAlign: 'center' },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  chatBtn: { borderRadius: 16, overflow: 'hidden' },
  chatBtnGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
  },
  chatBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
})
