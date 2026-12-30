import { useState, useRef, useEffect } from 'react'
import { useTranslation } from 'react-i18next'

interface Message {
  id: number
  text: string
  sender: 'user' | 'bot'
  timestamp: Date
}

function getBotResponse(message: string, isHi: boolean): string {
  const msg = message.toLowerCase().trim()
  const T = (hi: string, en: string) => (isHi ? hi : en)

  if (/नमस्ते|hello|hi\b/.test(msg))
    return T(
      "नमस्ते! मैं BuniyaadBot हूँ। आप मुझसे घर बनाने का खर्चा पूछ सकते हैं।",
      "Hello! I'm BuniyaadBot. Ask me about construction costs."
    )

  const sizeMatch = msg.match(/\d+/)
  const hasSizeContext = /gaj|sqft|sq\s*ft|घर|मकान|कमरा|room|house/.test(msg)
  if (sizeMatch && hasSizeContext) {
    const num = parseInt(sizeMatch[0], 10)
    const labour = (a: number, b: number) => `₹${Math.round(num * a).toLocaleString('en-IN')} - ₹${Math.round(num * b).toLocaleString('en-IN')}`
    if (num >= 900 && num <= 1100)
      return T(
        '1000 वर्ग फुट घर का खर्चा:\n• सिर्फ लेबर: ₹2,50,000 - ₹3,00,000\n• मटेरियल सहित: ₹8,00,000 - ₹12,00,000\nये रेट वाराणसी/UP के लिए हैं।',
        'Cost for a 1000 sq ft house:\n• Labour only: ₹2,50,000 - ₹3,00,000\n• With material: ₹8,00,000 - ₹12,00,000\nRates are for Varanasi/UP.'
      )
    if (num >= 400 && num <= 600)
      return T(
        '500 वर्ग फुट कमरे/मकान का:\n• लेबर: ₹1,25,000 - ₹1,50,000\n• मटेरियल सहित: ₹4,00,000 - ₹6,00,000',
        'Cost for a 500 sq ft room/house:\n• Labour only: ₹1,25,000 - ₹1,50,000\n• With material: ₹4,00,000 - ₹6,00,000'
      )
    if (num >= 1800 && num <= 2200)
      return T(
        '2000 वर्ग फुट बड़े घर का:\n• लेबर: ₹5,00,000 - ₹6,00,000\n• मटेरियल सहित: ₹16,00,000 - ₹22,00,000',
        'Cost for a 2000 sq ft big house:\n• Labour only: ₹5,00,000 - ₹6,00,000\n• With material: ₹16,00,000 - ₹22,00,000'
      )
    return T(
      `${num} वर्ग फुट के लिए:\n• लेबर: ${labour(270, 310)}\n• मटेरियल सहित: ${labour(820, 1100)}`,
      `${num} sq ft estimate:\n• Labour only: ${labour(270, 310)}\n• With material: ${labour(820, 1100)}`
    )
  }

  if (/कितना|kitna|cost|rate|रेट|खर्चा|price/.test(msg))
    return T(
      'कितने गज/sq ft का काम है? बताइए, मैं हिसाब लगा देता हूँ।',
      'How many sq ft is the work? Tell me and I will estimate the cost.'
    )

  if (/ईंट|cement|सीमेंट|material|मटेरियल|सामान|बालू|सरिया/.test(msg))
    return T(
      'आजकल के रेट:\n• ईंट: ₹8-10 प्रति नग\n• सीमेंट (50kg): ₹380-420\n• बालू (ट्रक): ₹5000-7000\n• सरिया: ₹60-70/kg',
      'Current material rates:\n• Brick: ₹8-10 each\n• Cement (50kg): ₹380-420\n• Sand (truck): ₹5000-7000\n• Steel: ₹60-70/kg'
    )

  if (/contractor|ठेकेदार|mistri|मिस्त्री|worker|मजदूर/.test(msg))
    return T(
      'अच्छा ठेकेदार ढूंढने के लिए:\n1. रेटिंग 4+ देखें\n2. पिछले काम की फोटो मांगें\n3. 3-4 बोली लें, सबसे सस्ता नहीं, सबसे भरोसेमंद चुनें',
      'To find a good contractor:\n1. Check rating 4+\n2. Ask for photos of past work\n3. Get 3-4 bids — choose the most trustworthy, not the cheapest'
    )

  if (/time|कितने दिन|समय|दिन|महीना|month|day/.test(msg))
    return T(
      'घर बनाने का समय:\n• 1000 sq ft: 4-6 महीने\n• 500 sq ft कमरा: 1-2 महीने\n• पेंटिंग: 1-2 हफ्ते',
      'Construction timeline:\n• 1000 sq ft house: 4-6 months\n• 500 sq ft room: 1-2 months\n• Painting: 1-2 weeks'
    )

  return T(
    'मैं समझा नहीं। आप पूछ सकते हैं:\n• घर का खर्चा (जैसे: 1000 gaj ka kitna?)\n• मटेरियल के रेट\n• ठेकेदार कैसे चुनें\n• काम में कितना समय लगेगा',
    "I didn't understand. You can ask:\n• House construction cost (e.g. cost for 1000 sq ft?)\n• Material rates\n• How to choose a contractor\n• How long will the work take"
  )
}

let msgIdCounter = 1

export default function AIChatBot() {
  const { i18n } = useTranslation()
  const isHi = i18n.language === 'hi'
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [inputText, setInputText] = useState('')
  const [isListening, setIsListening] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const recognitionRef = useRef<SpeechRecognition | null>(null)

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([{
        id: msgIdCounter++,
        text: isHi
          ? 'नमस्ते! 🙏 मैं BuniyaadBot हूँ। घर बनाने में कितना खर्चा आएगा, मटेरियल के रेट, या ठेकेदार कैसे चुनें — सब पूछ सकते हैं!'
          : 'Hello! 🙏 I\'m BuniyaadBot. Ask me about construction costs, material rates, or how to choose a contractor!',
        sender: 'bot',
        timestamp: new Date(),
      }])
    }
  }, [isOpen, messages.length])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return
    setMessages((prev) => [
      ...prev,
      { id: msgIdCounter++, text: trimmed, sender: 'user', timestamp: new Date() },
      { id: msgIdCounter++, text: getBotResponse(trimmed, isHi), sender: 'bot', timestamp: new Date() },
    ])
    setInputText('')
  }

  const handleVoice = () => {
    const SpeechRecAPI = (window as Window).SpeechRecognition ?? (window as Window).webkitSpeechRecognition
    if (!SpeechRecAPI) { alert('Voice not supported'); return }
    if (isListening) { recognitionRef.current?.stop(); setIsListening(false); return }

    const rec = new SpeechRecAPI()
    rec.lang = isHi ? 'hi-IN' : 'en-IN'; rec.interimResults = false; rec.continuous = false
    rec.onresult = (e: SpeechRecognitionEvent) => {
      setInputText(e.results[0]?.[0]?.transcript ?? '')
    }
    rec.onerror = () => setIsListening(false)
    rec.onend = () => setIsListening(false)
    recognitionRef.current = rec
    rec.start(); setIsListening(true)
  }

  const formatTime = (d: Date) => d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })

  return (
    <>
      <button
        onClick={() => setIsOpen((o) => !o)}
        className="fixed bottom-24 right-4 z-50 w-16 h-16 bg-green-500 hover:bg-green-600 text-white rounded-full shadow-2xl flex items-center justify-center text-3xl transition-transform hover:scale-110 active:scale-95"
        aria-label="Open BuniyaadBot"
      >
        🤖
      </button>

      {isOpen && (
        <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center sm:justify-end sm:right-6 sm:inset-x-auto">
          <div
            className="w-full sm:w-96 max-w-full bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            style={{ height: '70vh', maxHeight: 600 }}
          >
            <div className="bg-green-600 text-white px-4 py-3 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🏗️</span>
                <div>
                  <p className="font-black text-lg leading-tight">BuniyaadBot</p>
                  <p className="text-green-200 text-xs">{isHi ? 'निर्माण लागत अनुमान' : 'Construction Cost Estimator'}</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-white/80 hover:text-white text-2xl font-bold" aria-label="Close">×</button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-gray-50">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-2xl px-4 py-2 shadow-sm ${
                    msg.sender === 'user'
                      ? 'bg-blue-500 text-white rounded-br-sm'
                      : 'bg-white text-gray-800 border border-gray-200 rounded-bl-sm'
                  }`}>
                    <p className="text-sm font-medium whitespace-pre-line leading-relaxed">{msg.text}</p>
                    <p className={`text-xs mt-1 text-right ${msg.sender === 'user' ? 'text-blue-200' : 'text-gray-400'}`}>
                      {formatTime(msg.timestamp)}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <div className="px-3 py-3 bg-white border-t border-gray-200 flex items-center gap-2 shrink-0">
              <button
                onClick={handleVoice}
                className={`w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0 transition-colors ${
                  isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                }`}
              >🎤</button>
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage(inputText)}
                placeholder={isHi ? 'सवाल पूछें...' : 'Ask a question...'}
                className="flex-1 px-4 py-2 bg-gray-100 rounded-full text-sm font-medium focus:outline-none focus:ring-2 focus:ring-green-400"
              />
              <button
                onClick={() => sendMessage(inputText)}
                disabled={!inputText.trim()}
                className="w-10 h-10 rounded-full bg-green-500 hover:bg-green-600 disabled:bg-gray-300 text-white flex items-center justify-center shrink-0 transition-colors"
              >➤</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
