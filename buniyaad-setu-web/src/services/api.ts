import axios from 'axios'

// Use the same hostname the page was loaded from so the app works
// on desktop (localhost) and on phones (LAN IP) without changes.
// Inside the Android app (Capacitor) window.location.hostname is
// localhost, so we point at the dev machine's LAN IP instead.
// Override with VITE_API_HOST at build time for other environments.
const isNativeApp = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } })
  .Capacitor?.isNativePlatform?.() === true
// Bundled APK (no server.url) serves from capacitor://localhost, so we need
// the dev machine's LAN IP. When server.url is used the page hostname is
// already the LAN IP, so window.location.hostname is correct.
const API_HOST =
  import.meta.env.VITE_API_HOST ||
  (isNativeApp && window.location.hostname === 'localhost' ? '192.168.1.21' : window.location.hostname)
const BASE_URL = `http://${API_HOST}:5000`

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Attach JWT token to every request
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ============================================================
// Types mirroring backend models
// ============================================================

export interface UserDto {
  userId: number
  fullName: string
  email: string
  phoneNumber: string
  userType: string
  profilePictureUrl?: string
  bio?: string
  isVerified: boolean
  createdDate: string
}

export interface AuthResponse {
  success: boolean
  message: string
  token: string
  user: UserDto
}

export interface LocationDto {
  locationId: number
  cityName: string
  areaName: string
  latitude: number
  longitude: number
  postalCode: string
  state: string
}

export interface ProjectBidDto {
  bidId: number
  quotedPricePerSquareFeet: number
  totalEstimatedCost: number
  bidType: string
  estimatedDurationDays: number
  bidDescription?: string
  status: string
  bidDate: string
  contractorName?: string
  phoneNumber?: string
  profilePictureUrl?: string
  specializationType?: string
  yearsOfExperience: number
  averageRating: number
}

export interface HomeownerProjectDto {
  projectId: number
  userId: number
  projectTitle: string
  projectDescription?: string
  locationId: number
  squareFeet: number
  projectType?: string
  budgetRange?: string
  estimatedDuration?: string
  projectPhotos?: string
  latitude?: number
  longitude?: number
  status: string
  bidsCount: number
  createdDate: string
  homeownerName?: string
  phoneNumber?: string
  areaName?: string
  cityName?: string
  bids?: ProjectBidDto[]
}

export interface HomeownerDashboardDto {
  activeProjects: HomeownerProjectDto[]
  completedProjectsCount: number
  totalSpent: number
  totalContractorsHired: number
}

export interface ContractorDashboardDto {
  activeProjectsCount: number
  pendingBidsCount: number
  averageRating: number
  totalEarnings: number
  completedProjectsCount: number
  recentProjects: HomeownerProjectDto[]
}

export interface PasswordResetResponse {
  success: boolean
  message: string
  devOtp?: string
}

export interface MyBidDto {
  bidId: number
  projectId: number
  projectTitle: string
  projectType: string
  squareFeet: number
  quotedPricePerSquareFeet: number
  totalEstimatedCost: number
  estimatedDurationDays: number
  bidDescription?: string
  status: string
  bidDate: string
  completionDeadline?: string
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
  errors?: string[]
}

export interface CreateProjectRequest {
  projectTitle: string
  projectDescription?: string
  locationId: number
  squareFeet: number
  projectType: string
  budgetRange?: string
  estimatedDuration?: string
  projectPhotos?: string
  latitude?: number
  longitude?: number
}

export interface SubmitBidRequest {
  projectId: number
  quotedPricePerSquareFeet: number
  estimatedDurationDays: number
  bidDescription?: string
  completionDeadline: string
}

export interface LoginRequest {
  email: string   // phone number sent in the email field
  password: string
}

export interface RegisterRequest {
  fullName: string
  email: string
  phoneNumber: string
  password: string
  userType: string
}

// ============================================================
// Auth API
// ============================================================

export const authApi = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const res = await apiClient.post<AuthResponse>('/api/auth/login', data)
    return res.data
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const res = await apiClient.post<AuthResponse>('/api/auth/register', data)
    return res.data
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/api/auth/logout')
  },

  updateProfile: async (data: { fullName?: string; bio?: string; profilePictureUrl?: string }): Promise<AuthResponse> => {
    const res = await apiClient.put<AuthResponse>('/api/auth/profile', data)
    return res.data
  },

  forgotPassword: async (phoneNumber: string): Promise<PasswordResetResponse> => {
    const res = await apiClient.post<PasswordResetResponse>('/api/auth/forgot-password', { phoneNumber })
    return res.data
  },

  resetPassword: async (phoneNumber: string, otp: string, newPassword: string): Promise<PasswordResetResponse> => {
    const res = await apiClient.post<PasswordResetResponse>('/api/auth/reset-password', { phoneNumber, otp, newPassword })
    return res.data
  },
}

// ============================================================
// Project API
// ============================================================

export const projectApi = {
  getDashboard: async (): Promise<ApiResponse<HomeownerDashboardDto>> => {
    const res = await apiClient.get<ApiResponse<HomeownerDashboardDto>>('/api/projects/dashboard')
    return res.data
  },

  createProject: async (data: CreateProjectRequest): Promise<ApiResponse<HomeownerProjectDto>> => {
    const res = await apiClient.post<ApiResponse<HomeownerProjectDto>>('/api/projects', data)
    return res.data
  },

  getProject: async (id: number): Promise<ApiResponse<HomeownerProjectDto>> => {
    const res = await apiClient.get<ApiResponse<HomeownerProjectDto>>(`/api/projects/${id}`)
    return res.data
  },

  acceptBid: async (projectId: number, bidId: number): Promise<ApiResponse<unknown>> => {
    const res = await apiClient.post<ApiResponse<unknown>>(`/api/projects/${projectId}/accept-bid`, {
      bidId,
      startDate: new Date().toISOString(),
      expectedEndDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
    })
    return res.data
  },

  searchProjects: async (params: {
    locationId?: number
    projectType?: string
    minSquareFeet?: number
    maxSquareFeet?: number
    pageNumber?: number
    pageSize?: number
  }): Promise<ApiResponse<HomeownerProjectDto[]>> => {
    const res = await apiClient.get<ApiResponse<HomeownerProjectDto[]>>('/api/projects/search', { params })
    return res.data
  },
}

// ============================================================
// Contractor API
// ============================================================

export const contractorApi = {
  getDashboard: async (): Promise<ApiResponse<ContractorDashboardDto>> => {
    const res = await apiClient.get<ApiResponse<ContractorDashboardDto>>('/api/contractor/dashboard')
    return res.data
  },

  submitBid: async (data: SubmitBidRequest): Promise<ApiResponse<unknown>> => {
    const res = await apiClient.post<ApiResponse<unknown>>('/api/contractor/bid', data)
    return res.data
  },

  getMyBids: async (): Promise<ApiResponse<MyBidDto[]>> => {
    const res = await apiClient.get<ApiResponse<MyBidDto[]>>('/api/contractor/bids')
    return res.data
  },

  getProfile: async (id: number): Promise<ApiResponse<unknown>> => {
    const res = await apiClient.get<ApiResponse<unknown>>(`/api/contractor/${id}`)
    return res.data
  },

  getNearbyContractors: async (locationId: number, specialization?: string): Promise<ApiResponse<unknown[]>> => {
    const res = await apiClient.get<ApiResponse<unknown[]>>(`/api/contractor/nearby/${locationId}`, {
      params: { specialization },
    })
    return res.data
  },
}

// ============================================================
// Location API
// ============================================================

export const locationApi = {
  getAll: async (): Promise<ApiResponse<LocationDto[]>> => {
    const res = await apiClient.get<ApiResponse<LocationDto[]>>('/api/locations')
    return res.data
  },
}

// ============================================================
// Upload API
// ============================================================

export const uploadApi = {
  uploadPhoto: async (file: File): Promise<string> => {
    const form = new FormData()
    form.append('file', file)
    const res = await apiClient.post<ApiResponse<string>>('/api/upload/photo', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data.data
  },
}

export default apiClient
