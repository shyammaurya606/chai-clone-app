/**
 * Search screen — redirects to Explore tab with focus
 */
import { useEffect } from 'react'
import { router } from 'expo-router'

export default function SearchScreen() {
  useEffect(() => {
    router.replace('/(tabs)/explore')
  }, [])
  return null
}
