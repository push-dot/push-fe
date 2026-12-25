export type Tone = 'as_is' | 'professional' | 'confident' | 'concise' | 'technical' | 'friendly'

export type ResumeDocument = {
  id: string
  revision: number
  title: string
  kind: string
  status: string
  updatedAt: string
  applicationId: string | null
  latestVersionId: string | null
  finalizedVersionId: string | null
}

/** GET /documents?archived=1. archivedAt is updatedAt; purgeAt is 30 days later. */
export type ArchivedDocument = ResumeDocument & { archivedAt: string; purgeAt: string }

export type OriginalRemovedReason = 'RESIDENT_NUMBER'

export type Source = {
  id: string
  fileName: string
  mimeType: string
  size: number
  sha256: string
  status: string
  createdAt?: string
  kind?: string
  /** Set when the server deleted the original file and kept only masked text. Missing means nothing was removed. */
  originalRemovedReason?: OriginalRemovedReason | null
  /** UNKNOWN means the server is still reading the file; any other value means the check is done. */
  textQuality?: string | null
}

export type UploadedSource = Source & { jobId?: string }

export type SourceItem = Pick<
  Source,
  'id' | 'fileName' | 'mimeType' | 'size' | 'originalRemovedReason' | 'textQuality'
> & {
  pageCount: number | null
  createdAt: string | null
  origin: string
  kind?: string | null
  /** AI documents only: the application's company and posting title; null for uploads. */
  company?: string | null
  postingTitle?: string | null
}

export type ProfileDraft = {
  displayName: string
  headline: string
  tenureYears: number | null
  intro: string
  careers: { company: string; title: string; start: string; end: string }[]
  skills: string[]
}

export type GenerateDocumentInput = { expectedRevision: number; evidenceIds?: string[] }

/** 409 INVALID_TRANSITION details when DELETE /sources/:id is still cited by career evidence. */
export type ReferencedByEvidenceDetails = {
  reason: 'REFERENCED_BY_EVIDENCE'
  evidenceCount: number
}
