import type { ReferencedByEvidenceDetails } from './documents'
import type { CompanyRole, InviteExpiredDetails } from './company'

export type AccountType = 'PERSONAL' | 'EMPLOYER'

export type PhoneCodeSent = { cooldownSeconds: number; expiresAt: string }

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
