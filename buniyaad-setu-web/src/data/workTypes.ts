export interface WorkType {
  id: string
  icon: string
  hi: string
  en: string
}

// Single source of truth for "what work do you need" categories.
// Used by the homeowner dashboard quick-actions and CreateProject step 1.
export const WORK_TYPES: WorkType[] = [
  { id: 'house',     icon: '🏡', hi: 'नया घर',        en: 'New House' },
  { id: 'renovation',icon: '🛠️', hi: 'रिनोवेशन',       en: 'Renovation' },
  { id: 'paint',     icon: '🎨', hi: 'पेंटिंग',         en: 'Painting' },
  { id: 'kitchen',   icon: '🍳', hi: 'किचन / बाथरूम',  en: 'Kitchen / Bath' },
  { id: 'repair',    icon: '🔧', hi: 'मरम्मत',          en: 'Repair' },
  { id: 'plumbing',  icon: '🚰', hi: 'प्लंबिंग / बिजली', en: 'Plumbing / Electric' },
  { id: 'tile',      icon: '🪨', hi: 'टाइल / मार्बल',   en: 'Tile / Marble' },
  { id: 'boundary',  icon: '🚧', hi: 'चार दीवारी',     en: 'Boundary Wall' },
]

export const WORKER_TYPES: { id: string; icon: string; hi: string; en: string }[] = [
  { id: 'contractor', icon: '🧑‍🔧', hi: 'ठेकेदार',        en: 'Contractor' },
  { id: 'labour',     icon: '💪',   hi: 'मिस्त्री / लेबर', en: 'Mason / Labour' },
  { id: 'agency',     icon: '🏢',   hi: 'कंपनी / एजेंसी', en: 'Company / Agency' },
]
