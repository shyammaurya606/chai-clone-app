/**
 * useCharacter — returns a character by ID from both
 * the built-in list and user-created custom characters.
 */

import { useState, useEffect } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { getCharacterById, type Character } from '@/lib/characterData'

const CUSTOM_CHARS_KEY = 'chai_custom_characters'

export function useCharacter(id: string): { character: Character | null; loading: boolean } {
  const [customChar, setCustomChar] = useState<Character | null>(null)
  const [loading, setLoading] = useState(true)

  // First check built-in list
  const builtIn = getCharacterById(id)

  useEffect(() => {
    if (builtIn) {
      setLoading(false)
      return
    }

    // Load from custom chars
    AsyncStorage.getItem(CUSTOM_CHARS_KEY)
      .then((raw) => {
        if (raw) {
          const chars: Character[] = JSON.parse(raw)
          const found = chars.find((c) => c.id === id)
          setCustomChar(found ?? null)
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [id, builtIn])

  return {
    character: builtIn ?? customChar,
    loading,
  }
}
