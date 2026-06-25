/**
 * Profile Tab — CHAI Clone
 */

import { useState } from 'react'
import { View, ScrollView, StyleSheet, Pressable } from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { Text } from '@/components/ui/Text'
import { Card } from '@/components/ui/Card'
import { AlertModal } from '@/components/ui/AppModal'
import SettingsRow from '@/components/ui/SettingsRow'
import { useSubscription } from '@/contexts/SubscriptionContext'
import { logoutRevenueCat } from '@/lib/purchases'
import { supabase } from '@/lib/supabase'
import { track } from '@/lib/analytics'
import { adjustBrightness } from '@/lib/utils'
import {
  ACCENT, ACCENT2, ACCENT_BORDER, ACCENT_DIM,
  BG, SURFACE, SURFACE2,
  TEXT_PRIMARY, TEXT_SECONDARY, TEXT_TERTIARY, BORDER,
} from '@/lib/theme'
import { TAB_BAR_CLEARANCE } from '@/components/TabBar'
import { demoUser } from '@/lib/mockData'
import { useProfile } from '@/hooks/useProfile'
import { useCustomCharacters } from '@/hooks/useConversations'
import { useConversations } from '@/hooks/useConversations'

export default function ProfileScreen() {
  const insets = useSafeAreaInsets()
  const { isPremium, customerInfo } = useSubscription()
  const { data: profile } = useProfile()
  const { customChars } = useCustomCharacters()
  const { conversations } = useConversations()
  const [signOutModal, setSignOutModal] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [errorModal, setErrorModal] = useState<string | null>(null)

  const expiryMs = customerInfo?.entitlements.active['premium']?.expirationDate
  const expiryDate = expiryMs
    ? new Date(expiryMs).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    : null

  async function handleSignOut() {
    setSigningOut(true)
    try {
      track('logout')
      await logoutRevenueCat()
      const { error } = await supabase.auth.signOut()
      if (error) throw error
    } catch (e: any) {
      setErrorModal(e?.message ?? 'Sign out failed. Please try again.')
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: BG }}
      contentContainerStyle={[s.container, { paddingTop: insets.top + 16, paddingBottom: TAB_BAR_CLEARANCE + 16 }]}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Hero card ── */}
      <Card style={s.heroCard}>
        <LinearGradient
          colors={[ACCENT + '25', ACCENT2 + '10', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />

        <View style={s.avatarWrap}>
          <Text style={s.avatarText}>{profile?.initials ?? demoUser.initials}</Text>
          {isPremium && (
            <View style={s.premiumDot}>
              <Ionicons name="sparkles" size={10} color="#fff" />
            </View>
          )}
        </View>

        <Text style={s.name}>{profile?.fullName ?? demoUser.fullName}</Text>
        <Text style={s.metaText}>{profile?.email ?? demoUser.email}</Text>

        {/* Stats */}
        <View style={s.statsRow}>
          <View style={s.statItem}>
            <Text style={s.statVal}>{conversations.length}</Text>
            <Text style={s.statLabel}>Chats</Text>
          </View>
          <View style={s.statDiv} />
          <View style={s.statItem}>
            <Text style={s.statVal}>{customChars.length}</Text>
            <Text style={s.statLabel}>Characters</Text>
          </View>
          <View style={s.statDiv} />
          <View style={s.statItem}>
            <Text style={s.statVal}>
              {conversations.reduce((a, c) => a + c.messageCount, 0)}
            </Text>
            <Text style={s.statLabel}>Messages</Text>
          </View>
        </View>
      </Card>

      {/* ── Subscription card ── */}
      {isPremium ? (
        <Card style={[s.planCard, { borderColor: ACCENT_BORDER }]}>
          <View style={s.planTop}>
            <View style={s.planBadge}>
              <Ionicons name="sparkles" size={11} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.planTitle}>Premium Active</Text>
              <Text style={s.planSub}>{expiryDate ? `Renews ${expiryDate}` : 'Billing cycle active'}</Text>
            </View>
            <Pressable onPress={() => router.push('/upgrade')} style={s.manageBtn}>
              <Text style={s.manageBtnText}>Manage</Text>
            </Pressable>
          </View>
        </Card>
      ) : (
        <Pressable onPress={() => router.push('/upgrade')} style={s.upgradeCard}>
          <LinearGradient
            colors={[ACCENT, ACCENT2]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFillObject}
          />
          <Ionicons name="sparkles" size={16} color="#fff" />
          <View style={{ flex: 1 }}>
            <Text style={s.upgradeTitle}>Upgrade to Premium</Text>
            <Text style={s.upgradeSub}>Unlimited chats, exclusive characters, and more</Text>
          </View>
          <Ionicons name="chevron-forward" size={17} color="rgba(255,255,255,0.8)" />
        </Pressable>
      )}

      {/* ── My Characters ── */}
      {customChars.length > 0 && (
        <>
          <Text style={s.sectionTitle}>My Characters</Text>
          <Card compact style={s.sectionCard}>
            {customChars.map((char, idx) => (
              <Pressable
                key={char.id}
                onPress={() => router.push(`/character/${char.id}` as any)}
                style={[
                  s.charRow,
                  idx < customChars.length - 1 && s.charRowDivider,
                ]}
              >
                <View style={[s.charAvatar, { backgroundColor: (char.avatarColor ?? '#7c3aed') + '33' }]}>
                  <Text style={s.charEmoji}>{char.avatarEmoji}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.charName}>{char.name}</Text>
                  <Text style={s.charTagline} numberOfLines={1}>{char.tagline}</Text>
                </View>
                <Pressable
                  onPress={() => router.push(`/chat/${char.id}` as any)}
                  style={s.chatBtn}
                >
                  <Ionicons name="chatbubble" size={14} color={ACCENT} />
                </Pressable>
              </Pressable>
            ))}
          </Card>
        </>
      )}

      {/* ── Create character button ── */}
      <Pressable
        onPress={() => router.push('/create-character' as any)}
        style={({ pressed }) => [s.createBtn, pressed && { opacity: 0.8 }]}
      >
        <View style={s.createBtnIcon}>
          <Ionicons name="add" size={18} color={ACCENT} />
        </View>
        <Text style={s.createBtnText}>Create a New Character</Text>
        <Ionicons name="chevron-forward" size={16} color={TEXT_TERTIARY} />
      </Pressable>

      {/* ── Account ── */}
      <Text style={s.sectionTitle}>Account</Text>
      <Card compact style={s.sectionCard}>
        <SettingsRow icon="settings-outline" label="Settings" onPress={() => router.push('/settings')} />
        <SettingsRow icon="help-buoy-outline" label="Support" onPress={() => router.push('/support')} />
        <SettingsRow icon="document-text-outline" label="Privacy Policy" onPress={() => router.push('/privacy')} />
        <SettingsRow icon="shield-checkmark-outline" label="Terms of Service" onPress={() => router.push('/terms')} last={true} />
      </Card>

      {/* ── Sign out ── */}
      <Pressable
        onPress={() => setSignOutModal(true)}
        disabled={signingOut}
        style={({ pressed }) => [s.signOutBtn, (pressed || signingOut) && { opacity: 0.72 }]}
      >
        <Ionicons name="log-out-outline" size={17} color="rgba(255,255,255,0.45)" />
        <Text style={s.signOutText}>{signingOut ? 'Signing out…' : 'Sign out'}</Text>
      </Pressable>

      <AlertModal
        visible={signOutModal}
        title="Sign out"
        message="You will be signed out of your account."
        buttons={[
          { text: 'Cancel', style: 'cancel', onPress: () => setSignOutModal(false) },
          { text: 'Sign out', style: 'destructive', onPress: () => { setSignOutModal(false); handleSignOut() } },
        ]}
        onDismiss={() => setSignOutModal(false)}
      />

      <AlertModal
        visible={!!errorModal}
        title="Error"
        message={errorModal ?? ''}
        buttons={[{ text: 'OK', onPress: () => setErrorModal(null) }]}
        onDismiss={() => setErrorModal(null)}
      />
    </ScrollView>
  )
}

const s = StyleSheet.create({
  container: { paddingHorizontal: 20, gap: 14 },
  heroCard: {
    overflow: 'hidden',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 20,
  },
  avatarWrap: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: ACCENT + '33',
    marginBottom: 6,
    borderWidth: 2,
    borderColor: ACCENT + '50',
  },
  avatarText: { fontSize: 26, fontWeight: '800', color: '#fff' },
  premiumDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: ACCENT,
    borderWidth: 2,
    borderColor: BG,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontSize: 22, fontWeight: '800', color: TEXT_PRIMARY, letterSpacing: -0.4 },
  metaText: { fontSize: 12.5, color: TEXT_SECONDARY },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: BORDER,
    alignSelf: 'stretch',
    justifyContent: 'center',
    gap: 0,
  },
  statItem: { flex: 1, alignItems: 'center', gap: 3 },
  statVal: { fontSize: 20, fontWeight: '800', color: TEXT_PRIMARY, letterSpacing: -0.3 },
  statLabel: { fontSize: 10.5, color: TEXT_TERTIARY },
  statDiv: { width: 1, height: 30, backgroundColor: BORDER },
  planCard: { borderWidth: 1, paddingVertical: 12 },
  planTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  planBadge: {
    width: 30, height: 30, borderRadius: 9,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: ACCENT,
  },
  planTitle: { color: ACCENT, fontSize: 14.5, fontWeight: '700' },
  planSub: { color: TEXT_SECONDARY, fontSize: 12 },
  manageBtn: {
    borderWidth: 1, borderColor: ACCENT_BORDER,
    borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5,
  },
  manageBtnText: { color: ACCENT, fontSize: 12, fontWeight: '600' },
  upgradeCard: {
    minHeight: 66,
    borderRadius: 16,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
  },
  upgradeTitle: { color: '#fff', fontSize: 14.5, fontWeight: '700' },
  upgradeSub: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 1 },
  sectionTitle: {
    fontSize: 11, fontWeight: '700', color: TEXT_TERTIARY,
    letterSpacing: 0.8, textTransform: 'uppercase',
    marginTop: 3, marginBottom: -4,
  },
  sectionCard: { padding: 0, overflow: 'hidden' },
  charRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 14, paddingVertical: 12,
  },
  charRowDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: BORDER },
  charAvatar: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  charEmoji: { fontSize: 20 },
  charName: { fontSize: 14.5, fontWeight: '700', color: TEXT_PRIMARY },
  charTagline: { fontSize: 12, color: TEXT_SECONDARY, marginTop: 2 },
  chatBtn: {
    width: 32, height: 32, borderRadius: 9,
    backgroundColor: ACCENT_DIM,
    alignItems: 'center', justifyContent: 'center',
  },
  createBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: SURFACE,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 14,
  },
  createBtnIcon: {
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: ACCENT_DIM,
    alignItems: 'center', justifyContent: 'center',
  },
  createBtnText: { flex: 1, fontSize: 14.5, fontWeight: '600', color: TEXT_PRIMARY },
  signOutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 7, paddingVertical: 10,
  },
  signOutText: { color: 'rgba(255,255,255,0.45)', fontSize: 14, fontWeight: '500' },
})
