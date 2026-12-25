import type { Tone } from './documents'
import type { AiOptions, AccessMode } from './chat'

export type NotificationType = 'DEADLINE' | 'OFFER' | 'COMMENT' | 'AI_DONE' | 'APPLICATION_STAGE' | 'NOTICE'

export type AppNotification = {
  id: string
  type: NotificationType
  title: string
  body: string
  target: { kind: 'posting' | 'offer' | 'post' | 'conversation' | 'calendar' | 'activity' | 'bot' | 'notice' | 'job' | 'document'; id: string; url?: string; effectiveOn?: string }
  readAt: string | null
  createdAt: string
}

/** The operator notice to show as a banner until its effective day (GET /me/notice). */
export type CurrentNotice = { key: string; title: string; body: string; url: string; effectiveOn: string }

export type WebNotification = AppNotification

export type Settings = {
  notifyDeadline: boolean
  notifyOffer: boolean
  notifyComment: boolean
  notifyAiDone: boolean
  notifyApplicationStage?: boolean
  locale: 'ko' | 'en'
  profilePublic: boolean
  careerStatusVisibility: 'everyone' | 'followers' | 'private'
  hideFromCurrentCompany: boolean
  contactVisibility: 'everyone' | 'followers' | 'accepted' | 'private'
  defaultTone: Tone
  chatRetentionDays?: number | null
  allowAiReadMyFiles: boolean
  aiAccessMode: AccessMode
  defaultEffort?: AiOptions['effort']
  confirmBeforeEdit?: boolean
}

export type CalendarEvent = {
  id: string
  revision: number
  applicationId: string | null
  type: 'INTERVIEW' | 'DEADLINE' | 'FOLLOW_UP' | 'CUSTOM' | 'COFFEE_CHAT'
  title: string
  startsAt: string
  endsAt: string
  timeZone: string
  source: 'LOCAL' | 'GOOGLE'
  externalId: string | null
  notes: string
  remindAt?: string | null
  location?: string | null
  createdAt: string
  updatedAt: string
}

export type CreateCalendarEventInput = Pick<CalendarEvent, 'type' | 'title' | 'startsAt' | 'endsAt'> &
  Partial<Pick<CalendarEvent, 'timeZone' | 'notes' | 'remindAt' | 'location' | 'applicationId'>>

export type GoogleIntegration = {
  enabled: boolean
  connected: boolean
  scopes: string[]
  gmailStatus: 'CONNECTED' | 'DISCONNECTED' | 'DISABLED'
  calendarStatus: 'CONNECTED' | 'DISCONNECTED'
  lastSyncedAt: string | null
}
