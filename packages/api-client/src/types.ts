import type { A2uiFrame } from './a2ui'

export type PageInfo = { nextCursor: string | null; hasMore: boolean; total?: number }
export type DataEnvelope<T> = { data: T }
export type ListEnvelope<T> = { data: T[]; page: PageInfo }
export type PageParams = { limit?: number; cursor?: string }

/** GET /me/posts, /me/saved-posts and /me/commented-posts. views and comments answer the first page only. */
export type MyPostsSort = 'latest' | 'views' | 'comments'
export type MyPostsParams = PageParams & { sort?: MyPostsSort }

/** GET /posts. push-be accepts sort=latest|popular and period=week (omitted means no window). */
export type PostsListParams = PageParams & {
  sort?: 'latest' | 'popular'
  period?: 'week'
}
export type SearchTrending = { terms: { term: string; count: number }[]; skills: { id: string; count: number }[] }

export type JobCategory = 'dev' | 'data' | 'design' | 'plan' | 'marketing' | 'sales' | 'hr' | 'ops'
export type CareerYears = '0' | '1-3' | '4-6' | '7-9' | '10+'
export type EmploymentType = 'full_time' | 'contract' | 'intern' | 'freelance' | 'dispatch'
export type CareerStatus = 'satisfied' | 'seeking' | 'feedback'
/** Hub tenure filter. push-be still accepts a legacy `0-2` from older clients. */
export type Tenure = '0' | '1-2' | '3-5' | '6-9' | '10+'
export type PostCategory = 'work' | 'dev' | 'daily' | 'career' | 'talk' | 'coffeechat' | 'marketing'
export type Tone = 'as_is' | 'professional' | 'confident' | 'concise' | 'technical' | 'friendly'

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

export type Career = { company: string; role: string; startedOn: string; endedOn: string | null; description: string }

export type Profile = {
  userId: string
  displayName: string
  avatarUrl: string | null
  headline: string
  jobCategory: JobCategory | null
  tenureYears: number | null
  careerStatus: CareerStatus | null
  openToOffers: boolean
  intro: string
  careers: Career[]
  skills: string[]
  followerCount: number
  followingCount?: number
  postCount?: number
  resumeSourceId: string | null
  /** The owner's company mail verification, linked to a business-verified company: the "{name} 재직 인증" badge. */
  verifiedCompany?: { name: string } | null
  updatedAt: string
  following?: boolean
  offered?: boolean
  /** Either side blocked the other: no offer can be sent. */
  blocked?: boolean
}

/** A profile change a Bot run applied at once: the fields it moved and whether it was put back (GET me/profile/changes/{id}). */
export type ProfileChange = { id: string; fields: string[]; undone: boolean; createdAt: string }

export type ProfileFilters = PageParams & {
  q?: string
  category?: JobCategory[]
  tenure?: Tenure[]
  status?: CareerStatus[]
  explore?: 'recommended' | 'offers' | 'received'
}

export type UserRef = { id: string; displayName: string; avatarUrl?: string | null }
export type SocialAuthor = UserRef & {
  employer?: boolean
  companyName?: string | null
  /** The author's 재직 인증 badge, as on profiles; null when hidden or not verified. */
  verifiedCompany?: { name: string } | null
  /** The company logo of an employer author; null for personal authors. */
  logoUrl?: string | null
}

export type OfferStatus = 'SENT' | 'READ' | 'ACCEPTED' | 'DECLINED'
export type OfferPosting = Pick<Posting, 'id' | 'company' | 'title' | 'imageUrl'>
export type OfferParty = UserRef & {
  companyName: string | null
  headline: string
  avatarUrl: string | null
  kind?: 'PERSON' | 'COMPANY'
}
export type Offer = {
  id: string
  sender: OfferParty
  recipient: OfferParty
  message: string
  posting: OfferPosting | null
  status: OfferStatus
  readAt: string | null
  /** When the recipient accepted or declined; null while open. */
  respondedAt?: string | null
  /** POST me/offers/:id/messages would succeed: ACCEPTED and the other party has not blocked the caller. */
  canSend?: boolean
  archivedAt?: string | null
  createdAt: string
}
export type OfferMessage = { id: string; offerId: string; sender: UserRef; body: string; createdAt: string }
export type BlockedUser = { user: UserRef & { companyName?: string | null }; createdAt: string }

export type Post = {
  id: string
  author: SocialAuthor
  category: PostCategory
  title: string
  body: string
  imageUrls: string[]
  commentCount: number
  viewCount: number
  /** Whether the signed-in reader saved the post; a server from before push-be #333 omits it. */
  saved?: boolean
  createdAt: string
}
export type Comment = { id: string; author: SocialAuthor; body: string; parentId?: string | null; createdAt: string; deleted?: boolean }

export type LinkKind = 'job' | 'github' | 'portfolio' | 'blog' | 'other'
export type UserLink = {
  id: string
  kind: LinkKind
  url: string
  title: string
  status: 'READING' | 'READ' | null
  fitCount: number
  aiRead: boolean
  createdAt: string
}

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

/** One fact the bots keep about the user across bots and threads (GET /me/memories). */
export type UserMemory = { id: string; text: string; createdAt: string; updatedAt: string }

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
export type GenerateDocumentInput = { expectedRevision: number; evidenceIds?: string[] }

export type AccountType = 'PERSONAL' | 'EMPLOYER'
export type CompanyRole = 'ADMIN' | 'MEMBER'
export type InvitePreview = { companyName: string; inviterName: string; inviterRole: CompanyRole; email: string; expiresAt: string }
export type EmployerPlan = 'BASIC' | 'PRO' | 'ULTRA'
export type BillingAudience = 'PERSONAL' | 'EMPLOYER'
export type BillingSource = 'STRIPE' | 'APP_STORE' | 'GOOGLE_PLAY'

/** KRW prices push-be charges through Toss Payments: monthly per plan, and one 1,500-credit pack. */
export type BillingPrices = { BASIC: number; PRO: number; ULTRA: number; pack: number }

export type BillingStatus = {
  subscriptionStatus: string
  plan: 'FREE' | 'PRO' | 'ULTRA' | null
  periodEndsAt: string | null
  balanceMicroCredits: number
  reservedMicroCredits: number
  monthlyMicroCredits: number
  spentMicroCredits: number
  audience?: BillingAudience
  source?: BillingSource
  /** False while push-be has payments closed (PAYMENTS_ENABLED off); missing on servers before push-be #246. */
  paymentsEnabled?: boolean
  /** When the plan's credits are granted again. Missing on servers that do not send it yet. */
  creditsRefillAt?: string
  /** Personal accounts: this month's settled micro credits per Bot, biggest first. Missing on servers before push-be #315. */
  usageByBot?: { id: string; name: string; usedMicroCredits: number }[]
  /** Company web payments run on Toss Payments. Missing on servers before the Toss switch. */
  provider?: 'toss'
  currency?: 'KRW'
  prices?: BillingPrices
  /** Next automatic charge. */
  renewsAt?: string | null
  /** True once the admin cancelled; the plan stays until `periodEndsAt` and is not charged again. */
  canceled?: boolean
}

export type CompanyBillingStatus = Omit<BillingStatus, 'plan'> & {
  plan: 'BASIC' | 'PRO' | 'ULTRA' | null
  audience?: BillingAudience
}

export type TossBillingAuth = { customerKey: string; planId: EmployerPlan; amount: number; orderName: string }
export type TossBillingConfirmInput = { authKey: string; customerKey: string; planId: EmployerPlan }
export type TossBillingConfirmResult = { plan: EmployerPlan; amount: number; receiptUrl: string | null }
export type TossTopupOrder = { orderId: string; amount: number; orderName: string; customerKey: string }
export type TossTopupConfirmInput = { paymentKey: string; orderId: string; amount: number }
export type TossTopupConfirmResult = { creditsAdded: number; receiptUrl: string | null }

export type PhoneCodeSent = { cooldownSeconds: number; expiresAt: string }

export type BusinessInput = { bNo: string; startDt: string; pNm: string; bNm: string }
export type Contact = { phone: string | null; email: string | null; loginEmail: string | null }
/**
 * 409 PHONE_TAKEN details from POST me/contact/phone. moveDocuments: true always moves the number and its phone login.
 * canMoveDocuments true: the other account logs in by phone only, so its documents and files are copied too.
 * canMoveDocuments false: it has another login, so only the number moves and moved is { documents: 0, files: 0 }.
 */
export type PhoneTakenDetails = { conflict: 'PHONE'; provider: 'phone'; canMoveDocuments: boolean }
export type ContactPhoneResult = { phone: string; moved?: { documents: number; files: number } }
export type ContactEmailSent = { email: string; verified: true } | PhoneCodeSent
export type ContactMissing = 'PHONE' | 'EMAIL'
/** A personal account's verified company mail (GET me/company-verification). companyName is the linked business-verified company, or null. */
export type CompanyVerification = {
  email: string
  emailDomain: string
  companyName: string | null
  verifiedAt: string
  expiresAt: string
  expired: boolean
  /** Whether the 재직 인증 badge shows on the owner's profile, posts and comments. */
  showBadge: boolean
}
export type PhoneVerifyResult = Session & { created: boolean }

export type Session = {
  accessToken: string
  refreshToken: string
  expiresIn: number
  user: {
    id: string
    displayName: string
    locale: string
    accountType?: AccountType
    companyId?: string | null
    companyRole?: CompanyRole | null
  }
}

export type Me = {
  id: string
  displayName: string
  locale: string
  createdAt: string
  accountType: AccountType
  companyId: string | null
  companyRole: CompanyRole | null
  email: string
  provider: string
}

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

/** 409 INVALID_TRANSITION details when DELETE /sources/:id is still cited by career evidence. */
export type ReferencedByEvidenceDetails = {
  reason: 'REFERENCED_BY_EVIDENCE'
  evidenceCount: number
}

/** details.reason values from the follow-up contract. Other routes still add their own. */
export type ApiErrorReason =
  | ReferencedByEvidenceDetails['reason']
  | InviteExpiredDetails['reason']
  | 'INVALID'
  | 'ACCEPTED'
  | 'COMPANY_DELETING'
  | 'EMAIL_MISMATCH'
  | 'ALREADY_MEMBER'
  | 'POSTING_CLOSED'

export type ApplicantCounts = { total: number; applied: number; screening: number; interview: number; offer: number; rejected: number }

export type ConsentTerms = {
  version: string | null
  age14At: string | null
  serviceTermsAt: string | null
  privacyAt: string | null
  marketing: boolean
  marketingAt: string | null
  /** The server's answer to "may this account go on without agreeing again?". Absent on older servers. */
  termsValid?: boolean
}
export type LegalDocumentStatus = { version: string; effectiveOn: string; url: string }
/** GET legal: the published version. `previous` is the version still in force until `effectiveOn`, else null. */
export type LegalStatus = {
  version: string
  effectiveOn: string
  documents: Record<'termsOfService' | 'privacyPolicy' | 'privacyConsent' | 'marketingConsent' | 'paidTerms', LegalDocumentStatus>
  previous: { version: string; effectiveOn: string; termsOfServiceUrl: string; privacyPolicyUrl: string } | null
}
export type Consent = {
  referenceData: boolean
  updatedAt: string | null
  terms?: ConsentTerms
  aiTransfer?: { version: string | null; at: string | null; aiTransferValid?: boolean }
  /** `available` is true once the server takes the reference data consent on its own. Absent on older servers. */
  referenceConsent?: { available: boolean; version: string | null; at: string | null; askAgain: boolean }
}
/** `referenceDataVersion` marks a free choice; without it the server reads `referenceData: true` as an older app's overseas notice. */
export type ConsentPatch =
  | { referenceData: true; referenceDataVersion: string }
  | { referenceData: false }
  | { aiTransfer: true; aiTransferVersion: string }
  | { aiTransfer: false }
export type SignupTermsInput = {
  age14: true
  serviceTerms: true
  privacy: true
  marketing: boolean
  termsVersion?: string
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

export type LedgerEntry = {
  id: string
  /** WRITE_OFF (push-be #253): credits forgiven when an AI job overran; never a payment, amountUsd null. */
  type: 'PURCHASE' | 'REFUND' | 'WRITE_OFF'
  amountMicroCredits: number
  balanceAfter: number
  referenceId: string | null
  createdAt: string
  /** Payment label ({Plan} 월 구독, 크레딧 구매, 크레딧 구매 환불, 플랜 변경 환급); null for credit grants. */
  description: string | null
  /** USD of a Stripe payment, negative for a refund; null when the row is not a Stripe payment. */
  amountUsd: number | null
  receiptUrl: string | null
}

/** The password is chosen when the mailed link is opened (`emailVerify`), not at signup. */
export type EmailSignupInput = {
  email: string
  accountType: AccountType
  displayName: string
  /** The 약관·개인정보처리방침 checkbox; push-be #240 requires true for every email signup. */
  agreeTerms?: boolean
  consentReference?: boolean
  /** The version of the terms the form showed. */
  termsVersion?: string
}

export type VerifyIapInput = {
  platform: 'APP_STORE' | 'GOOGLE_PLAY'
  productId: string
  signedTransaction?: string
  purchaseToken?: string
}

export type VerifyIapResult = {
  plan: BillingStatus['plan']
  periodEndsAt: string | null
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

export type ConversationAttachment = { id: string }

