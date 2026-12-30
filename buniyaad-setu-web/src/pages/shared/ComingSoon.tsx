import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export default function ComingSoon() {
  const navigate = useNavigate()
  const { i18n } = useTranslation()
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <div className="text-7xl mb-6">🚧</div>
      <h1 className="text-3xl font-black text-gray-900 mb-3 text-center">
        {i18n.language === 'hi' ? 'जल्द आ रहा है!' : 'Coming Soon!'}
      </h1>
      <p className="text-gray-500 font-medium text-lg text-center mb-8">
        {i18n.language === 'hi' ? 'यह फीचर अभी बन रहा है।' : 'This feature is under development.'}
      </p>
      <button
        onClick={() => navigate(-1)}
        className="px-8 py-4 bg-blue-600 text-white font-black rounded-2xl text-lg hover:bg-blue-700 transition"
      >
        ← {i18n.language === 'hi' ? 'वापस जाएं' : 'Go Back'}
      </button>
    </div>
  )
}
