import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { uploadApi } from '../services/api'

interface PhotoUploadProps {
  photos: string[]
  onPhotosChange: (photos: string[]) => void
  maxPhotos?: number
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function PhotoUpload({
  photos,
  onPhotosChange,
  maxPhotos = 5,
}: PhotoUploadProps) {
  const { i18n } = useTranslation()
  const isHi = i18n.language === 'hi'
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const galleryInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  const handleFiles = async (files: FileList | null) => {
    if (!files) return

    const remaining = maxPhotos - photos.length
    const toProcess = Array.from(files).slice(0, remaining)

    const oversized = toProcess.filter((f) => f.size > MAX_FILE_SIZE_BYTES)
    if (oversized.length > 0) {
      alert(
        isHi
          ? `${oversized.length} फोटो बहुत बड़ी है (5MB से ज्यादा)।`
          : `${oversized.length} photo(s) exceed the 5 MB limit.`
      )
    }

    const validFiles = toProcess.filter((f) => f.size <= MAX_FILE_SIZE_BYTES)
    if (validFiles.length === 0) return

    setUploading(true)
    try {
      // Upload each file to the server; fall back to base64 if API is down
      const results = await Promise.all(
        validFiles.map(async (file) => {
          try {
            return await uploadApi.uploadPhoto(file)
          } catch {
            return fileToBase64(file)
          }
        })
      )
      onPhotosChange([...photos, ...results])
    } finally {
      setUploading(false)
    }
  }

  const removePhoto = (index: number) => {
    const updated = photos.filter((_, i) => i !== index)
    onPhotosChange(updated)
  }

  const isFull = photos.length >= maxPhotos

  return (
    <div className="space-y-4">
      {/* Photo grid */}
      {photos.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {photos.map((src, i) => (
            <div key={i} className="relative aspect-square rounded-xl overflow-hidden border-2 border-gray-200 shadow-sm">
              <img
                src={src}
                alt={`Photo ${i + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => removePhoto(i)}
                className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs font-black shadow-md hover:bg-red-600 transition"
                aria-label="Remove photo"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Count indicator */}
      <p className="text-sm font-bold text-gray-500 text-center">
        {photos.length}/{maxPhotos} {isHi ? 'फोटो' : 'photos'}
      </p>

      {/* Upload buttons */}
      {!isFull && (
        <div className="grid grid-cols-2 gap-4">
          {/* Camera button */}
          <button
            type="button"
            disabled={uploading}
            onClick={() => cameraInputRef.current?.click()}
            className="flex flex-col items-center justify-center gap-3 py-6 border-4 border-dashed border-blue-300 rounded-3xl bg-blue-50 hover:bg-blue-100 hover:border-blue-500 transition-all disabled:opacity-50"
          >
            <span className="text-5xl">{uploading ? '⏳' : '📸'}</span>
            <span className="font-bold text-base text-gray-700 text-center leading-tight">
              {uploading ? (isHi ? 'अपलोड...' : 'Uploading...') : (isHi ? 'कैमरा' : 'Camera')}
            </span>
          </button>

          {/* Gallery button */}
          <button
            type="button"
            disabled={uploading}
            onClick={() => galleryInputRef.current?.click()}
            className="flex flex-col items-center justify-center gap-3 py-6 border-4 border-dashed border-purple-300 rounded-3xl bg-purple-50 hover:bg-purple-100 hover:border-purple-500 transition-all disabled:opacity-50"
          >
            <span className="text-5xl">{uploading ? '⏳' : '🖼️'}</span>
            <span className="font-bold text-base text-gray-700 text-center leading-tight">
              {uploading ? (isHi ? 'अपलोड...' : 'Uploading...') : (isHi ? 'गैलरी' : 'Gallery')}
            </span>
          </button>
        </div>
      )}

      {isFull && (
        <div className="text-center py-3 text-orange-600 font-bold text-sm bg-orange-50 rounded-xl border border-orange-200">
          {isHi ? `अधिकतम ${maxPhotos} फोटो हो सकते हैं` : `Maximum ${maxPhotos} photos allowed`}
        </div>
      )}

      {/* Hidden file inputs */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
        onClick={(e) => { (e.target as HTMLInputElement).value = '' }}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
        onClick={(e) => { (e.target as HTMLInputElement).value = '' }}
      />
    </div>
  )
}
