/**
 * Activity Tab — Chat History & Conversations
 * CHAI Clone
 */

import React, { useMemo, useState } from 'react'
import {
  View,
  ScrollView,
  StyleSheet,
  Pressable,
  RefreshControl,
} from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { Text } from '@/components/ui/Text'
import { Card } from '@/components/ui/Card'
import {
  ACCENT, ACCENT2, ACCENT_DIM, BG, SURFACE, SURFACE2,
  TEXT_PRIMARY, TEXT_SECONDARY, TEXT_TERTIARY, BORDER,
} from '@/lib/theme'
import { TAB_BAR_CLEARANCE } from '@/components/TabBar'
import { CHARACTERS, formatChatCount } from '@/lib/characterData'
import { useConversations } from '@/hooks/useConversations'

function formatTime(timestamp: number): string {
  const now = Date.now()
  const diff = now - timestamp
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  return new Date(timestamp).toLocaleDateString()
}

export default function ActivityScreen() {
  const insets = useSafeAreaInsets()
  const { conversations, loading, refresh } = useConversations()
  const [refreshing, setRefreshing] = React.useState(false)

  const convsWithChars = useMemo(() => {
    return conversations.map((conv) => {
      const character = CHARACTERS.find((c) => c.id === conv.characterId)
      return character ? { conv, character } : null
    }).filter(Boolean) as Array<{ conv: typeof conversations[0]; character: typeof CHARACTERS[0] }>
  }, [conversations])

  const onRefresh = async () => {
    setRefreshing(true)
    await refresh()
    setRefreshing(false)
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: BG }}
      contentContainerStyle={[
        s.container,
        { paddingTop: insets.top + 16, paddingBottom: TAB_BAR_CLEARANCE + 20 },
      ]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={ACCENT} />}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Header ── */}
      <View style={s.header}>
        <View>
          <Text style={s.title}>Chats</Text>
          <Text style={s.subtitle}>Your conversation history</Text>
        </View>
        <Pressable
          onPress={() => router.push('/(tabs)/' as any)}
          style={({ pressed }) => [s.newChatBtn, pressed && { opacity: 0.8 }]}
        >
          <LinearGradient
            colors={[ACCENT, ACCENT2]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFillObject}
          />
          <Ionicons name="add" size={16} color="#fff" />
          <Text style={s.newChatText}>New Chat</Text>
        </Pressable>
      </View>

      {/* ── Stats ── */}
      {convsWithChars.length > 0 && (
        <View style={s.statsRow}>
          <View style={s.stat}>
            <Text style={s.statValue}>{convsWithChars.length}</Text>
            <Text style={s.statLabel}>Characters Chatted</Text>
          </View>
          <View style={s.statDivider} />
          <View style={s.stat}>
            <Text style={s.statValue}>
              {convsWithChars.reduce((acc, { conv }) => acc + conv.messageCount, 0)}
            </Text>
            <Text style={s.statLabel}>Total Messages</Text>
          </View>
          <View style={s.statDivider} />
          <View style={s.stat}>
            <Text style={s.statValue}>
              {convsWithChars.length > 0
                ? convsWithChars[0].character.name.split(' ')[0]
                : '—'}
            </Text>
            <Text style={s.statLabel}>Last Chatted</Text>
          </View>
        </View>
      )}

      {/* ── Conversations list ── */}
      {convsWithChars.length === 0 ? (
        <View style={s.empty}>
          <Text style={s.emptyEmoji}>💬</Text>
          <Text style={s.emptyTitle}>No conversations yet</Text>
          <Text style={s.emptySub}>Start chatting with an AI character to see your history here</Text>
          <Pressable
            onPress={() => router.push('/(tabs)/' as any)}
            style={({ pressed }) => [s.emptyBtn, pressed && { opacity: 0.8 }]}
          >
            <LinearGradient
              colors={[ACCENT, ACCENT2]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFillObject}
            />
            <Text style={s.emptyBtnText}>Browse Characters</Text>
          </Pressable>
        </View>
      ) : (
        <View style={s.convList}>
          <Text style={s.sectionTitle}>RECENT CONVERSATIONS</Text>
          {convsWithChars.map(({ conv, character }) => (
            <Pressable
              key={conv.id}
              onPress={() => router.push(`/chat/${character.id}` as any)}
              style={({ pressed }) => [s.convCard, pressed && { opacity: 0.82 }]}
            >
              {/* Avatar */}
              <View style={[s.convAvatar, { backgroundColor: character.avatarColor + '33' }]}>
                <Text style={s.convEmoji}>{character.avatarEmoji}</Text>
                {character.isOfficial && (
                  <View style={s.convBadge}>
                    <Ionicons name="checkmark" size={8} color="#fff" />
                  </View>
                )}
              </View>

              {/* Info */}
              <View style={s.convInfo}>
                <View style={s.convNameRow}>
                  <Text style={s.convName}>{character.name}</Text>
                  <Text style={s.convTime}>{formatTime(conv.lastMessageAt)}</Text>
                </View>
                <Text style={s.convLast} numberOfLines={1}>{conv.lastMessage}</Text>
                <View style={s.convMeta}>
                  <Ionicons name="chatbubble-outline" size={11} color={TEXT_TERTIARY} />
                  <Text style={s.convMetaText}>{conv.messageCount} messages</Text>
                </View>
              </View>

              <Ionicons name="chevron-forward" size={16} color={TEXT_TERTIARY} />
            </Pressable>
          ))}
        </View>
      )}

      {/* ── Discover more ── */}
      <View style={s.discoverSection}>
        <Text style={s.sectionTitle}>DISCOVER MORE CHARACTERS</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.discoverRow}>
          {CHARACTERS.filter((c) => !convsWithChars.some((cc) => cc.character.id === c.id))
            .slice(0, 6)
            .map((char) => (
              <Pressable
                key={char.id}
                onPress={() => router.push(`/character/${char.id}` as any)}
                style={({ pressed }) => [s.discoverCard, pressed && { opacity: 0.82 }]}
              >
                <LinearGradient
                  colors={[char.avatarColor + '30', 'transparent']}
                  start={{ x: 0.5, y: 0 }}
                  end={{ x: 0.5, y: 1 }}
                  style={StyleSheet.absoluteFillObject}
                />
                <Text style={s.discoverEmoji}>{char.avatarEmoji}</Text>
                <Text style={s.discoverName}>{char.name}</Text>
                <Text style={s.discoverChats}>{formatChatCount(char.chatCount)}</Text>
              </Pressable>
            ))}
        </ScrollView>
      </View>
    </ScrollView>
  )
}

const s = StyleSheet.create({
  container: { paddingHorizontal: 16, gap: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: { fontSize: 26, fontWeight: '800', color: TEXT_PRIMARY, letterSpacing: -0.5 },
  subtitle: { marginTop: 3, fontSize: 13, color: TEXT_SECONDARY },
  newChatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 12,
    overflow: 'hidden',
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  newChatText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: SURFACE,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 14,
    gap: 12,
  },
  stat: { flex: 1, alignItems: 'center', gap: 3 },
  statValue: { fontSize: 18, fontWeight: '800', color: TEXT_PRIMARY, letterSpacing: -0.3 },
  statLabel: { fontSize: 10, color: TEXT_TERTIARY, textAlign: 'center' },
  statDivider: { width: 1, backgroundColor: BORDER },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: TEXT_TERTIARY,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  convList: { gap: 8 },
  convCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: SURFACE,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 12,
  },
  convAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  convEmoji: { fontSize: 24 },
  convBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: ACCENT,
    borderWidth: 1.5,
    borderColor: BG,
    alignItems: 'center',
    justifyContent: 'center',
  },
  convInfo: { flex: 1, gap: 3 },
  convNameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  convName: { fontSize: 15, fontWeight: '700', color: TEXT_PRIMARY },
  convTime: { fontSize: 11, color: TEXT_TERTIARY },
  convLast: { fontSize: 13, color: TEXT_SECONDARY, lineHeight: 18 },
  convMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  convMetaText: { fontSize: 11, color: TEXT_TERTIARY },
  empty: { alignItems: 'center', paddingVertical: 40, gap: 10 },
  emptyEmoji: { fontSize: 52 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: TEXT_PRIMARY },
  emptySub: { fontSize: 13.5, color: TEXT_SECONDARY, textAlign: 'center', lineHeight: 20, maxWidth: 260 },
  emptyBtn: {
    borderRadius: 12,
    overflow: 'hidden',
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 6,
  },
  emptyBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  discoverSection: { gap: 0 },
  discoverRow: { gap: 10 },
  discoverCard: {
    width: 90,
    backgroundColor: SURFACE,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER,
    overflow: 'hidden',
    alignItems: 'center',
    padding: 12,
    gap: 4,
  },
  discoverEmoji: { fontSize: 28 },
  discoverName: { fontSize: 12.5, fontWeight: '700', color: TEXT_PRIMARY, textAlign: 'center' },
  discoverChats: { fontSize: 10.5, color: TEXT_TERTIARY },
})
