export type ApiErrorBody = {
  code: string
  message: string
  userMessage?: string
  requestId?: string
  /** reason is an ApiErrorReason when the route sets one, including REFERENCED_BY_EVIDENCE and EXPIRED. */
  details?: Record<string, unknown> | null
}

export class ApiError extends Error {
  readonly code: string
  readonly status: number
  readonly details?: Record<string, unknown> | null
  /** The server's sentence for a person, in the request's language. */
  readonly userMessage?: string

  constructor(message: string, code: string, status: number, details?: Record<string, unknown> | null, userMessage?: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
    this.details = details
    this.userMessage = userMessage
  }
}

export const isConsentRequired = (error: unknown): error is ApiError =>
  error instanceof ApiError && error.status === 403 && error.code === 'CONSENT_REQUIRED'

export class QueueBusyError extends ApiError {
  readonly retryAfterSec: number

  constructor(message: string, retryAfterSec: number, details?: Record<string, unknown> | null) {
    super(message, 'QUEUE_BUSY', 429, details)
    this.name = 'QueueBusyError'
    this.retryAfterSec = retryAfterSec
  }
}
