/**
 * Character Creator Screen
 * CHAI Clone — Create custom AI companions
 */

import { useState } from 'react'
import {
  View,
  ScrollView,
  StyleSheet,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { Text } from '@/components/ui/Text'
import { Card } from '@/components/ui/Card'
import {
  ACCENT, ACCENT2, ACCENT_DIM, BG, SURFACE, SURFACE2, SURFACE3,
  TEXT_PRIMARY, TEXT_SECONDARY, TEXT_TERTIARY, BORDER, ERROR,
} from '@/lib/theme'
import { CHARACTER_CATEGORIES, type CharacterCategory } from '@/lib/constants'
import { useCustomCharacters } from '@/hooks/useConversations'
import { useToast } from '@/contexts/ToastContext'

// ─── Avatar emoji picker ──────────────────────────────────────────────────────
const AVATAR_EMOJIS = [
  '😊', '😎', '🤓', '😈', '🥰', '😍', '🤩', '😏',
  '🧙', '🧝', '🧛', '🧟', '👸', '🤴', '🦸', '🦹',
  '🐉', '🦊', '🐺', '🦁', '🐯', '🐱', '🌸', '⚔️',
  '🚀', '🌙', '⭐', '💎', '🔥', '🌊', '🌿', '💫',
]

const AVATAR_COLORS = [
  '#7c3aed', '#a855f7', '#ec4899', '#f43f5e', '#ef4444',
  '#f97316', '#eab308', '#22c55e', '#10b981', '#06b6d4',
  '#3b82f6', '#6366f1', '#8b5cf6', '#d946ef',
]

const PERSONALITY_PRESETS = [
  { label: 'Warm & Caring', value: 'Warm, empathetic, supportive, gentle, kind, attentive, patient' },
  { label: 'Bold & Adventurous', value: 'Brave, adventurous, bold, energetic, impulsive, passionate, daring' },
  { label: 'Witty & Sarcastic', value: 'Witty, sarcastic, clever, sharp, quick-witted, dry humor, smart' },
  { label: 'Mysterious & Dark', value: 'Mysterious, cryptic, dark, intriguing, philosophical, brooding, intense' },
  { label: 'Playful & Flirty', value: 'Playful, flirty, charming, fun, teasing, lighthearted, spontaneous' },
  { label: 'Wise & Stoic', value: 'Wise, calm, measured, stoic, thoughtful, deep, philosophical, composed' },
]

// ─── Input field ──────────────────────────────────────────────────────────────

function InputLabel({ label, required }: { label: string; required?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 8 }}>
      <Text style={il.label}>{label}</Text>
      {required && <Text style={il.required}>*</Text>}
    </View>
  )
}

const il = StyleSheet.create({
  label: { fontSize: 12, fontWeight: '700', color: TEXT_TERTIARY, letterSpacing: 0.5, textTransform: 'uppercase' },
  required: { fontSize: 12, color: ACCENT, fontWeight: '700' },
})

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
  required = false,
  maxLength,
  hint,
}: {
  label: string
  value: string
  onChangeText: (v: string) => void
  placeholder: string
  multiline?: boolean
  required?: boolean
  maxLength?: number
  hint?: string
}) {
  return (
    <View style={f.wrap}>
      <InputLabel label={label} required={required} />
      <View style={[f.inputWrap, multiline && f.inputWrapMulti]}>
        <TextInput
          style={[f.input, multiline && f.inputMulti]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={TEXT_TERTIARY}
          multiline={multiline}
          maxLength={maxLength}
          textAlignVertical={multiline ? 'top' : 'center'}
        />
      </View>
      {(hint || maxLength) && (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
          {hint && <Text style={f.hint}>{hint}</Text>}
          {maxLength && <Text style={f.count}>{value.length}/{maxLength}</Text>}
        </View>
      )}
    </View>
  )
}

const f = StyleSheet.create({
  wrap: { gap: 0 },
  inputWrap: {
    backgroundColor: SURFACE,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  inputWrapMulti: { minHeight: 80 },
  input: { color: TEXT_PRIMARY, fontSize: 15, lineHeight: 22 },
  inputMulti: { minHeight: 70 },
  hint: { fontSize: 11, color: TEXT_TERTIARY },
  count: { fontSize: 11, color: TEXT_TERTIARY },
})

// ─── Main screen ──────────────────────────────────────────────────────────────

type Step = 'identity' | 'personality' | 'backstory' | 'review'

export default function CreateCharacterScreen() {
  const insets = useSafeAreaInsets()
  const { saveCharacter } = useCustomCharacters()
  const { showToast } = useToast()

  const [step, setStep] = useState<Step>('identity')
  const [saving, setSaving] = useState(false)

  // Form state
  const [name, setName] = useState('')
  const [tagline, setTagline] = useState('')
  const [selectedEmoji, setSelectedEmoji] = useState('😊')
  const [selectedColor, setSelectedColor] = useState(AVATAR_COLORS[0])
  const [category, setCategory] = useState<CharacterCategory>('romance')
  const [personality, setPersonality] = useState('')
  const [backstory, setBackstory] = useState('')
  const [greeting, setGreeting] = useState('')
  const [description, setDescription] = useState('')

  const steps: Step[] = ['identity', 'personality', 'backstory', 'review']
  const currentStepIdx = steps.indexOf(step)
  const progress = (currentStepIdx + 1) / steps.length

  const canProceed = () => {
    if (step === 'identity') return name.trim().length >= 2 && tagline.trim().length >= 5
    if (step === 'personality') return personality.trim().length >= 10
    if (step === 'backstory') return true
    return true
  }

  const goNext = () => {
    const next = steps[currentStepIdx + 1]
    if (next) setStep(next)
  }

  const goBack = () => {
    if (step === 'identity') {
      router.back()
    } else {
      const prev = steps[currentStepIdx - 1]
      if (prev) setStep(prev)
    }
  }

  const handleSave = async () => {
    if (!name.trim()) return
    setSaving(true)

    try {
      const character = {
        id: `custom-${Date.now()}`,
        name: name.trim(),
        tagline: tagline.trim(),
        description: description.trim() || tagline.trim(),
        personality: personality.trim(),
        backstory: backstory.trim() || `${name} is a unique character with an interesting story.`,
        category,
        avatarEmoji: selectedEmoji,
        avatarColor: selectedColor,
        chatCount: 0,
        likes: 0,
        creator: 'You',
        isOfficial: false,
        isTrending: false,
        isFeatured: false,
        systemPrompt: `You are ${name.trim()}. ${personality.trim() ? `Your personality: ${personality.trim()}.` : ''} ${backstory.trim() ? `Your backstory: ${backstory.trim()}.` : ''} Stay fully in character at all times. Respond naturally and consistently with your personality. Never break character.`,
        greeting: greeting.trim() || `Hi! I'm ${name.trim()}. ${tagline.trim()}. I'm so glad you're here — let's talk!`,
        tags: [category, 'custom'],
        createdAt: new Date().toISOString(),
      }

      await saveCharacter(character)
      showToast(`${name} created! Let's chat 🎉`, 'success')
      router.replace(`/chat/${character.id}` as any)
    } catch (err) {
      showToast('Failed to create character. Please try again.', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: BG }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* ── Header ── */}
      <View style={[s.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={goBack} style={({ pressed }) => [s.backBtn, pressed && { opacity: 0.7 }]}>
          <Ionicons name="chevron-back" size={22} color="#fff" />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={s.headerTitle}>Create Character</Text>
          <Text style={s.headerStep}>
            Step {currentStepIdx + 1} of {steps.length} — {step.charAt(0).toUpperCase() + step.slice(1)}
          </Text>
        </View>
      </View>

      {/* ── Progress bar ── */}
      <View style={s.progressBar}>
        <View style={[s.progressFill, { width: `${progress * 100}%` }]} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[s.scroll, { paddingBottom: 120 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Step 1: Identity ── */}
        {step === 'identity' && (
          <View style={s.stepContent}>
            <Text style={s.stepTitle}>Give your character an identity</Text>
            <Text style={s.stepSub}>Choose how your character looks and what they're about</Text>

            {/* Emoji picker */}
            <View style={s.section}>
              <InputLabel label="Avatar Emoji" required />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.emojiRow}>
                {AVATAR_EMOJIS.map((emoji) => (
                  <Pressable
                    key={emoji}
                    onPress={() => setSelectedEmoji(emoji)}
                    style={[s.emojiBtn, selectedEmoji === emoji && s.emojiBtnActive]}
                  >
                    <Text style={s.emojiText}>{emoji}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            {/* Color picker */}
            <View style={s.section}>
              <InputLabel label="Avatar Color" required />
              <View style={s.colorRow}>
                {AVATAR_COLORS.map((color) => (
                  <Pressable
                    key={color}
                    onPress={() => setSelectedColor(color)}
                    style={[s.colorBtn, { backgroundColor: color }, selectedColor === color && s.colorBtnActive]}
                  >
                    {selectedColor === color && (
                      <Ionicons name="checkmark" size={14} color="#fff" />
                    )}
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Preview */}
            <Card style={s.previewCard}>
              <View style={[s.previewAvatar, { backgroundColor: selectedColor + '33' }]}>
                <Text style={s.previewEmoji}>{selectedEmoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.previewName}>{name || 'Character Name'}</Text>
                <Text style={s.previewTagline} numberOfLines={1}>{tagline || 'Your character tagline...'}</Text>
              </View>
            </Card>

            <Field
              label="Character Name"
              value={name}
              onChangeText={setName}
              placeholder="e.g. Luna, Kai, Aria..."
              required
              maxLength={30}
            />

            <Field
              label="Tagline"
              value={tagline}
              onChangeText={setTagline}
              placeholder="e.g. Your mysterious guide through the stars"
              required
              maxLength={80}
              hint="A short, catchy one-liner"
            />

            {/* Category */}
            <View>
              <InputLabel label="Category" required />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.catRow}>
                {CHARACTER_CATEGORIES.filter((c) => c.key !== 'all' && c.key !== 'trending').map((cat) => (
                  <Pressable
                    key={cat.key}
                    onPress={() => setCategory(cat.key as CharacterCategory)}
                    style={[s.catChip, category === cat.key && s.catChipActive]}
                  >
                    <Text style={[s.catText, category === cat.key && s.catTextActive]}>{cat.label}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          </View>
        )}

        {/* ── Step 2: Personality ── */}
        {step === 'personality' && (
          <View style={s.stepContent}>
            <Text style={s.stepTitle}>Define their personality</Text>
            <Text style={s.stepSub}>What makes {name || 'your character'} unique?</Text>

            <Text style={s.presetLabel}>PERSONALITY PRESETS</Text>
            <View style={s.presetGrid}>
              {PERSONALITY_PRESETS.map((preset) => (
                <Pressable
                  key={preset.label}
                  onPress={() => setPersonality(preset.value)}
                  style={[s.presetBtn, personality === preset.value && s.presetBtnActive]}
                >
                  <Text style={[s.presetText, personality === preset.value && s.presetTextActive]}>
                    {preset.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Field
              label="Personality Traits"
              value={personality}
              onChangeText={setPersonality}
              placeholder="e.g. Warm, mysterious, sarcastic, brave, protective..."
              multiline
              required
              maxLength={200}
              hint="Describe their core traits and how they interact"
            />

            <Field
              label="Short Description"
              value={description}
              onChangeText={setDescription}
              placeholder="A brief description of who this character is..."
              multiline
              maxLength={200}
            />
          </View>
        )}

        {/* ── Step 3: Backstory ── */}
        {step === 'backstory' && (
          <View style={s.stepContent}>
            <Text style={s.stepTitle}>Tell their story</Text>
            <Text style={s.stepSub}>A good backstory makes conversations feel real</Text>

            <Field
              label="Backstory"
              value={backstory}
              onChangeText={setBackstory}
              placeholder={`${name || 'Your character'} grew up in a world where...`}
              multiline
              maxLength={500}
              hint="What shaped this character? Their past, origins, motivations?"
            />

            <Field
              label="Opening Greeting"
              value={greeting}
              onChangeText={setGreeting}
              placeholder={`Hi! I'm ${name || 'here'}... what brings you to chat with me?`}
              multiline
              maxLength={200}
              hint="The first message your character sends. Make it engaging!"
            />
          </View>
        )}

        {/* ── Step 4: Review ── */}
        {step === 'review' && (
          <View style={s.stepContent}>
            <Text style={s.stepTitle}>Review your character</Text>
            <Text style={s.stepSub}>Everything looks good? Let's bring them to life!</Text>

            {/* Character card preview */}
            <Card style={s.reviewCard}>
              <LinearGradient
                colors={[selectedColor + '33', 'transparent']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFillObject}
              />
              <View style={s.reviewTop}>
                <View style={[s.reviewAvatar, { backgroundColor: selectedColor + '33' }]}>
                  <Text style={s.reviewEmoji}>{selectedEmoji}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.reviewName}>{name}</Text>
                  <Text style={s.reviewTagline}>{tagline}</Text>
                  <View style={s.reviewBadgeRow}>
                    <View style={s.reviewBadge}>
                      <Text style={s.reviewBadgeText}>{CHARACTER_CATEGORIES.find((c) => c.key === category)?.label}</Text>
                    </View>
                    <View style={s.reviewBadge}>
                      <Text style={s.reviewBadgeText}>Your Creation</Text>
                    </View>
                  </View>
                </View>
              </View>
            </Card>

            {/* Details */}
            <Card style={s.detailCard}>
              <View style={s.detailRow}>
                <Text style={s.detailLabel}>Personality</Text>
                <Text style={s.detailValue} numberOfLines={2}>{personality || '—'}</Text>
              </View>
              <View style={[s.detailRow, { borderBottomWidth: 0 }]}>
                <Text style={s.detailLabel}>Backstory</Text>
                <Text style={s.detailValue} numberOfLines={2}>
                  {backstory || `${name} has a unique and interesting story.`}
                </Text>
              </View>
            </Card>

            {/* Greeting preview */}
            {greeting.trim().length > 0 && (
              <View style={s.greetingPreview}>
                <Text style={s.greetingPreviewLabel}>OPENING MESSAGE</Text>
                <View style={s.greetingBubble}>
                  <Text style={s.greetingBubbleText}>{greeting}</Text>
                </View>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* ── Bottom bar ── */}
      <View style={[s.bottomBar, { paddingBottom: insets.bottom + 16 }]}>
        <LinearGradient
          colors={[BG + '00', BG + 'dd', BG]}
          style={StyleSheet.absoluteFillObject}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 0.5 }}
        />
        <Pressable
          onPress={step === 'review' ? handleSave : goNext}
          disabled={!canProceed() || saving}
          style={({ pressed }) => [
            s.nextBtn,
            (!canProceed() || saving) && s.nextBtnDisabled,
            pressed && { opacity: 0.88 },
          ]}
        >
          <LinearGradient
            colors={canProceed() && !saving ? [ACCENT, ACCENT2] : [SURFACE3, SURFACE3]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={s.nextGrad}
          >
            <Text style={[s.nextBtnText, (!canProceed() || saving) && s.nextBtnTextDisabled]}>
              {saving
                ? 'Creating...'
                : step === 'review'
                ? `Create ${name || 'Character'} ✨`
                : 'Continue'}
            </Text>
            {!saving && <Ionicons name="arrow-forward" size={18} color={canProceed() ? '#fff' : TEXT_TERTIARY} />}
          </LinearGradient>
        </Pressable>

        {!canProceed() && step === 'identity' && (
          <Text style={s.validationHint}>Name and tagline are required to continue</Text>
        )}
        {!canProceed() && step === 'personality' && (
          <Text style={s.validationHint}>Add personality traits to continue</Text>
        )}
      </View>
    </KeyboardAvoidingView>
  )
}

const s = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: BORDER,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 16, fontWeight: '800', color: TEXT_PRIMARY },
  headerStep: { fontSize: 12, color: TEXT_TERTIARY, marginTop: 2 },
  progressBar: {
    height: 3,
    backgroundColor: SURFACE,
  },
  progressFill: {
    height: '100%',
    backgroundColor: ACCENT,
    borderRadius: 2,
  },
  scroll: { paddingHorizontal: 16, paddingTop: 20, gap: 16 },
  stepContent: { gap: 16 },
  stepTitle: { fontSize: 22, fontWeight: '800', color: TEXT_PRIMARY, letterSpacing: -0.4 },
  stepSub: { fontSize: 14, color: TEXT_SECONDARY, marginTop: -8 },
  section: { gap: 8 },
  emojiRow: { gap: 8, paddingBottom: 4 },
  emojiBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: SURFACE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiBtnActive: {
    borderColor: ACCENT,
    backgroundColor: ACCENT_DIM,
  },
  emojiText: { fontSize: 22 },
  colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  colorBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorBtnActive: {
    borderWidth: 3,
    borderColor: '#fff',
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: SURFACE2,
  },
  previewAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewEmoji: { fontSize: 26 },
  previewName: { fontSize: 16, fontWeight: '700', color: TEXT_PRIMARY },
  previewTagline: { fontSize: 12.5, color: TEXT_SECONDARY, marginTop: 2 },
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
    backgroundColor: ACCENT_DIM,
    borderColor: ACCENT + '60',
  },
  catText: { fontSize: 12.5, color: TEXT_SECONDARY, fontWeight: '600' },
  catTextActive: { color: ACCENT },
  presetLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: TEXT_TERTIARY,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  presetGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  presetBtn: {
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: SURFACE,
  },
  presetBtnActive: {
    backgroundColor: ACCENT_DIM,
    borderColor: ACCENT + '60',
  },
  presetText: { fontSize: 12.5, color: TEXT_SECONDARY, fontWeight: '600' },
  presetTextActive: { color: ACCENT },
  reviewCard: { overflow: 'hidden', gap: 0 },
  reviewTop: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  reviewAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewEmoji: { fontSize: 30 },
  reviewName: { fontSize: 20, fontWeight: '800', color: TEXT_PRIMARY, letterSpacing: -0.3 },
  reviewTagline: { fontSize: 13, color: TEXT_SECONDARY, marginTop: 3, lineHeight: 18 },
  reviewBadgeRow: { flexDirection: 'row', gap: 6, marginTop: 8, flexWrap: 'wrap' },
  reviewBadge: {
    backgroundColor: SURFACE2,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  reviewBadgeText: { fontSize: 11, color: TEXT_TERTIARY, fontWeight: '600' },
  detailCard: { gap: 0, padding: 0, overflow: 'hidden' },
  detailRow: {
    flexDirection: 'row',
    gap: 12,
    padding: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: BORDER,
  },
  detailLabel: { fontSize: 12, fontWeight: '700', color: TEXT_TERTIARY, width: 90 },
  detailValue: { flex: 1, fontSize: 13.5, color: TEXT_SECONDARY, lineHeight: 20 },
  greetingPreview: { gap: 8 },
  greetingPreviewLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: TEXT_TERTIARY,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  greetingBubble: {
    backgroundColor: SURFACE2,
    borderRadius: 14,
    borderTopLeftRadius: 4,
    padding: 14,
    borderWidth: 1,
    borderColor: BORDER,
  },
  greetingBubbleText: { fontSize: 14, color: TEXT_PRIMARY, lineHeight: 22 },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingTop: 24,
    gap: 8,
    alignItems: 'center',
  },
  nextBtn: { width: '100%', borderRadius: 16, overflow: 'hidden' },
  nextBtnDisabled: { opacity: 0.5 },
  nextGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  nextBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  nextBtnTextDisabled: { color: TEXT_TERTIARY },
  validationHint: { fontSize: 12, color: TEXT_TERTIARY, textAlign: 'center' },
})
