/**
 * Conversation & Message storage using AsyncStorage.
 *
 * All chat data is persisted locally on device.
 * Replace with Supabase calls when backend is ready.
 */

import { useState, useEffect, useCallback } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Message, Conversation } from '@/lib/characterData'

const CONVERSATIONS_KEY = 'chai_conversations'
const MESSAGES_PREFIX = 'chai_messages_'

// ─── Load all conversations ───────────────────────────────────────────────────

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(CONVERSATIONS_KEY)
      if (raw) {
        const parsed: Conversation[] = JSON.parse(raw)
        // Sort by most recent
        parsed.sort((a, b) => b.lastMessageAt - a.lastMessageAt)
        setConversations(parsed)
      }
    } catch (e) {
      console.error('[useConversations] load error:', e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return { conversations, loading, refresh: load }
}

// ─── Single conversation ──────────────────────────────────────────────────────

export function useChat(characterId: string) {
  const [messages, setMessages] = useState<Message[]>([])
  const [conversation, setConversation] = useState<Conversation | null>(null)
  const [loading, setLoading] = useState(true)

  const conversationId = `conv_${characterId}`

  const loadMessages = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(MESSAGES_PREFIX + conversationId)
      if (raw) {
        setMessages(JSON.parse(raw))
      }

      const convsRaw = await AsyncStorage.getItem(CONVERSATIONS_KEY)
      if (convsRaw) {
        const convs: Conversation[] = JSON.parse(convsRaw)
        const found = convs.find((c) => c.id === conversationId)
        if (found) setConversation(found)
      }
    } catch (e) {
      console.error('[useChat] load error:', e)
    } finally {
      setLoading(false)
    }
  }, [conversationId])

  useEffect(() => {
    loadMessages()
  }, [loadMessages])

  const saveMessage = useCallback(async (message: Message) => {
    try {
      const raw = await AsyncStorage.getItem(MESSAGES_PREFIX + conversationId)
      const existing: Message[] = raw ? JSON.parse(raw) : []
      const updated = [...existing, message]

      // Keep only last 100 messages for performance
      const trimmed = updated.slice(-100)
      await AsyncStorage.setItem(MESSAGES_PREFIX + conversationId, JSON.stringify(trimmed))
      setMessages(trimmed)

      // Update conversation metadata
      const convsRaw = await AsyncStorage.getItem(CONVERSATIONS_KEY)
      const convs: Conversation[] = convsRaw ? JSON.parse(convsRaw) : []
      const existing_conv = convs.find((c) => c.id === conversationId)

      const updatedConv: Conversation = {
        id: conversationId,
        characterId,
        userId: 'local',
        lastMessage: message.content.slice(0, 80),
        lastMessageAt: message.timestamp,
        messageCount: (existing_conv?.messageCount ?? 0) + 1,
        createdAt: existing_conv?.createdAt ?? message.timestamp,
      }

      const updatedConvs = [
        updatedConv,
        ...convs.filter((c) => c.id !== conversationId),
      ]

      await AsyncStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(updatedConvs))
      setConversation(updatedConv)
    } catch (e) {
      console.error('[useChat] saveMessage error:', e)
    }
  }, [conversationId, characterId])

  const clearConversation = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(MESSAGES_PREFIX + conversationId)

      const convsRaw = await AsyncStorage.getItem(CONVERSATIONS_KEY)
      if (convsRaw) {
        const convs: Conversation[] = JSON.parse(convsRaw)
        const updated = convs.filter((c) => c.id !== conversationId)
        await AsyncStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(updated))
      }

      setMessages([])
      setConversation(null)
    } catch (e) {
      console.error('[useChat] clearConversation error:', e)
    }
  }, [conversationId])

  return {
    messages,
    conversation,
    loading,
    saveMessage,
    clearConversation,
    refresh: loadMessages,
  }
}

// ─── Custom characters ────────────────────────────────────────────────────────

const CUSTOM_CHARS_KEY = 'chai_custom_characters'

export function useCustomCharacters() {
  const [customChars, setCustomChars] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(CUSTOM_CHARS_KEY)
      if (raw) setCustomChars(JSON.parse(raw))
    } catch (e) {
      console.error('[useCustomChars] load error:', e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const saveCharacter = useCallback(async (character: any) => {
    try {
      const raw = await AsyncStorage.getItem(CUSTOM_CHARS_KEY)
      const existing = raw ? JSON.parse(raw) : []
      const updated = [character, ...existing.filter((c: any) => c.id !== character.id)]
      await AsyncStorage.setItem(CUSTOM_CHARS_KEY, JSON.stringify(updated))
      setCustomChars(updated)
    } catch (e) {
      console.error('[useCustomChars] save error:', e)
    }
  }, [])

  const deleteCharacter = useCallback(async (id: string) => {
    try {
      const raw = await AsyncStorage.getItem(CUSTOM_CHARS_KEY)
      const existing = raw ? JSON.parse(raw) : []
      const updated = existing.filter((c: any) => c.id !== id)
      await AsyncStorage.setItem(CUSTOM_CHARS_KEY, JSON.stringify(updated))
      setCustomChars(updated)
    } catch (e) {
      console.error('[useCustomChars] delete error:', e)
    }
  }, [])

  return { customChars, loading, saveCharacter, deleteCharacter, refresh: load }
}
