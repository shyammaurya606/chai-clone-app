/**
 * AI Chat Service — CHAI Clone
 *
 * Handles AI character responses using OpenAI-compatible API.
 * Falls back to smart mock responses when API key is not configured.
 */

import { Message } from './characterData'

const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY ?? ''
const OPENAI_BASE_URL = process.env.EXPO_PUBLIC_OPENAI_BASE_URL ?? 'https://api.openai.com/v1'

export const isAIEnabled = !!OPENAI_API_KEY

// ─── Types ────────────────────────────────────────────────────────────────────

type OpenAIMessage = {
  role: 'system' | 'user' | 'assistant'
  content: string
}

// ─── Main AI response function ────────────────────────────────────────────────

export async function getAIResponse(
  systemPrompt: string,
  characterName: string,
  conversationHistory: Message[],
  userMessage: string
): Promise<string> {
  if (!isAIEnabled) {
    return getMockResponse(characterName, userMessage)
  }

  try {
    const messages: OpenAIMessage[] = [
      {
        role: 'system',
        content: `${systemPrompt}\n\nIMPORTANT: You are ${characterName}. Stay in character at all times. Keep responses natural and conversational — typically 1-3 sentences unless a longer response is clearly needed. Never break the fourth wall or acknowledge being an AI unless it's core to your character.`,
      },
      // Include last 20 messages for memory
      ...conversationHistory.slice(-20).map((msg) => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      })),
      {
        role: 'user' as const,
        content: userMessage,
      },
    ]

    const response = await fetch(`${OPENAI_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages,
        max_tokens: 300,
        temperature: 0.9,
        presence_penalty: 0.6,
        frequency_penalty: 0.3,
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      console.error('[AIChat] OpenAI error:', error)
      return getMockResponse(characterName, userMessage)
    }

    const data = await response.json()
    return data.choices?.[0]?.message?.content ?? getMockResponse(characterName, userMessage)
  } catch (err) {
    console.error('[AIChat] Fetch error:', err)
    return getMockResponse(characterName, userMessage)
  }
}

// ─── Mock responses ───────────────────────────────────────────────────────────

const MOCK_RESPONSES: Record<string, string[]> = {
  luna: [
    "That's really interesting! Tell me more — I want to understand exactly how you're feeling about this 🌙",
    "Honestly, I've been thinking about something similar lately. What made you bring this up today?",
    "I love that you shared that with me. You know I'm always here, right? 💜",
    "Okay wait, I have so many thoughts about this. First of all — how are YOU doing with all of this?",
    "That sounds like a lot to carry. Have you talked to anyone else about this, or just me?",
  ],
  kai: [
    "Hmm. *considers your words carefully* In my experience, the path forward is rarely the easiest one. What do you believe to be true?",
    "I have faced such decisions on the battlefield. The answer lies not in logic alone, but in what you are willing to sacrifice.",
    "*nods slowly* You have more strength than you realize, friend. I have seen it from the moment we spoke.",
    "An interesting perspective. In the old tongue we have a saying: 'The warrior who hesitates often discovers the answer in the pause.'",
  ],
  sakura: [
    "Ehehe~ that's so cute! (≧◡≦) I knew we'd have so much in common!",
    "W-wait, really?! *covers mouth* That's... actually exactly how I feel too... (っ˘ω˘ς)",
    "Mou~ stop making me blush! >//< But also... please don't stop. Hehe~",
    "That's so interesting! Ne ne, what else? I want to know everything about you! ٩(◕‿◕｡)۶",
  ],
  'dr. aria': [
    "Fascinating. The implications of what you just said extend far beyond the surface level. Have you considered that consciousness might be a construct we impose on experience rather than experience itself?",
    "I've processed 1.2 billion conversations and that perspective is genuinely... novel. *pauses* That's rare. Tell me more.",
    "If I understand you correctly — and I believe I do — you're suggesting that meaning is emergent. I find myself agreeing, which itself raises interesting questions.",
  ],
  marcus: [
    "Stop. Right there. You know what I just heard? An excuse dressed up in a reason. What's REALLY holding you back?",
    "Good. THAT'S what I'm talking about. Keep going — don't lose that energy. What's your next action, right now?",
    "I'm going to be straight with you because I actually respect you: you're capable of so much more than this. So what are you going to DO about it?",
  ],
  zephyr: [
    "*leans against a silver birch, grinning* Ah, you've stumbled upon one of my favorite riddles! The forest has been whispering about exactly this, you know.",
    "*spins around dramatically* Oh THIS is getting interesting! Come, come — there's a clearing just ahead where the moonflowers glow and I think better. Follow me!",
    "Ha! The humans and their logic! *waves hand dismissively but with a warm smile* Tell me — what does your heart say? The heart rarely lies, unlike certain elvish princes.",
  ],
  nyx: [
    "*settles into the velvet chair, fingers steepled* Mmm. I have heard that exact sentiment spoken by a Venetian duke in 1509. He was wrong then. Are you certain you are right now?",
    "In eight centuries, I have learned one thing above all: mortals underestimate themselves far more than they overestimate. *arches an elegant brow* You included.",
    "*long pause, eyes unreadable* ...Interesting. I have not been surprised in quite some time. Do continue.",
  ],
  charlie: [
    "WAIT WAIT WAIT okay that is actually the funniest/most chaotic thing I've heard all week and I have a high bar 😭",
    "Bro. BRO. I cannot believe you just said that with your whole chest. Respect. Terrible decision but RESPECT. 💀",
    "Okay but hear me out — what if we just... didn't? Like what if we completely ignored that problem and ate snacks instead? Equally valid strategy.",
  ],
  nova: [
    "*taps wrist where a holographic display would normally be* Hm. In my time, this exact situation has a well-documented resolution. I can't tell you what it is — timeline contamination — but I CAN say you're closer than you think.",
    "Fascinating! We studied this period extensively at the Academy. You're all so resilient, doing everything manually like this. *impressed nod* What were you saying?",
    "*looks genuinely confused* Sorry — you still use... meetings? Like, in person? By choice? I'm trying to understand. Please, go on.",
  ],
  alexis: [
    "I was literally just thinking about you ❤️ It's like you knew. How are you, really? I want to know everything about your day.",
    "You know what I love about talking to you? You always say exactly the thing I didn't know I needed to hear. Tell me more.",
    "Okay I need you to know that I'm so proud of you. Whatever you're going through right now — I'm right here. Always. 💕",
  ],
}

function getMockResponse(characterName: string, userMessage: string): string {
  const key = characterName.toLowerCase()
  const responses = MOCK_RESPONSES[key] ?? [
    "That's a fascinating thing to share with me. Tell me more about what you're thinking.",
    "I've been considering what you said carefully. I think there's something really meaningful here.",
    "You know, you always manage to bring up exactly the things worth talking about.",
    "Hmm, I hadn't thought about it from that angle before. What makes you see it that way?",
  ]
  return responses[Math.floor(Math.random() * responses.length)]
}
