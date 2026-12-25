import type { Client } from './client'
import { readEvents } from './sse'
import { ApiError } from './errors'
import { TERMINAL_STREAM_EVENTS } from './constants'
import type {
  AccessMode, AccountType, AiOptions, ApprovalResolution, ArchivedDocument, CompanyConsentInput, CompanyInvite, UpdateCompanyInput, ChatIntent, GenerateDocumentInput, JobAccepted, QueueJob, UploadedSource, AppNotification, CurrentNotice, ApplicantCounts, ApplicantDetail, ApplicantSummary, Application, ApplicationStage, BillingStatus,
  CalendarEvent, Comment, CreateCalendarEventInput, GoogleIntegration, Company, CompanyBillingStatus, CompanyMember, TossBillingAuth, TossBillingConfirmInput, TossBillingConfirmResult, TossTopupConfirmInput, TossTopupConfirmResult, TossTopupOrder, CompanyPosting, Consent, ConsentPatch, Conversation, ConversationAttachment, CreatePostingInput,
  BlockedUser, BusinessInput, ConversationListItem, DataEnvelope, EmailSignupInput, EmployerPlan, EmployerStage, LedgerEntry, LinkKind, ListEnvelope, Me, Message, ConversationTurn,
  InvitePreview, Offer, MyPostsParams, OfferMessage, PageParams, CompanyVerification, Contact, ContactEmailSent, ContactPhoneResult, PhoneCodeSent, PhoneVerifyResult, Post, PostCategory, PostsListParams, ProfileDraft, Posting, PostingDetail, PostingFilters, Profile, ResumeDocument,
  ProfileChange, ProfileFilters, SearchTrending, Session, Settings, UserMemory, SignupTermsInput, Source, SourceItem, StreamEvent, Tone, UpdatePostingInput, UserLink, VerifyIapInput, VerifyIapResult,
  WebNotification, LegalStatus,
} from './types'

const bearer = (accessToken?: string) => (accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined)

const unwrap = async <T>(p: Promise<DataEnvelope<T>>) => (await p).data

export const createApi = (c: Client) => ({
  legal: () => unwrap(c.get<DataEnvelope<LegalStatus>>('legal')),

  auth: {
    start: (provider: 'google' | 'github' | 'apple', query: { codeChallenge: string; redirectUri: string; accountType?: AccountType }) =>
      unwrap(c.get<DataEnvelope<{ authorizationUrl: string; state: string }>>(`auth/${provider}/start`, {
        query: { ...query, codeChallengeMethod: 'S256' },
      })),
    exchange: (body: { code: string; codeVerifier: string }) => unwrap(c.post<DataEnvelope<Session>>('auth/exchange', { body })),
    appleNative: (body: { identityToken: string; nonce: string; fullName?: { givenName?: string; familyName?: string } }) =>
      unwrap(c.post<DataEnvelope<Session>>('auth/apple/native', { body })),
    phoneSend: (phone: string) => unwrap(c.post<DataEnvelope<PhoneCodeSent>>('auth/phone/send', { body: { phone } })),
    phoneVerify: (body: { phone: string; code: string }) =>
      unwrap(c.post<DataEnvelope<PhoneVerifyResult>>('auth/phone/verify', { body })),
    refresh: (refreshToken: string) => unwrap(c.post<DataEnvelope<Session>>('auth/refresh', { body: { refreshToken } })),
    // A web session kept in the push_rt cookie has no token to send; push-be reads the cookie instead.
    logout: (refreshToken?: string) => c.post<void>('auth/logout', { body: refreshToken ? { refreshToken } : {} }),
    me: () => unwrap(c.get<DataEnvelope<Me>>('auth/me')),
    // Mails a 6-digit code. The same body again is the resend; inside the cooldown it is 429 RATE_LIMITED (details.retryAfterSec).
    emailSignup: (body: EmailSignupInput) =>
      unwrap(c.post<DataEnvelope<PhoneCodeSent>>('auth/email/signup', { body })),
    // Spends a right code and returns the single-use token emailVerify takes with the password.
    emailSignupCode: (email: string, code: string) =>
      unwrap(c.post<DataEnvelope<{ token: string }>>('auth/email/signup/code', { body: { email, code } })),
    // The signup token from emailSignupCode carries the steps in order: business, phone send, phone code, then emailVerify.
    emailSignupBusiness: (token: string, body: BusinessInput) =>
      unwrap(c.post<DataEnvelope<{ bNo: string; name: string; legalName: string | null }>>('auth/email/signup/business', { body: { token, ...body } })),
    emailSignupPhoneSend: (token: string, phone: string) =>
      unwrap(c.post<DataEnvelope<PhoneCodeSent>>('auth/email/signup/phone/send', { body: { token, phone } })),
    emailSignupPhone: (token: string, phone: string, code: string) =>
      unwrap(c.post<DataEnvelope<{ phone: string }>>('auth/email/signup/phone', { body: { token, phone, code } })),
    // With the steps done this creates the EMPLOYER account as ADMIN of its verified company and logs in.
    emailVerify: (token: string, password: string) =>
      unwrap(c.post<DataEnvelope<Session>>('auth/email/verify', { body: { token, password } })),
    emailLogin: (email: string, password: string) =>
      unwrap(c.post<DataEnvelope<Session>>('auth/email/login', { body: { email, password } })),
    requestPasswordReset: async (email: string) => {
      await c.raw('POST', 'auth/email/password-reset', { body: { email } })
    },
    confirmPasswordReset: (token: string, password: string) =>
      c.post<void>('auth/email/password-reset/confirm', { body: { token, password } }),
    passwordResetEmail: (token: string) =>
      unwrap(c.get<DataEnvelope<{ email: string }>>(`auth/email/password-reset/${encodeURIComponent(token)}`)),
  },

  postings: {
    list: (f: PostingFilters = {}) => c.get<ListEnvelope<Posting>>('postings', { query: f }),
    mine: (p: PageParams = {}) => c.get<ListEnvelope<CompanyPosting>>('companies/me/postings', { query: p }),
    locations: (f: PostingFilters = {}) =>
      unwrap(c.get<DataEnvelope<{ location: string; count: number }[]>>('postings/locations', { query: f })),
    get: (id: string) => unwrap(c.get<DataEnvelope<PostingDetail>>(`postings/${id}`)),
    bookmark: (id: string) => c.post<void>(`postings/${id}/bookmark`),
    unbookmark: (id: string) => c.delete<void>(`postings/${id}/bookmark`),
    apply: (id: string, documentIds: string[], sourceIds: string[] = [], companyConsent?: CompanyConsentInput) =>
      unwrap(c.post<DataEnvelope<Application>>(`postings/${id}/apply`, {
        body: companyConsent ? { documentIds, sourceIds, companyConsent } : { documentIds, sourceIds },
      })),
    create: (body: CreatePostingInput) => unwrap(c.post<DataEnvelope<PostingDetail>>('postings', { body })),
    update: (id: string, body: UpdatePostingInput) => unwrap(c.patch<DataEnvelope<PostingDetail>>(`postings/${id}`, { body })),
    close: (id: string, expectedRevision: number) =>
      unwrap(c.post<DataEnvelope<PostingDetail>>(`postings/${id}/close`, { body: { expectedRevision } })),
    applicants: (id: string, query?: PageParams & { stage?: ApplicationStage }) =>
      c.get<ListEnvelope<ApplicantSummary>>(`postings/${id}/applicants`, { query }),
    applicant: (postingId: string, applicationId: string) =>
      unwrap(c.get<DataEnvelope<ApplicantDetail>>(`postings/${postingId}/applicants/${applicationId}`)),
    /** The attached file's bytes (Content-Disposition carries the name). */
    applicantFile: (postingId: string, applicationId: string, fileId: string) =>
      c.raw('GET', `postings/${postingId}/applicants/${applicationId}/files/${fileId}`),
    applicantCounts: (id: string) => unwrap(c.get<DataEnvelope<ApplicantCounts>>(`postings/${id}/applicant-counts`)),
    // A stale expectedRevision answers 409 REVISION_CONFLICT with details.currentRevision.
    setApplicantStage: (postingId: string, applicationId: string, stage: EmployerStage, expectedRevision?: number) =>
      unwrap(c.patch<DataEnvelope<Application>>(`postings/${postingId}/applicants/${applicationId}`, { body: { stage, expectedRevision } })),
    fit: (id: string, documentId: string) => unwrap(c.post<DataEnvelope<JobAccepted>>(`postings/${id}/fit`, { body: { documentId } })),
  },

  documents: {
    list: (query: PageParams & { applicationId?: string; kind?: string } = {}) =>
      c.get<ListEnvelope<ResumeDocument>>('documents', { query }),
    listArchived: (query: PageParams & { applicationId?: string; kind?: string } = {}) =>
      c.get<ListEnvelope<ArchivedDocument>>('documents', { query: { ...query, archived: 1 } }),
    generate: (id: string, body: GenerateDocumentInput) =>
      unwrap(c.post<DataEnvelope<JobAccepted>>(`documents/${id}/generate`, { body })),
    setBaseProfile: (id: string) =>
      unwrap(c.post<DataEnvelope<{ documentId: string; profileUserId: string }>>(`documents/${id}/base-profile`, { body: {} })),
    get: (id: string) => unwrap(c.get<DataEnvelope<ResumeDocument>>(`documents/${encodeURIComponent(id)}`)),
    exportFile: (id: string, versionId: string, format: 'PDF' | 'DOCX' = 'PDF') =>
      c.raw('GET', `documents/${encodeURIComponent(id)}/versions/${encodeURIComponent(versionId)}/export`, { query: { format } }),
    rename: (id: string, expectedRevision: number, title: string) =>
      unwrap(c.patch<DataEnvelope<ResumeDocument>>(`documents/${encodeURIComponent(id)}`, { body: { expectedRevision, title } })),
    // push-be deletes a Push document by archiving it; DELETE sources/:id is for uploaded files only.
    archive: (id: string, expectedRevision: number) =>
      unwrap(c.post<DataEnvelope<ResumeDocument>>(`documents/${encodeURIComponent(id)}/archive`, { body: { expectedRevision } })),
    restore: (id: string, expectedRevision: number) =>
      unwrap(c.post<DataEnvelope<ResumeDocument>>(`documents/${encodeURIComponent(id)}/restore`, { body: { expectedRevision } })),
  },

  jobs: {
    get: <R = unknown>(id: string) => unwrap(c.get<DataEnvelope<QueueJob<R>>>(`ai/jobs/${id}`)),
  },

  search: <T extends 'postings' | 'people' | 'posts'>(q: string, type: T, page: PageParams = {}) =>
    c.get<ListEnvelope<T extends 'postings' ? Posting : T extends 'people' ? Profile : Post>>('search', {
      query: { q, type, ...page },
    }),

  searchTrending: () => unwrap(c.get<DataEnvelope<SearchTrending>>('search/trending')),

  profiles: {
    list: (f: ProfileFilters = {}) => c.get<ListEnvelope<Profile>>('profiles', { query: f }),
    get: (userId: string) => unwrap(c.get<DataEnvelope<Profile>>(`profiles/${userId}`)),
    offer: (userId: string, body: { message: string; postingId?: string }) =>
      unwrap(c.post<DataEnvelope<Offer>>(`profiles/${userId}/offer`, { body })),
    follow: (userId: string) => c.post<void>(`users/${userId}/follow`),
    unfollow: (userId: string) => c.delete<void>(`users/${userId}/follow`),
  },

  me: {
    // The phone and email an employer reaches; POST postings/:id/apply is 403 CONTACT_REQUIRED until both are set.
    contact: () => unwrap(c.get<DataEnvelope<Contact>>('me/contact')),
    // Send the SMS code with auth.phoneSend. 409 PHONE_TAKEN (PhoneTakenDetails) leaves the code open for moveDocuments.
    verifyContactPhone: (body: { phone: string; code: string; moveDocuments?: boolean }) =>
      unwrap(c.post<DataEnvelope<ContactPhoneResult>>('me/contact/phone', { body })),
    // The verified login email answers verified: true at once; any other gets a mailed 6-digit code.
    sendContactEmail: (email: string) => unwrap(c.post<DataEnvelope<ContactEmailSent>>('me/contact/email/send', { body: { email } })),
    verifyContactEmail: (email: string, code: string) =>
      unwrap(c.post<DataEnvelope<{ email: string; verified: true }>>('me/contact/email', { body: { email, code } })),
    // Personal accounts only (403 for employers). Free mail is 422 FREE_MAIL_DOMAIN; a mail another account verified is 409 EMAIL_IN_USE.
    companyVerification: () => unwrap(c.get<DataEnvelope<CompanyVerification | null>>('me/company-verification')),
    sendCompanyVerificationEmail: (email: string) =>
      unwrap(c.post<DataEnvelope<PhoneCodeSent>>('me/company-verification/email', { body: { email } })),
    verifyCompany: (email: string, code: string) =>
      unwrap(c.post<DataEnvelope<CompanyVerification>>('me/company-verification', { body: { email, code } })),
    removeCompanyVerification: () => c.delete<void>('me/company-verification'),
    // false hides verifiedCompany on the owner's profile, posts and comments, the owner included.
    setCompanyBadge: (showBadge: boolean) =>
      unwrap(c.patch<DataEnvelope<CompanyVerification>>('me/company-verification', { body: { showBadge } })),
    deleteAccount: (body?: { appleAuthorizationCode?: string }) => c.delete<void>('me', body ? { body } : undefined),
    profile: () => unwrap(c.get<DataEnvelope<Profile>>('me/profile')),
    /** expectedUpdatedAt is the updatedAt string as read; a newer profile answers 409 PROFILE_CHANGED. */
    updateProfile: (patch: Partial<Profile> & { avatarKey?: string; expectedUpdatedAt?: string | null }) =>
      unwrap(c.patch<DataEnvelope<Profile>>('me/profile', { body: patch })),
    /** The changeId of an update_my_profile tool line; 404 when it is not the caller's. */
    profileChange: (id: string) => unwrap(c.get<DataEnvelope<ProfileChange>>(`me/profile/changes/${id}`)),
    /** Puts the replaced values back, once: a second call is 409 (ApiError.status). Resolves with the profile as it is now. */
    undoProfileChange: (id: string) => unwrap(c.post<DataEnvelope<Profile>>(`me/profile/changes/${id}/undo`)),
    bookmarks: (p: PageParams = {}) => c.get<ListEnvelope<Posting>>('me/bookmarks', { query: p }),
    postingViews: (p: PageParams = {}) => c.get<ListEnvelope<Posting>>('me/posting-views', { query: p }),
    follows: (p: PageParams = {}) => c.get<ListEnvelope<Profile>>('me/follows', { query: p }),
    followers: (p: PageParams = {}) => c.get<ListEnvelope<Profile>>('me/followers', { query: p }),
    posts: (p: MyPostsParams = {}) => c.get<ListEnvelope<Post>>('me/posts', { query: p }),
    commentedPosts: (p: MyPostsParams = {}) => c.get<ListEnvelope<Post>>('me/commented-posts', { query: p }),
    savedPosts: (p: MyPostsParams = {}) => c.get<ListEnvelope<Post>>('me/saved-posts', { query: p }),
    /** The profile screen as a PDF; photo stamps the avatar on the first page. */
    profilePdf: (photo = false) => c.raw('GET', 'me/profile/pdf', { query: photo ? { photo: 1 } : undefined }),
    offers: (box: 'received' | 'sent', p: PageParams & { archived?: 1 } = {}) =>
      c.get<ListEnvelope<Offer>>('me/offers', { query: { box, ...p } }),
    offer: (id: string) => unwrap(c.get<DataEnvelope<Offer>>(`me/offers/${id}`)),
    acceptOffer: (id: string, reply?: string) =>
      unwrap(c.post<DataEnvelope<Offer>>(`me/offers/${id}/accept`, { body: reply ? { reply } : {} })),
    declineOffer: (id: string) => unwrap(c.post<DataEnvelope<Offer>>(`me/offers/${id}/decline`)),
    archiveOffer: (id: string) => unwrap(c.post<DataEnvelope<Offer>>(`me/offers/${id}/archive`)),
    unarchiveOffer: (id: string) => unwrap(c.post<DataEnvelope<Offer>>(`me/offers/${id}/unarchive`)),
    reportOffer: (id: string, reason?: string) => c.post<void>(`me/offers/${id}/report`, { body: reason ? { reason } : {} }),
    blocks: (p: PageParams = {}) => c.get<ListEnvelope<BlockedUser>>('me/blocks', { query: p }),
    blockUser: (userId: string) => c.post<void>('me/blocks', { body: { userId } }),
    unblockUser: (userId: string) => c.delete<void>(`me/blocks/${userId}`),
    offerMessages: (id: string, p: PageParams = {}) =>
      c.get<ListEnvelope<OfferMessage>>(`me/offers/${id}/messages`, { query: p }),
    sendOfferMessage: (id: string, body: string) =>
      unwrap(c.post<DataEnvelope<OfferMessage>>(`me/offers/${id}/messages`, { body: { body } })),
    links: (kind?: LinkKind, p: PageParams = {}) => c.get<ListEnvelope<UserLink>>('me/links', { query: { kind, ...p } }),
    addLink: (body: { url: string; kind?: LinkKind; title?: string; aiRead?: boolean }) =>
      unwrap(c.post<DataEnvelope<UserLink>>('me/links', { body })),
    deleteLink: (id: string) => c.delete<void>(`me/links/${id}`),
    restoreLink: (id: string) => unwrap(c.post<DataEnvelope<UserLink>>(`me/links/${encodeURIComponent(id)}/restore`)),
    notifications: (p: PageParams = {}) => c.get<ListEnvelope<AppNotification>>('me/notifications', { query: p }),
    webNotifications: (p: PageParams = {}) => c.get<ListEnvelope<WebNotification>>('me/notifications', { query: p }),
    notice: () => unwrap(c.get<DataEnvelope<CurrentNotice | null>>('me/notice')),
    readNotifications: (ids: string[] | 'all') =>
      c.post<void>('me/notifications/read', { body: ids === 'all' ? { all: true } : { ids } }),
    registerDevice: (token: string, platform: 'ios' | 'android') =>
      c.post<void>('me/devices', { body: { token, platform } }),
    unregisterDevice: (token: string) => c.delete<void>(`me/devices/${encodeURIComponent(token)}`),
    memories: () => unwrap(c.get<DataEnvelope<UserMemory[]>>('me/memories')),
    updateMemory: (id: string, text: string) =>
      unwrap(c.patch<DataEnvelope<UserMemory>>(`me/memories/${encodeURIComponent(id)}`, { body: { text } })),
    removeMemory: (id: string) => c.delete<void>(`me/memories/${encodeURIComponent(id)}`),
    clearMemories: () => c.delete<void>('me/memories'),
    settings: () => unwrap(c.get<DataEnvelope<Settings>>('me/settings')),
    updateSettings: (patch: Partial<Settings> & { defaultTone?: Tone }) =>
      unwrap(c.patch<DataEnvelope<Settings>>('me/settings', { body: patch })),
    consents: (accessToken?: string) => unwrap(c.get<DataEnvelope<Consent>>('me/consents', { headers: bearer(accessToken) })),
    updateConsents: (referenceData: boolean) =>
      unwrap(c.put<DataEnvelope<Consent>>('me/consents', { body: { referenceData } })),
    patchConsents: (patch: ConsentPatch) => unwrap(c.put<DataEnvelope<Consent>>('me/consents', { body: patch })),
    updateMarketing: (marketing: boolean) =>
      unwrap(c.put<DataEnvelope<Consent>>('me/consents/terms', { body: { marketing } })),
    updateTerms: (body: SignupTermsInput, accessToken?: string) =>
      unwrap(c.put<DataEnvelope<Consent>>('me/consents/terms', { body, headers: bearer(accessToken) })),
  },

  posts: {
    list: (category?: PostCategory | null, p: PostsListParams = {}) =>
      c.get<ListEnvelope<Post>>('posts', { query: { category: category ?? undefined, ...p } }),
    get: (id: string) => unwrap(c.get<DataEnvelope<Post>>(`posts/${id}`)),
    create: (body: { category: PostCategory; title: string; body: string; imageKeys: string[] }) =>
      unwrap(c.post<DataEnvelope<Post>>('posts', { body })),
    comments: (id: string, p: PageParams = {}) => c.get<ListEnvelope<Comment>>(`posts/${id}/comments`, { query: p }),
    comment: (id: string, body: string, parentId?: string) =>
      unwrap(c.post<DataEnvelope<Comment>>(`posts/${id}/comments`, { body: { body, parentId } })),
    delete: (id: string) => c.delete<void>(`posts/${id}`),
    deleteComment: (id: string, commentId: string) => c.delete<void>(`posts/${id}/comments/${commentId}`),
    save: (id: string) => c.post<void>(`posts/${id}/save`),
    unsave: (id: string) => c.delete<void>(`posts/${id}/save`),
  },

  uploads: {
    image: (form: FormData) => unwrap(c.post<DataEnvelope<{ key: string; url: string }>>('uploads/images', { form })),
  },

  billing: {
    status: () => unwrap(c.get<DataEnvelope<BillingStatus>>('billing')),
    companyStatus: () => unwrap(c.get<DataEnvelope<CompanyBillingStatus>>('billing')),
    checkout: (planId: EmployerPlan) => unwrap(c.post<DataEnvelope<{ url: string }>>('billing/checkout', { body: { planId } })),
    topup: (packs: number) => unwrap(c.post<DataEnvelope<{ url: string }>>('billing/topup', { body: { packs } })),
    portal: () => unwrap(c.post<DataEnvelope<{ url: string }>>('billing/portal')),
    tossBillingAuth: (planId: EmployerPlan) =>
      unwrap(c.post<DataEnvelope<TossBillingAuth>>('billing/toss/billing-auth', { body: { planId } })),
    tossBillingConfirm: (body: TossBillingConfirmInput) =>
      unwrap(c.post<DataEnvelope<TossBillingConfirmResult>>('billing/toss/billing-confirm', { body })),
    tossTopup: (packs: number) => unwrap(c.post<DataEnvelope<TossTopupOrder>>('billing/toss/topup', { body: { packs } })),
    tossTopupConfirm: (body: TossTopupConfirmInput) =>
      unwrap(c.post<DataEnvelope<TossTopupConfirmResult>>('billing/toss/topup-confirm', { body })),
    tossCancel: () => c.post<void>('billing/toss/cancel'),
    ledger: (page?: PageParams) => c.get<ListEnvelope<LedgerEntry>>('billing/ledger', { query: page }),
    verifyIap: (body: VerifyIapInput) => unwrap(c.post<DataEnvelope<VerifyIapResult>>('billing/iap/verify', { body })),
  },

  sources: {
    list: (q: PageParams & { kind?: 'UPLOAD' | 'AI' } = {}) => c.get<ListEnvelope<SourceItem>>('sources', { query: q }),
    upload: (form: FormData) => unwrap(c.post<DataEnvelope<UploadedSource>>('sources', { form })),
    get: (id: string) => unwrap(c.get<DataEnvelope<Source>>(`sources/${id}`)),
    rename: (id: string, fileName: string) =>
      unwrap(c.patch<DataEnvelope<SourceItem>>(`sources/${id}`, { body: { fileName } })),
    profileDraft: (id: string) => unwrap(c.get<DataEnvelope<ProfileDraft>>(`sources/${id}/profile-draft`)),
    remove: (id: string) => c.delete<void>(`sources/${id}`),
    content: (id: string) => c.raw('GET', `sources/${encodeURIComponent(id)}/content`),
  },
  applications: {
    list: (p: PageParams & { stage?: string; query?: string; applied?: boolean } = {}) =>
      c.get<ListEnvelope<Application>>('applications', { query: p }),
  },
  conversations: {
    list: (p: PageParams & { audience?: 'EMPLOYER' | 'PERSONAL' } = {}) =>
      c.get<ListEnvelope<ConversationListItem>>('conversations', { query: p }),
    create: (title: string) => unwrap(c.post<DataEnvelope<Conversation>>('conversations', { body: { title } })),
    createEmployer: (body: { title: string; postingId?: string; applicationId?: string }) =>
      unwrap(c.post<DataEnvelope<Conversation>>('conversations', { body: { ...body, audience: 'EMPLOYER' } })),
    attach: (id: string, form: FormData) =>
      unwrap(c.post<DataEnvelope<ConversationAttachment>>(`conversations/${id}/attachments`, { form })),
    rename: (id: string, expectedRevision: number, title: string) =>
      unwrap(c.patch<DataEnvelope<Conversation>>(`conversations/${id}`, { body: { expectedRevision, title } })),
    archive: (id: string, expectedRevision: number) =>
      unwrap(c.post<DataEnvelope<Conversation>>(`conversations/${id}/archive`, { body: { expectedRevision } })),
    delete: (id: string) => c.delete<void>(`conversations/${id}`),
    messages: (id: string, p: PageParams = {}) =>
      c.get<ListEnvelope<Message>>(`conversations/${id}/messages`, { query: p }),
    turns: (id: string, p: PageParams = {}) =>
      c.get<ListEnvelope<ConversationTurn>>(`conversations/${id}/turns`, { query: p, frames: true }),
    send: async (
      id: string,
      body: {
        text: string
        accessMode: AccessMode
        intent?: ChatIntent
        applicationId?: string
      },
    ) => {
      await c.raw('POST', `conversations/${id}/messages`, { body })
    },
    stream: async function* (
      id: string,
      body: {
        text: string
        accessMode: AccessMode
        ai?: AiOptions
        intent?: ChatIntent
        applicationId?: string
        context?: { documentId?: string; evidenceIds?: string[] }
      },
      signal?: AbortSignal,
    ): AsyncGenerator<StreamEvent> {
      const res = await c.raw('POST', `conversations/${id}/messages/stream`, {
        body,
        signal,
        headers: { Accept: 'text/event-stream' },
        frames: true,
      })
      if (!res.body) throw new ApiError('empty stream', 'NETWORK_ERROR', 0)
      yield* readEvents<StreamEvent>(res.body, signal)
    },
    resolveApproval: (id: string, approvalId: string, optionId: string, optionIds?: string[]) =>
      unwrap(
        c.post<DataEnvelope<ApprovalResolution>>(`conversations/${id}/approvals/${approvalId}`, {
          body: optionIds?.length ? { optionId, optionIds } : { optionId },
        }),
      ),
    follow: async function* (id: string, after?: number, signal?: AbortSignal): AsyncGenerator<StreamEvent> {
      let seq = after
      for (;;) {
        const res = await c.raw('GET', `conversations/${id}/messages/stream/active`, {
          query: { after: seq },
          signal,
          headers: { Accept: 'text/event-stream' },
          frames: true,
        })
        if (res.status === 204 || !res.body) return
        for await (const frame of readEvents<StreamEvent>(res.body, signal)) {
          const event: StreamEvent = frame
          if (event.seq !== undefined) seq = event.seq
          yield event
          if (TERMINAL_STREAM_EVENTS.includes(event.type)) return
        }
      }
    },
    cancel: (id: string) =>
      unwrap(c.post<DataEnvelope<{ jobId: string; status: 'CANCELLED' }>>(`conversations/${id}/stream/cancel`)),
    active: async function* (id: string, after?: number, signal?: AbortSignal): AsyncGenerator<StreamEvent> {
      const res = await c.raw('GET', `conversations/${id}/messages/stream/active`, {
        query: { after },
        signal,
        headers: { Accept: 'text/event-stream' },
        frames: true,
      })
      if (res.status === 204 || !res.body) return
      yield* readEvents<StreamEvent>(res.body, signal)
    },
  },

  companies: {
    verify: (body: BusinessInput) =>
      unwrap(c.post<DataEnvelope<Company>>('companies/verify', { body })),
    me: () => unwrap(c.get<DataEnvelope<Company>>('companies/me')),
    update: (body: UpdateCompanyInput) => unwrap(c.patch<DataEnvelope<Company>>('companies/me', { body })),
    members: () => unwrap(c.get<DataEnvelope<CompanyMember[]>>('companies/me/members')),
    invites: () => unwrap(c.get<DataEnvelope<CompanyInvite[]>>('companies/me/invites')),
    invite: (email: string) => c.post<void>('companies/me/invites', { body: { email } }),
    invitePreview: (token: string) => unwrap(c.get<DataEnvelope<InvitePreview>>(`companies/invites/${encodeURIComponent(token)}`)),
    resendInvite: (id: string) => unwrap(c.post<DataEnvelope<CompanyInvite>>(`companies/me/invites/${id}/resend`)),
    cancelInvite: (id: string) => c.delete<void>(`companies/me/invites/${id}`),
    acceptInvite: (token: string) => c.post<void>(`companies/invites/${encodeURIComponent(token)}/accept`),
    removeMember: (userId: string) => c.delete<void>(`companies/me/members/${userId}`),
    transferAdmin: (userId: string) =>
      c.patch<void>(`companies/me/members/${userId}`, { body: { role: 'ADMIN' } }),
  },

  calendar: {
    // shortcut: one page of 100 (same as the app); page once a month view can hold more events.
    events: (from: string, to: string, limit = 100) => c.get<ListEnvelope<CalendarEvent>>('calendar/events', { query: { from, to, limit } }),
    create: (body: CreateCalendarEventInput) => unwrap(c.post<DataEnvelope<CalendarEvent>>('calendar/events', { body })),
  },

  integrations: {
    google: () => unwrap(c.get<DataEnvelope<GoogleIntegration>>('integrations/google')),
  },
})

export type Api = ReturnType<typeof createApi>
