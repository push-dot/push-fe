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
