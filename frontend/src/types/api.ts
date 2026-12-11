export type GlobalRole = 'USER' | 'ADMIN'
export type AccountStatus = 'ACTIVE' | 'DISABLED'
export type TripRole = 'OWNER' | 'EDITOR' | 'VIEWER'
export type InvitationStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED' | 'CANCELLED'
export type ExpenseCategory =
  'ACCOMMODATION' | 'TRANSPORT' | 'FOOD' | 'ACTIVITIES' | 'SHOPPING' | 'OTHER'

export interface UserProfile {
  id: number
  fullName: string
  email: string
  role: GlobalRole
  status: AccountStatus
}

export interface AuthResponse {
  accessToken: string
  tokenType: string
  expiresIn: number
}

export interface Trip {
  id: number
  title: string
  description: string | null
  destination: string
  startDate: string
  endDate: string
  ownerId: number
  ownerName: string
}

export interface TripMember {
  userId: number
  fullName: string
  email: string
  role: TripRole
  joinedAt: string
}

export interface Activity {
  id: number
  title: string
  description: string | null
  location: string | null
  startTime: string
  endTime: string
  estimatedCost: number | null
  displayOrder: number | null
}

export interface Itinerary {
  id: number
  tripId: number
  date: string
  notes: string | null
  activities: Activity[]
}

export interface MemberBalance {
  userId: number
  fullName: string
  totalPaid: number
  totalShare: number
  settlementsSent: number
  settlementsReceived: number
  netBalance: number
}

export interface Invitation {
  invitationId: number
  tripId: number
  inviteeEmail: string
  proposedRole: TripRole
  status: InvitationStatus
  expiresAt: string
}

export interface TripDocument {
  id: number
  tripId: number
  uploadedById: number
  originalFileName: string
  contentType: string
  fileSize: number
  createdAt: string
}

export interface NotificationItem {
  id: number
  tripId: number | null
  type: string
  title: string
  message: string
  read: boolean
  createdAt: string
}

export interface ApiErrorResponse {
  timestamp?: string
  status?: number
  error?: string
  message?: string
  path?: string
  validationErrors?: Record<string, string>
}

export interface ParsedApiError {
  message: string
  fieldErrors: Record<string, string>
}
