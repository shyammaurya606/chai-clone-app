/**
 * 🏷️ CHAI Clone — App Identity
 */

/** Display name shown in headers, onboarding, and the landing page. */
export const APP_NAME = 'ChaiAI'

/** URL scheme matching expo.scheme in app.json */
export const APP_SCHEME = 'chaiclone'

/** Support email shown on the Support screen. */
export const APP_SUPPORT_EMAIL = 'support@chaiclone.app'

/** Documentation URL shown on the Support screen. */
export const APP_DOCS_URL = 'https://chaiclone.app/docs'

/** One-liner shown on the landing page below the app name. */
export const APP_TAGLINE = 'Chat with AI companions that feel real.'

/** Short description used in marketing / onboarding contexts. */
export const APP_DESCRIPTION =
  'Discover thousands of unique AI characters. Roleplay, chat, and create your own AI companion with a personality that\'s entirely yours.'

/** Maximum messages stored per conversation (memory window) */
export const MAX_CONVERSATION_MEMORY = 50

/** Categories for character browsing */
export const CHARACTER_CATEGORIES = [
  { key: 'all', label: 'For You' },
  { key: 'trending', label: '🔥 Trending' },
  { key: 'romance', label: '💕 Romance' },
  { key: 'adventure', label: '⚔️ Adventure' },
  { key: 'anime', label: '🌸 Anime' },
  { key: 'fantasy', label: '✨ Fantasy' },
  { key: 'comedy', label: '😂 Comedy' },
  { key: 'horror', label: '👻 Horror' },
  { key: 'celebrity', label: '⭐ Celebrity' },
  { key: 'helper', label: '🤖 Helper' },
] as const

export type CharacterCategory = typeof CHARACTER_CATEGORIES[number]['key']
