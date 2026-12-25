import type { Career } from './social'
import type { EmployerPlan } from './billing'

export type ApplicationStage =
  | 'DISCOVERED' | 'PREPARING' | 'READY' | 'APPLIED' | 'SCREENING'
  | 'INTERVIEW' | 'OFFER' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN'

export type CompanyConsentInput = { agreed: true; version: string }

export type Application = {
  id: string
  revision: number
  jobId: string
  company: string
  title: string
  stage: ApplicationStage
  appliedAt: string | null
  createdAt: string
  fitScore?: number | null
  companyConsent?: { version: string; agreedAt: string } | null
}

export type CompanyRole = 'ADMIN' | 'MEMBER'

export type InvitePreview = { companyName: string; inviterName: string; inviterRole: CompanyRole; email: string; expiresAt: string }

export type BusinessInput = { bNo: string; startDt: string; pNm: string; bNm: string }

export type Company = {
  id: string
  bNo: string
  name: string
  plan: EmployerPlan | null
  verifiedAt: string
  role: CompanyRole
  seats: { used: number; limit: number }
  legalName?: string | null
  representativeName?: string | null
  industry?: string | null
  website?: string | null
  intro?: string | null
  logoKey?: string | null
  logoUrl?: string | null
}

export type UpdateCompanyInput = Partial<
  Record<'legalName' | 'representativeName' | 'industry' | 'website' | 'intro' | 'logoKey', string | null>
>

export type CompanyMember = { userId: string; email: string; displayName?: string; role: CompanyRole; joinedAt: string }

export type CompanyInvite = { id: string; email: string; expiresAt: string; invitedAt: string }

export type EmployerStage = 'SCREENING' | 'INTERVIEW' | 'OFFER' | 'REJECTED'

export type ApplicantDocumentKind = 'PROFILE' | 'PDF' | 'FILE'

export type ApplicantSummary = {
  applicationId: string
  applicant: { displayName: string; headline: string | null; jobCategory?: string | null; tenureYears?: number | null; avatarUrl?: string | null }
  stage: ApplicationStage
  /** Send as expectedRevision when changing the stage. */
  revision: number
  appliedAt: string
  /** Distinct kinds in fixed order PROFILE, PDF, FILE. */
  documentKinds?: ApplicantDocumentKind[]
  documents?: { title: string; pages: number | null }[]
  /** True until any member of the company opens this applicant. */
  isNew: boolean
}

/** GET /postings/:id/applicants row. */
export type ApplicantListItem = ApplicantSummary

export type ApplicantFile = { id: string; fileName: string; mimeType: string; size: number; pageCount: number | null }

export type ApplicantDetail = {
  application: Application
  documents: { id: string; title: string; content: string }[]
  files?: ApplicantFile[]
  applicant?: {
    displayName: string
    email: string
    /** The verified contact phone (E.164), or null. */
    phone?: string | null
    headline: string
    careers: Partial<Career>[]
    skills: string[]
    /** The applicant's user id when the hub profile is public, else null. */
    hubProfileId: string | null
    /** SUBMITTED is the profile captured at apply time. CURRENT is the live profile, when there is no snapshot. */
    profileSource: 'SUBMITTED' | 'CURRENT'
    /** When the submitted profile was captured. Null when profileSource is CURRENT. */
    capturedAt: string | null
  }
  /** The company agent's latest document review of this application. It marks what to check; it never decides. */
  aiReview?: ApplicantAiReview | null
  /** The company agent's latest interview kit for this application. */
  interviewKit?: ApplicantInterviewKit | null
}

export type ApplicantAiReview = {
  id: string
  conversationId: string
  createdAt: string
  summary: string
  matches: { requirement: string; status: 'MET' | 'PARTIAL' | 'MISSING'; evidence: string | null }[]
  flags: { title: string; level: 'CHECK' | 'SUPPORTED' | 'UNKNOWN'; reason: string; quote: string | null }[]
}

export type ApplicantInterviewKit = {
  id: string
  conversationId: string
  createdAt: string
  questions: { text: string; verify: string; goodSignals: string[]; cautionSignals: string[]; fromFlag: string | null }[]
}

/** 404/409 details when an invite link has expired. inviterName is empty when that member is gone. */
export type InviteExpiredDetails = {
  reason: 'EXPIRED'
  companyName: string
  inviterName: string
  expiresAt: string | null
}

export type ApplicantCounts = { total: number; applied: number; screening: number; interview: number; offer: number; rejected: number }
