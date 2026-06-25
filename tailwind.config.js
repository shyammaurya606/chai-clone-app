/** @type {import('tailwindcss').Config} */

// 🎨 BRAND: Change 'accent' to your brand color.
// All NativeWind classes using bg-accent, text-accent, border-accent update automatically.
// Also update Theme.accent in lib/theme.ts to match.

module.exports = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        background: '#0a0a0f',
        accent: '#a855f7',      // 🎨 BRAND: ChaiAI purple
        accent2: '#ec4899',
        surface: '#14141e',
        surface2: '#1e1e2e',
        muted: '#6b7280',
      },
    },
  },
  plugins: [],
}
