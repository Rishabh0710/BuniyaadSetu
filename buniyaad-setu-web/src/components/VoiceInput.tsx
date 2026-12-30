import { useState, useRef, useEffect } from 'react'
import { useTranslation } from 'react-i18next'

interface VoiceInputProps {
  onResult: (text: string) => void
  lang?: string
  placeholder?: string
}

export default function VoiceInput({ onResult, lang, placeholder }: VoiceInputProps) {
  const { i18n: i18nHook } = useTranslation()
  const isHi = i18nHook.language === 'hi'
  const speechLang = lang ?? (isHi ? 'hi-IN' : 'en-IN')
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [supported, setSupported] = useState(true)
  const [fallbackText, setFallbackText] = useState('')
  const recognitionRef = useRef<SpeechRecognition | null>(null)

  useEffect(() => {
    const SpeechRecognitionAPI =
      (window as Window).SpeechRecognition ?? (window as Window).webkitSpeechRecognition
    if (!SpeechRecognitionAPI) {
      setSupported(false)
      return
    }

    const recognition = new SpeechRecognitionAPI()
    recognition.lang = speechLang
    recognition.continuous = false
    recognition.interimResults = true

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = ''
      let final = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) {
          final += result[0].transcript
        } else {
          interim += result[0].transcript
        }
      }
      setTranscript(final || interim)
      if (final) {
        onResult(final.trim())
      }
    }

    recognition.onerror = () => {
      setIsListening(false)
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    recognitionRef.current = recognition
  }, [speechLang, onResult])

  const toggleListening = () => {
    if (!recognitionRef.current) return
    if (isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
    } else {
      setTranscript('')
      recognitionRef.current.start()
      setIsListening(true)
    }
  }

  if (!supported) {
    return (
      <div className="flex flex-col gap-2">
        <input
          type="text"
          value={fallbackText}
          onChange={(e) => { setFallbackText(e.target.value); onResult(e.target.value) }}
          placeholder={placeholder ?? (isHi ? 'यहाँ टाइप करें' : 'Type here')}
          className="w-full p-4 bg-gray-50 border-2 border-gray-200 rounded-2xl text-lg font-bold focus:border-blue-500 focus:outline-none"
        />
        <p className="text-xs text-gray-400 font-medium">🎤 Voice not supported in this browser</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={toggleListening}
        style={{ width: 80, height: 80 }}
        className={`rounded-full flex items-center justify-center text-4xl shadow-xl transition-all duration-200 select-none ${
          isListening
            ? 'bg-red-500 text-white animate-pulse scale-110 shadow-red-500/50'
            : 'bg-blue-100 text-blue-600 hover:bg-blue-200 hover:scale-105'
        }`}
        aria-label={isListening ? 'Stop recording' : 'Start voice input'}
      >
        🎤
      </button>
      <p className={`font-bold text-sm ${isListening ? 'text-red-500' : 'text-gray-500'}`}>
        {isListening ? (isHi ? 'बोल रहे हैं...' : 'Listening...') : (placeholder ?? (isHi ? 'टैप करें और बोलें' : 'Type or speak'))}
      </p>
      {transcript.length > 0 && (
        <div className="w-full bg-blue-50 border border-blue-200 rounded-xl p-3 text-sm font-bold text-blue-800">
          {transcript}
        </div>
      )}
    </div>
  )
}
