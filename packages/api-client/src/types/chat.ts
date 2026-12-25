import type { A2uiFrame } from '../a2ui'

/** One fact the bots keep about the user across bots and threads (GET /me/memories). */
export type UserMemory = { id: string; text: string; createdAt: string; updatedAt: string }

export type Conversation = {
  id: string
  revision: number
  applicationId: string | null
  title: string
  pinned: boolean
  createdAt: string
  updatedAt: string
}

/** GET /conversations list row. push-be gateway conversationJson adds these beside Conversation. */
export type ConversationStatus = 'NEEDS_APPROVAL' | 'RUNNING' | 'DONE'

export type ConversationListItem = Conversation & {
  status: ConversationStatus
  queuePosition: number | null
  lastLine: string | null
  lastMessagePreview: string
  createdBy: { displayName: string }
  postingId: string | null
}

export type MessageAttachment = {
  type: string
  id: string
  documentId?: string
  title?: string
  /** APPLICATION chips in a company conversation: snapshot titles and file names. */
  documentTitles?: string[]
}

export type Message = {
  id: string
  conversationId: string
  role: 'USER' | 'ASSISTANT'
  text: string
  attachments: MessageAttachment[]
  operationId: string | null
  createdAt: string
}

export type AiOptions = {
  provider: 'OPENAI' | 'OPENROUTER' | 'CLAUDE' | 'GEMINI' | 'GROK'
  model: string
  effort: 'LOW' | 'MEDIUM' | 'HIGH' | 'MAX'
}

export type AccessMode = 'ALWAYS_ASK' | 'AUTO' | 'BYPASS'

export type ChatIntent =
  | 'posting'
  | 'review'
  | 'interview'
  | 'general'
  | 'match_posting'
  | 'fit'
  | 'gaps'
  | 'experience'
  | 'boost'
  | 'find_postings'
  | 'deadline_postings'
  | 'applications'
  | 'calendar'
  | 'hub_profile'
  | 'offer_reply'
  | 'coffee_chat'
  | 'career_post'

export type ToolTier = 'READ' | 'EXTERNAL_READ' | 'SAFE_WRITE' | 'RISKY_WRITE'

export type ToolRunState = 'run' | 'ok' | 'err' | 'wait'

export type StreamEvent = (
  | { type: 'token'; text: string }
  | { type: 'status'; text: string }
  | { type: 'done'; operation: unknown; awaiting?: 'approval' | 'choice' }
  | { type: 'error'; error: { code: string; message: string; details?: unknown } }
  | { type: 'cancelled' }
  | {
      type: 'tool'
      name: string
      state: ToolRunState
      summary: string
      tier?: ToolTier
      result?: Record<string, unknown>
      target?: string
      resultLine?: string
      extra?: string[]
      warning?: string
    }
  | A2uiFrame
  | { type: 'think'; seconds: number; phase: string }
  | { type: 'file'; name: string; mime: string; fileId: string; documentId: string | null; downloadUrl: string }
) & { seq?: number }

/** One chat job as GET .../turns returns it: stored stream frames minus status and done. */
export type ConversationTurn = {
  jobId: string
  status: 'PENDING' | 'RUNNING' | 'DONE' | 'FAILED' | 'CANCELLED'
  createdAt: string
  userMessageId: string | null
  assistantMessageId: string | null
  answer: { approvalId: string; optionId: string | null; optionIds?: string[] } | null
  events: Exclude<StreamEvent, { type: 'status' } | { type: 'done' }>[]
}

export type ApprovalResolution = { id: string; status: 'APPROVED' | 'REJECTED'; optionId: string; optionIds?: string[]; jobId?: string }

export type QueueJobStatus = 'QUEUED' | 'RUNNING' | 'RETRY' | 'DONE' | 'FAILED' | 'DEAD' | 'CANCELLED'

export type QueueJob<R = unknown> = {
  id: string
  type: string
  status: QueueJobStatus
  progress: unknown
  result: R | null
  error: { code?: string; message?: string; details?: unknown } | null
  createdAt: string
  updatedAt: string
}

export type JobAccepted = { jobId: string }

export type ConversationAttachment = { id: string }
