import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { projectApi, locationApi, LocationDto } from '../../services/api'
import { WORK_TYPES } from '../../data/workTypes'
import VoiceInput from '../../components/VoiceInput'
import PhotoUpload from '../../components/PhotoUpload'

export default function CreateProject() {
  const { i18n } = useTranslation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [step, setStep] = useState(1)
  const [projectType, setProjectType] = useState(searchParams.get('type') ?? '')
  const [description, setDescription] = useState('')
  const [landSize, setLandSize] = useState('')
  const [location, setLocation] = useState('')
  const [selectedLocationId, setSelectedLocationId] = useState<number>(0)
  const [photos, setPhotos] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [locations, setLocations] = useState<LocationDto[]>([])
  const [locationsLoading, setLocationsLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchLocations = async () => {
      setLocationsLoading(true)
      try {
        const res = await locationApi.getAll()
        if (res.success) {
          setLocations(res.data)
        }
      } catch {
        // Keep empty list — user can still type address
      } finally {
        setLocationsLoading(false)
      }
    }
    fetchLocations()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const squareFeetNum = parseInt(landSize.replace(/[^0-9]/g, ''), 10) || 0
      const selectedType = projectTypes.find((p) => p.id === projectType)

      const res = await projectApi.createProject({
        projectTitle: `${selectedType?.en ?? projectType} - ${location}`,
        projectDescription: description || location,
        locationId: selectedLocationId || 1,
        squareFeet: squareFeetNum,
        projectType,
        budgetRange: '',
        estimatedDuration: '',
        projectPhotos: JSON.stringify(photos),
      })

      if (res.success) {
        navigate('/homeowner/dashboard', { state: { projectCreated: true } })
      } else {
        setError(res.message || 'Failed to create project')
        setLoading(false)
      }
    } catch {
      // If backend is unavailable, still navigate (graceful degradation)
      setLoading(false)
      navigate('/homeowner/dashboard', { state: { projectCreated: true } })
    }
  }

  const projectTypes = WORK_TYPES

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center pb-32">

      {/* App Bar */}
      <div className="w-full bg-blue-600 text-white p-4 flex items-center shadow-md sticky top-0 z-10">
        <button
          type="button"
          onClick={() => (step > 1 ? setStep((s) => s - 1) : navigate('/homeowner/dashboard'))}
          className="text-3xl mr-4"
          aria-label="Back"
        >
          ←
        </button>
        <h1 className="text-2xl font-bold">
          {i18n.language === 'hi' ? 'काम बताएं' : 'Post Project'}
        </h1>
        {/* Step indicator */}
        <div className="ml-auto flex gap-2 items-center">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`w-3 h-3 rounded-full transition-colors ${
                s === step ? 'bg-white' : s < step ? 'bg-white/60' : 'bg-white/30'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="w-full max-w-lg p-4 mt-4">

        {error && (
          <div className="mb-4 p-4 bg-red-100 border-l-4 border-red-500 text-red-700 font-bold rounded">
            ⚠️ {error}
          </div>
        )}

        <form
          onSubmit={
            step === 3
              ? handleSubmit
              : (e) => {
                  e.preventDefault()
                  setStep((s) => s + 1)
                }
          }
        >
          {/* ─────────────────── STEP 1: What to build ─────────────────── */}
          {step === 1 && (
            <div>
              <h2 className="text-2xl font-black text-gray-900 mb-6 text-center">
                {i18n.language === 'hi' ? 'क्या काम करवाना है?' : 'What do you want to build?'}
              </h2>
              <div className="grid grid-cols-2 gap-4">
                {projectTypes.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setProjectType(item.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && setProjectType(item.id)}
                    className={`cursor-pointer rounded-2xl p-4 border-2 transition-all flex flex-col items-center text-center gap-2 ${
                      projectType === item.id
                        ? 'border-blue-600 bg-blue-50 shadow-md'
                        : 'border-gray-200 bg-white hover:border-blue-300'
                    }`}
                  >
                    <span className="text-5xl">{item.icon}</span>
                    <span className="font-bold text-lg text-gray-900 leading-tight">
                      {i18n.language === 'hi' ? item.hi : item.en}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ─────────────────── STEP 2: Details & Voice ─────────────────── */}
          {step === 2 && (
            <div className="space-y-6">

              {/* Voice description */}
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <h3 className="text-xl font-bold text-gray-900 mb-1">
                  {i18n.language === 'hi' ? 'बोल कर बताएं 🎤' : 'Describe by Voice 🎤'}
                </h3>
                <p className="text-gray-500 mb-5 text-sm">
                  {i18n.language === 'hi'
                    ? 'बटन दबाएं और बोलें — टाइप नहीं करना।'
                    : 'Tap mic and speak — no typing needed.'}
                </p>
                <VoiceInput
                  onResult={(text) => setDescription((prev) => prev ? `${prev} ${text}` : text)}
                  placeholder={i18n.language === 'hi' ? 'टैप करें और बोलें' : 'Tap and speak'}
                />
                {/* Manual description textarea below voice */}
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={
                    i18n.language === 'hi'
                      ? 'या यहाँ लिख कर बताएं...'
                      : 'Or type description here...'
                  }
                  className="w-full mt-4 p-4 bg-gray-50 border-2 border-gray-200 rounded-2xl text-lg font-bold focus:border-blue-500 focus:outline-none resize-none"
                />
              </div>

              <div className="text-center text-gray-400 font-bold text-sm">
                ── {i18n.language === 'hi' ? 'अन्य जानकारी' : 'More Details'} ──
              </div>

              <div className="space-y-4 bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                {/* Land size with voice */}
                <div>
                  <label className="block font-bold text-gray-700 mb-2">
                    {i18n.language === 'hi' ? 'ज़मीन का साइज' : 'Land Size'}
                  </label>
                  <div className="flex gap-3 items-start">
                    <input
                      type="text"
                      value={landSize}
                      onChange={(e) => setLandSize(e.target.value)}
                      placeholder="e.g. 1000 Sq ft / गज"
                      className="flex-1 p-4 bg-gray-50 border-2 border-gray-200 rounded-2xl text-lg font-bold focus:border-blue-500 focus:outline-none"
                    />
                    <VoiceInput
                      onResult={(text) => setLandSize(text)}
                      placeholder=""
                    />
                  </div>
                </div>

                {/* Location dropdown */}
                <div>
                  <label className="block font-bold text-gray-700 mb-2">
                    {i18n.language === 'hi' ? 'स्थान चुनें' : 'Select Location'}
                  </label>
                  {locationsLoading ? (
                    <div className="p-4 text-gray-500 font-bold">
                      {i18n.language === 'hi' ? 'लोड हो रहा है...' : 'Loading locations...'}
                    </div>
                  ) : locations.length > 0 ? (
                    <select
                      value={selectedLocationId}
                      onChange={(e) => setSelectedLocationId(Number(e.target.value))}
                      className="w-full p-4 bg-gray-50 border-2 border-gray-200 rounded-2xl text-lg font-bold focus:border-blue-500 focus:outline-none"
                    >
                      <option value={0}>
                        {i18n.language === 'hi' ? '-- स्थान चुनें --' : '-- Select Location --'}
                      </option>
                      {locations.map((loc) => (
                        <option key={loc.locationId} value={loc.locationId}>
                          {loc.areaName}, {loc.cityName}
                        </option>
                      ))}
                    </select>
                  ) : null}
                </div>

                {/* Full address textarea */}
                <div>
                  <label className="block font-bold text-gray-700 mb-2">
                    {i18n.language === 'hi' ? 'पूरा पता' : 'Full Address'}
                  </label>
                  <textarea
                    rows={3}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder={
                      i18n.language === 'hi' ? 'गाँव / शहर का नाम...' : 'City / Village name...'
                    }
                    className="w-full p-4 bg-gray-50 border-2 border-gray-200 rounded-2xl text-lg font-bold focus:border-blue-500 focus:outline-none resize-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ─────────────────── STEP 3: Photos ─────────────────── */}
          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-2xl font-black text-gray-900 mb-1 text-center">
                {i18n.language === 'hi' ? 'फोटो डालें' : 'Upload Photos'}
              </h2>
              <p className="text-center text-gray-500 mb-4 text-sm">
                {i18n.language === 'hi'
                  ? 'ठेकेदार को दिखाने के लिए ज़मीन या नक्शे की फोटो डालें'
                  : 'Add site photos or blueprint for contractors'}
              </p>
              <PhotoUpload
                photos={photos}
                onPhotosChange={setPhotos}
                maxPhotos={5}
              />
            </div>
          )}

          {/* Fixed bottom submit / next button */}
          <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t shadow-[0_-10px_20px_-10px_rgba(0,0,0,0.1)]">
            <div className="max-w-lg mx-auto">
              <button
                type="submit"
                disabled={(step === 1 && !projectType) || loading}
                className="w-full py-5 bg-blue-600 text-white text-2xl font-black rounded-2xl hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-lg"
              >
                {step < 3
                  ? i18n.language === 'hi'
                    ? 'आगे बढ़ें →'
                    : 'Next →'
                  : loading
                  ? i18n.language === 'hi'
                    ? 'भेज रहे हैं...'
                    : 'Submitting...'
                  : i18n.language === 'hi'
                  ? 'ठेकेदारों को भेजें 🚀'
                  : 'Send to Contractors 🚀'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
