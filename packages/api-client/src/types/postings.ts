import type { PageParams } from './common'

export type SearchTrending = { terms: { term: string; count: number }[]; skills: { id: string; count: number }[] }

export type JobCategory = 'dev' | 'data' | 'design' | 'plan' | 'marketing' | 'sales' | 'hr' | 'ops'

export type CareerYears = '0' | '1-3' | '4-6' | '7-9' | '10+'

export type EmploymentType = 'full_time' | 'contract' | 'intern' | 'freelance' | 'dispatch'

export type PostingStatus = 'DRAFT' | 'OPEN' | 'CLOSED'

export type Posting = {
  id: string
  company: string
  title: string
  jobCategory: JobCategory
  imageUrl: string | null
  skills: string[]
  careerMin: number
  careerMax: number | null
  location: string
  employmentType: EmploymentType
  deadline: string | null
  bookmarked: boolean
  applied: boolean
  sourceUrl: string | null
  createdAt: string
  revision?: number
  closedAt?: string | null
  /** Present for company members; older servers omit it. */
  status?: PostingStatus
  /** A sample posting cannot receive applications. Missing means it is not a sample. */
  isSample?: boolean
  /** The viewer withdrew an application to this posting. Missing means false; applied stays true. */
  applicationWithdrawn?: boolean
}

/** Member-only fields push-be adds to the company list and to create; get, update and close answer newApplicantCount 0 and createdBy null. */
export type CompanyPostingFields = {
  applicantCount?: number
  /** Applicants the company has not opened yet. */
  newApplicantCount?: number
  createdBy?: { displayName: string } | null
  draftSource?: 'AGENT' | 'MANUAL' | null
}

export type CompanyPosting = Posting & CompanyPostingFields

export type PostingDetail = Posting & CompanyPostingFields & {
  description: string
  requirements: string[]
  workConditions: Record<string, unknown>
  preferred?: string[]
}

export type PostingFilters = PageParams & {
  q?: string
  sort?: 'latest' | 'deadline' | 'popular'
  deadlineWithin?: '7'
  category?: JobCategory[]
  skills?: string[]
  careerYears?: CareerYears[]
  location?: string[]
  employmentType?: EmploymentType[]
}

export type CreatePostingInput = {
  /** DRAFT keeps the posting off the public list; omitted means OPEN. */
  status?: 'DRAFT' | 'OPEN'
  title: string
  jobCategory: JobCategory
  careerMin: number
  careerMax?: number | null
  location: string
  employmentType: EmploymentType
  description: string
  skills?: string[]
  imageKey?: string
  deadline?: string | null
  requirements?: string[]
  preferred?: string[]
  workConditions?: Record<string, unknown>
}

export type UpdatePostingInput = Partial<CreatePostingInput> & { expectedRevision: number }
