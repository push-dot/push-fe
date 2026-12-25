export type PageInfo = { nextCursor: string | null; hasMore: boolean; total?: number }

export type DataEnvelope<T> = { data: T }

export type ListEnvelope<T> = { data: T[]; page: PageInfo }

export type PageParams = { limit?: number; cursor?: string }
