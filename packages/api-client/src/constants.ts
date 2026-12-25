import type { ApplicationStage } from './types'

export const REJECTED_BADGE = '불합격'

export const REJECTED_BADGE_STAGES = ['REJECTED', 'WITHDRAWN'] as const satisfies readonly ApplicationStage[]

export const MULTI_VALUE_QUERY_SEPARATOR = ','

export const RETRY_LIMIT = 1

export const HTTP_UNAUTHORIZED = 401

export const REQUEST_TIMEOUT_MS = 30_000

export const UPLOAD_TIMEOUT_MS = 120_000

// Only a stream (SSE) may stay open without limit.
export const REQUEST_TIMEOUT_DISABLED = false

export const EVENT_STREAM_ACCEPT = 'text/event-stream'

export const PARSE_ERROR = 'PARSE_ERROR'

export const TIMEOUT_ERROR = 'TIMEOUT'

export const IDEMPOTENCY_KEY_HEADER = 'Idempotency-Key'
export const A2UI_VERSION_HEADER = 'A2UI-Version'

export const FRAME_SEPARATOR = /\r?\n\r?\n/

export const QUEUE_BUSY = 'QUEUE_BUSY'

export const DEFAULT_RETRY_AFTER_SEC = 5

export const JOB_POLL_MS = 1500

export const SETTLED_JOB_STATUSES = ['DONE', 'FAILED', 'DEAD', 'CANCELLED'] as const

export const TERMINAL_STREAM_EVENTS: readonly string[] = ['done', 'error', 'cancelled']

export const INVALID_PATH = 'INVALID_PATH'
export const DOT_SEGMENT = /^(\.|%2e){1,2}$/i
export const UNSAFE_PATH_CHARACTER = /[?#\\\u0000-\u001f\u007f]/
