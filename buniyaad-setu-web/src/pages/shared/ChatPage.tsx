import { useState, useRef, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

interface ChatMessage {
  id: number
  text: string
  attachmentUrl?: string
  attachmentType?: 'image' | 'audio'
  sender: 'me' | 'other'
  time: Date
}

const SAMPLE_MESSAGES: ChatMessage[] = [
  { id: 1, text: 'नमस्ते! मैंने आपकी बोली देखी।', sender: 'me', time: new Date(Date.now() - 3600000 * 3) },
  { id: 2, text: 'जी नमस्ते! हाँ, मैंने ₹950/sqft की बोली दी है मटेरियल सहित।', sender: 'other', time: new Date(Date.now() - 3600000 * 2.9) },
  { id: 3, text: 'क्या आप ISI सीमेंट और अच्छी ईंट लगाएंगे?', sender: 'me', time: new Date(Date.now() - 3600000 * 2.5) },
  { id: 4, text: 'हाँ बिल्कुल! ACC सीमेंट और पहली नंबर की ईंट। पिछले काम की फोटो देखना चाहते हैं?', sender: 'other', time: new Date(Date.now() - 3600000 * 2) },
  { id: 5, text: 'हाँ, भेजिए।', sender: 'me', time: new Date(Date.now() - 3600000 * 1.5) },
  { id: 6, text: 'ये रही फोटो।', attachmentUrl: 'https://placehold.co/300x200/e2e8f0/64748b?text=Past+Work', attachmentType: 'image', sender: 'other', time: new Date(Date.now() - 3600000) },
]

function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}

let msgId = SAMPLE_MESSAGES.length + 1

export default function ChatPage() {
  const { userId } = useParams<{ userId: string }>()
  const navigate = useNavigate()
  const { i18n } = useTranslation()
  const isHi = i18n.language === 'hi'

  const [messages, setMessages] = useState<ChatMessage[]>(SAMPLE_MESSAGES)
  const [inputText, setInputText] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const recognitionRef = useRef<SpeechRecognition | null>(null)

  // Other user info (placeholder)
  const otherName = `Contractor #${userId ?? '1'}`

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMsg = (text: string, attachmentUrl?: string, attachmentType?: 'image' | 'audio') => {
    if (!text.trim() && !attachmentUrl) return
    setMessages((prev) => [
      ...prev,
      { id: msgId++, text, attachmentUrl, attachmentType, sender: 'me', time: new Date() },
    ])
    setInputText('')
    setImagePreview(null)
  }

  const handleSend = () => {
    if (imagePreview) {
      sendMsg(inputText, imagePreview, 'image')
    } else {
      sendMsg(inputText)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setImagePreview(reader.result as string)
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const handleVoice = () => {
    const SpeechRecAPI = (window as Window).SpeechRecognition ?? (window as Window).webkitSpeechRecognition
    if (!SpeechRecAPI) { alert('Voice not supported'); return }

    if (isListening) { recognitionRef.current?.stop(); setIsListening(false); return }

    const rec = new SpeechRecAPI()
    rec.lang = 'hi-IN'; rec.interimResults = false; rec.continuous = false
    rec.onresult = (e: SpeechRecognitionEvent) => { setInputText(e.results[0]?.[0]?.transcript ?? '') }
    rec.onerror = () => setIsListening(false)
    rec.onend = () => setIsListening(false)
    recognitionRef.current = rec
    rec.start(); setIsListening(true)
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      {/* Header */}
      <div className="bg-[#128C7E] text-white px-4 py-3 flex items-center gap-3 sticky top-0 z-10 shadow">
        <button onClick={() => navigate(-1)} className="text-2xl font-bold">←</button>
        <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-xl shrink-0">👷</div>
        <div className="flex-1">
          <p className="font-black text-base leading-tight">{otherName}</p>
          <p className="text-green-200 text-xs">{isHi ? 'ऑनलाइन' : 'Online'}</p>
        </div>
        <button className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center text-lg">📞</button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2 pb-28">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[75%] rounded-2xl px-4 py-2 shadow-sm ${
              msg.sender === 'me'
                ? 'bg-[#DCF8C6] text-gray-900 rounded-br-sm'
                : 'bg-white text-gray-900 rounded-bl-sm border border-gray-200'
            }`}>
              {msg.attachmentType === 'image' && msg.attachmentUrl && (
                <img src={msg.attachmentUrl} alt="attachment" className="rounded-xl mb-2 max-w-full" />
              )}
              {msg.attachmentType === 'audio' && msg.attachmentUrl && (
                <audio controls src={msg.attachmentUrl} className="w-full mb-2" />
              )}
              {msg.text && <p className="text-sm font-medium leading-relaxed">{msg.text}</p>}
              <p className="text-xs text-gray-400 text-right mt-0.5">{formatTime(msg.time)}</p>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Image preview bar */}
      {imagePreview && (
        <div className="fixed bottom-16 left-0 right-0 bg-white border-t border-gray-200 p-3 flex items-center gap-3 max-w-lg mx-auto">
          <img src={imagePreview} alt="preview" className="w-14 h-14 object-cover rounded-xl border border-gray-300" />
          <p className="flex-1 text-sm font-bold text-gray-700">{isHi ? 'फोटो भेजने के लिए तैयार' : 'Ready to send photo'}</p>
          <button onClick={() => setImagePreview(null)} className="text-red-500 font-black text-lg">✕</button>
        </div>
      )}

      {/* Input bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-3 py-2 flex items-center gap-2">
        {/* Attachment */}
        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center text-xl transition"
          aria-label="Attach image"
        >
          📎
        </button>
        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />

        {/* Text input */}
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isHi ? 'संदेश लिखें...' : 'Type a message...'}
          className="flex-1 bg-gray-100 rounded-full px-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-green-400"
        />

        {/* Voice button */}
        <button
          onClick={handleVoice}
          className={`w-10 h-10 rounded-full flex items-center justify-center text-xl transition ${
            isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
          }`}
          aria-label="Voice message"
        >
          🎤
        </button>

        {/* Send button */}
        <button
          onClick={handleSend}
          disabled={!inputText.trim() && !imagePreview}
          className="w-10 h-10 bg-[#25D366] hover:bg-[#128C7E] disabled:bg-gray-300 text-white rounded-full flex items-center justify-center text-xl transition"
          aria-label="Send"
        >
          ➤
        </button>
      </div>
    </div>
  )
}
