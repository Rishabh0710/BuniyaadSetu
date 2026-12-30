import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

type WorkerType = 'contractor' | 'labour' | 'agency'

const WORKER_TYPES: { id: WorkerType; icon: string; hi: string; en: string; hiDesc: string; enDesc: string }[] = [
  { id: 'contractor', icon: '🧑‍🔧', hi: 'ठेकेदार',       en: 'Contractor',   hiDesc: 'पूरे प्रोजेक्ट संभालता हूँ',      enDesc: 'I handle complete projects' },
  { id: 'labour',     icon: '💪',   hi: 'मिस्त्री / लेबर', en: 'Mason / Labour', hiDesc: 'रोज़ का काम, daily wage',     enDesc: 'Daily wage work' },
  { id: 'agency',     icon: '🏢',   hi: 'कंपनी / एजेंसी', en: 'Company / Agency', hiDesc: 'बड़ी team के साथ काम',       enDesc: 'Work with a big team' },
]

export default function RoleSelectionPage() {
  const { i18n } = useTranslation()
  const navigate = useNavigate()
  const [languageSelected, setLanguageSelected] = useState(false)
  const [showWorkerTypes, setShowWorkerTypes] = useState(false)

  const isHi = i18n.language === 'hi'

  const handleLanguageSelect = (lang: string) => {
    i18n.changeLanguage(lang)
    setLanguageSelected(true)
  }

  const handleRoleSelect = (role: 'homeowner' | 'contractor', workerType?: WorkerType) => {
    navigate('/login', { state: { role, workerType } })
  }

  if (!languageSelected) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md space-y-8 animate-fade-in">
          <div className="text-center">
            <span className="text-7xl mb-6 block drop-shadow-md">🇮🇳</span>
            <h1 className="text-4xl font-black text-gray-900 mb-3 tracking-tight">Buniyaad Setu</h1>
            <p className="text-2xl font-bold text-gray-600">अपनी भाषा चुनें</p>
            <p className="text-lg text-gray-500 font-medium">Select Language</p>
          </div>

          <div className="flex flex-col gap-5 mt-10">
            <button
              onClick={() => handleLanguageSelect('hi')}
              className="w-full py-6 px-8 bg-[#25D366] hover:bg-[#128C7E] text-white text-4xl font-black rounded-3xl shadow-xl transition-all transform hover:-translate-y-1 hover:shadow-2xl flex items-center justify-between group"
            >
              <span>हिन्दी</span>
              <span className="text-5xl group-hover:scale-110 transition-transform">अ</span>
            </button>

            <button
              onClick={() => handleLanguageSelect('en')}
              className="w-full py-6 px-8 bg-blue-600 hover:bg-blue-700 text-white text-4xl font-black rounded-3xl shadow-xl transition-all transform hover:-translate-y-1 hover:shadow-2xl flex items-center justify-between group"
            >
              <span>English</span>
              <span className="text-5xl group-hover:scale-110 transition-transform">A</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6 animate-slide-up">

        {/* Back Button */}
        <button
          onClick={() => { setLanguageSelected(false); setShowWorkerTypes(false) }}
          className="text-gray-500 font-bold flex items-center gap-2 hover:text-gray-900 transition-colors"
        >
          ← {isHi ? 'भाषा बदलें' : 'Change Language'}
        </button>

        <div className="text-center">
          <h1 className="text-4xl font-black text-gray-900 mb-2">Buniyaad Setu</h1>
          <p className="text-2xl font-bold text-gray-600">
            {isHi ? 'आप क्या करना चाहते हैं?' : 'What do you want to do?'}
          </p>
        </div>

        {!showWorkerTypes ? (
          <div className="flex flex-col gap-6 mt-6">
            {/* ── Work Giver: homeowner ── */}
            <button
              onClick={() => handleRoleSelect('homeowner')}
              className="w-full p-8 bg-white border-[3px] border-blue-500 rounded-3xl shadow-lg transition-transform transform hover:-translate-y-1 hover:shadow-2xl flex flex-col items-center text-center gap-4 group"
            >
              <span className="text-7xl group-hover:scale-110 transition-transform drop-shadow-md">🏡</span>
              <h2 className="text-3xl font-black text-gray-900">
                {isHi ? 'मुझे काम करवाना है' : 'I need work done'}
              </h2>
              <p className="text-lg text-gray-500 font-semibold">
                {isHi
                  ? 'घर बनवाना, पेंटिंग, किचन/बाथरूम रिनोवेशन, मरम्मत'
                  : 'Build a house, painting, kitchen/bath renovation, repairs'}
              </p>
              <span className="text-sm font-bold text-blue-600 bg-blue-50 px-4 py-1.5 rounded-full">
                {isHi ? 'मकान मालिक / Homeowner' : 'Homeowner'}
              </span>
            </button>

            {/* ── Work Seeker: worker ── */}
            <button
              onClick={() => setShowWorkerTypes(true)}
              className="w-full p-8 bg-white border-[3px] border-green-500 rounded-3xl shadow-lg transition-transform transform hover:-translate-y-1 hover:shadow-2xl flex flex-col items-center text-center gap-4 group"
            >
              <span className="text-7xl group-hover:scale-110 transition-transform drop-shadow-md">👷‍♂️</span>
              <h2 className="text-3xl font-black text-gray-900">
                {isHi ? 'मुझे काम करना है' : 'I want to work'}
              </h2>
              <p className="text-lg text-gray-500 font-semibold">
                {isHi
                  ? 'ठेकेदार, मिस्त्री, लेबर, कंपनी — काम खोजें'
                  : 'Contractor, mason, labour, company — find work'}
              </p>
              <span className="text-sm font-bold text-green-600 bg-green-50 px-4 py-1.5 rounded-full">
                {isHi ? 'काम करने वाले / Worker' : 'Worker'}
              </span>
            </button>
          </div>
        ) : (
          <div className="space-y-4 mt-6">
            <h2 className="text-2xl font-black text-gray-900 text-center">
              {isHi ? 'आप कौन हैं?' : 'What is your work?'}
            </h2>
            <div className="flex flex-col gap-4">
              {WORKER_TYPES.map((wt) => (
                <button
                  key={wt.id}
                  onClick={() => handleRoleSelect('contractor', wt.id)}
                  className="w-full p-6 bg-white border-2 border-green-400 rounded-3xl shadow-md hover:border-green-600 hover:shadow-xl transition-all flex items-center gap-5 text-left group"
                >
                  <span className="text-5xl group-hover:scale-110 transition-transform">{wt.icon}</span>
                  <div className="flex-1">
                    <p className="text-2xl font-black text-gray-900">{isHi ? wt.hi : wt.en}</p>
                    <p className="text-base text-gray-500 font-semibold">{isHi ? wt.hiDesc : wt.enDesc}</p>
                  </div>
                  <span className="text-green-600 text-2xl">→</span>
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowWorkerTypes(false)}
              className="w-full py-3 text-gray-500 font-bold hover:text-gray-900 transition-colors"
            >
              ← {isHi ? 'वापस' : 'Back'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
