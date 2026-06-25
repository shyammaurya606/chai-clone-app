/**
 * AI Chat Screen
 * CHAI Clone — Real-time character chat with memory
 */

import { useState, useRef, useEffect, useCallback } from 'react'
import {
  View,
  FlatList,
  StyleSheet,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Dimensions,
  Alert,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { Text } from '@/components/ui/Text'
import {
  ACCENT, ACCENT2, BG, SURFACE, SURFACE2, SURFACE3,
  TEXT_PRIMARY, TEXT_SECONDARY, TEXT_TERTIARY, BORDER,
  BUBBLE_USER, BUBBLE_AI,
} from '@/lib/theme'
import { type Message, type Character } from '@/lib/characterData'
import { useChat } from '@/hooks/useConversations'
import { useCharacter } from '@/hooks/useCharacter'
import { getAIResponse } from '@/lib/aiChat'
import { AlertModal } from '@/components/ui/AppModal'

const { width: SW } = Dimensions.get('window')
const MAX_BUBBLE_WIDTH = SW * 0.76

// ─── Message bubble ───────────────────────────────────────────────────────────

function MessageBubble({
  message,
  character,
  showAvatar,
}: {
  message: Message
  character: Character
  showAvatar: boolean
}) {
  const isUser = message.role === 'user'
  const scale = useSharedValue(0.85)
  const opacity = useSharedValue(0)

  useEffect(() => {
    scale.value = withSpring(1, { damping: 14, stiffness: 200 })
    opacity.value = withTiming(1, { duration: 200 })
  }, [])

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }))

  return (
    <Animated.View style={[mb.row, isUser ? mb.rowUser : mb.rowAI, animStyle]}>
      {!isUser && showAvatar && (
        <View style={[mb.avatar, { backgroundColor: character.avatarColor + '33' }]}>
          <Text style={mb.avatarEmoji}>{character.avatarEmoji}</Text>
        </View>
      )}
      {!isUser && !showAvatar && <View style={{ width: 34 }} />}

      <View style={[mb.bubble, isUser ? mb.bubbleUser : mb.bubbleAI]}>
        {isUser ? (
          <LinearGradient
            colors={[ACCENT, ACCENT2]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[StyleSheet.absoluteFillObject, { borderRadius: 18 }]}
          />
        ) : null}
        <Text style={[mb.text, isUser ? mb.textUser : mb.textAI]}>
          {message.content}
        </Text>
      </View>
    </Animated.View>
  )
}

const mb = StyleSheet.create({
  row: { flexDirection: 'row', marginVertical: 3, paddingHorizontal: 12 },
  rowUser: { justifyContent: 'flex-end' },
  rowAI: { justifyContent: 'flex-start', alignItems: 'flex-end' },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    flexShrink: 0,
  },
  avatarEmoji: { fontSize: 16 },
  bubble: {
    maxWidth: MAX_BUBBLE_WIDTH,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    overflow: 'hidden',
  },
  bubbleUser: {
    borderBottomRightRadius: 5,
    backgroundColor: ACCENT,
  },
  bubbleAI: {
    borderBottomLeftRadius: 5,
    backgroundColor: SURFACE2,
    borderWidth: 1,
    borderColor: BORDER,
  },
  text: { fontSize: 15, lineHeight: 22 },
  textUser: { color: '#fff', fontWeight: '500' },
  textAI: { color: TEXT_PRIMARY },
})

// ─── Typing indicator ─────────────────────────────────────────────────────────

function TypingIndicator({ character }: { character: Character }) {
  const dot1 = useSharedValue(0.3)
  const dot2 = useSharedValue(0.3)
  const dot3 = useSharedValue(0.3)

  useEffect(() => {
    const animate = (val: typeof dot1, delay: number) => {
      setTimeout(() => {
        const loop = () => {
          val.value = withTiming(1, { duration: 400 }, () => {
            val.value = withTiming(0.3, { duration: 400 }, loop)
          })
        }
        loop()
      }, delay)
    }
    animate(dot1, 0)
    animate(dot2, 150)
    animate(dot3, 300)
  }, [])

  const d1 = useAnimatedStyle(() => ({ opacity: dot1.value }))
  const d2 = useAnimatedStyle(() => ({ opacity: dot2.value }))
  const d3 = useAnimatedStyle(() => ({ opacity: dot3.value }))

  return (
    <View style={[mb.row, mb.rowAI, { paddingHorizontal: 12, marginVertical: 4 }]}>
      <View style={[mb.avatar, { backgroundColor: character.avatarColor + '33' }]}>
        <Text style={mb.avatarEmoji}>{character.avatarEmoji}</Text>
      </View>
      <View style={[mb.bubble, mb.bubbleAI, ti.wrap]}>
        <Animated.View style={[ti.dot, d1]} />
        <Animated.View style={[ti.dot, d2]} />
        <Animated.View style={[ti.dot, d3]} />
      </View>
    </View>
  )
}

const ti = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 12, paddingHorizontal: 16 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: TEXT_SECONDARY },
})

// ─── Quick replies ─────────────────────────────────────────────────────────────

const QUICK_REPLIES = [
  'Tell me about yourself',
  'What do you like to do?',
  "How are you feeling today?",
  "Let's roleplay a scenario",
]

// ─── Main screen ──────────────────────────────────────────────────────────────

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const insets = useSafeAreaInsets()
  const flatListRef = useRef<FlatList>(null)

  const { character, loading: charLoading } = useCharacter(id ?? '')
  const { messages, loading: msgLoading, saveMessage, clearConversation } = useChat(id ?? '')
  const loading = charLoading || msgLoading

  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [inputHeight, setInputHeight] = useState(40)
  const [clearModal, setClearModal] = useState(false)
  const [hasGreeted, setHasGreeted] = useState(false)

  // Send greeting on first open
  useEffect(() => {
    if (!loading && messages.length === 0 && character && !hasGreeted) {
      setHasGreeted(true)
      const greetMsg: Message = {
        id: `msg-greeting-${Date.now()}`,
        conversationId: `conv_${character.id}`,
        role: 'assistant',
        content: character.greeting,
        timestamp: Date.now(),
      }
      saveMessage(greetMsg)
    }
  }, [loading, messages.length, character, hasGreeted, saveMessage])

  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true })
    }, 100)
  }, [])

  useEffect(() => {
    if (messages.length > 0) scrollToBottom()
  }, [messages.length, scrollToBottom])

  const sendMessage = useCallback(async (text?: string) => {
    const content = (text ?? input).trim()
    if (!content || isTyping || !character) return

    setInput('')

    const userMsg: Message = {
      id: `msg-user-${Date.now()}`,
      conversationId: `conv_${character.id}`,
      role: 'user',
      content,
      timestamp: Date.now(),
    }

    await saveMessage(userMsg)
    setIsTyping(true)
    scrollToBottom()

    try {
      // Simulate realistic typing delay
      const delay = Math.random() * 1000 + 800
      await new Promise((r) => setTimeout(r, delay))

      const aiResponse = await getAIResponse(
        character.systemPrompt,
        character.name,
        messages,
        content
      )

      const aiMsg: Message = {
        id: `msg-ai-${Date.now()}`,
        conversationId: `conv_${character.id}`,
        role: 'assistant',
        content: aiResponse,
        timestamp: Date.now(),
      }

      await saveMessage(aiMsg)
    } catch (err) {
      console.error('[ChatScreen] AI error:', err)
    } finally {
      setIsTyping(false)
      scrollToBottom()
    }
  }, [input, isTyping, character, messages, saveMessage, scrollToBottom])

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

  const showQuickReplies = messages.length <= 1

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: BG }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      {/* ── Header ── */}
      <View style={[s.header, { paddingTop: insets.top + 8 }]}>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [s.headerBtn, pressed && { opacity: 0.7 }]}
        >
          <Ionicons name="chevron-back" size={22} color="#fff" />
        </Pressable>

        <Pressable
          onPress={() => router.push(`/character/${character.id}` as any)}
          style={s.headerCenter}
        >
          <View style={[s.headerAvatar, { backgroundColor: character.avatarColor + '44' }]}>
            <Text style={s.headerEmoji}>{character.avatarEmoji}</Text>
          </View>
          <View>
            <Text style={s.headerName}>{character.name}</Text>
            <Text style={s.headerStatus}>
              {isTyping ? 'typing...' : 'AI Character'}
            </Text>
          </View>
        </Pressable>

        <Pressable
          onPress={() => setClearModal(true)}
          style={({ pressed }) => [s.headerBtn, pressed && { opacity: 0.7 }]}
        >
          <Ionicons name="ellipsis-horizontal" size={20} color={TEXT_SECONDARY} />
        </Pressable>
      </View>

      {/* ── Messages ── */}
      {loading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={ACCENT} />
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(m) => m.id}
          renderItem={({ item, index }) => {
            const prevMsg = index > 0 ? messages[index - 1] : null
            const showAvatar = item.role === 'assistant' &&
              (!prevMsg || prevMsg.role !== 'assistant')
            return (
              <MessageBubble
                message={item}
                character={character}
                showAvatar={showAvatar}
              />
            )
          }}
          contentContainerStyle={s.messageList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={scrollToBottom}
          ListFooterComponent={isTyping ? <TypingIndicator character={character} /> : null}
        />
      )}

      {/* ── Quick replies ── */}
      {showQuickReplies && !loading && (
        <View style={s.quickReplies}>
          {QUICK_REPLIES.map((qr) => (
            <Pressable
              key={qr}
              onPress={() => sendMessage(qr)}
              style={({ pressed }) => [s.quickReply, pressed && { opacity: 0.75 }]}
            >
              <Text style={s.quickReplyText}>{qr}</Text>
            </Pressable>
          ))}
        </View>
      )}

      {/* ── Input bar ── */}
      <View style={[s.inputBar, { paddingBottom: insets.bottom + 8 }]}>
        <View style={s.inputWrap}>
          <TextInput
            style={[s.input, { height: Math.max(40, inputHeight) }]}
            placeholder={`Message ${character.name}...`}
            placeholderTextColor={TEXT_TERTIARY}
            value={input}
            onChangeText={setInput}
            multiline
            maxLength={500}
            onContentSizeChange={(e) => setInputHeight(Math.min(e.nativeEvent.contentSize.height, 120))}
            returnKeyType="default"
            blurOnSubmit={false}
          />
        </View>

        <Pressable
          onPress={() => sendMessage()}
          disabled={!input.trim() || isTyping}
          style={({ pressed }) => [
            s.sendBtn,
            (!input.trim() || isTyping) && s.sendBtnDisabled,
            pressed && { opacity: 0.8 },
          ]}
        >
          <LinearGradient
            colors={input.trim() && !isTyping ? [ACCENT, ACCENT2] : [SURFACE3, SURFACE3]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={s.sendGrad}
          >
            {isTyping ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="arrow-up" size={18} color={input.trim() ? '#fff' : TEXT_TERTIARY} />
            )}
          </LinearGradient>
        </Pressable>
      </View>

      {/* ── Clear conversation modal ── */}
      <AlertModal
        visible={clearModal}
        title="Clear conversation?"
        message={`This will delete your entire chat history with ${character.name}. This cannot be undone.`}
        buttons={[
          { text: 'Cancel', style: 'cancel', onPress: () => setClearModal(false) },
          {
            text: 'Clear',
            style: 'destructive',
            onPress: () => { setClearModal(false); clearConversation() },
          },
        ]}
        onDismiss={() => setClearModal(false)}
      />
    </KeyboardAvoidingView>
  )
}

const s = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: BORDER,
    backgroundColor: BG,
    gap: 8,
  },
  headerBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerEmoji: { fontSize: 18 },
  headerName: { fontSize: 15.5, fontWeight: '700', color: TEXT_PRIMARY },
  headerStatus: { fontSize: 11.5, color: TEXT_TERTIARY },
  messageList: { paddingTop: 12, paddingBottom: 12 },
  quickReplies: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  quickReply: {
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: SURFACE,
  },
  quickReplyText: { fontSize: 12.5, color: TEXT_SECONDARY, fontWeight: '500' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingTop: 8,
    gap: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: BORDER,
    backgroundColor: BG,
  },
  inputWrap: {
    flex: 1,
    backgroundColor: SURFACE,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BORDER,
    paddingHorizontal: 14,
    paddingVertical: 10,
    justifyContent: 'center',
  },
  input: {
    color: TEXT_PRIMARY,
    fontSize: 15,
    lineHeight: 20,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
    flexShrink: 0,
  },
  sendBtnDisabled: { opacity: 0.6 },
  sendGrad: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
