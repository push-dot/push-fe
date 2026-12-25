import type { PageParams } from './common'
import type { JobCategory, Posting } from './postings'

/** GET /me/posts, /me/saved-posts and /me/commented-posts. views and comments answer the first page only. */
export type MyPostsSort = 'latest' | 'views' | 'comments'

export type MyPostsParams = PageParams & { sort?: MyPostsSort }

/** GET /posts. push-be accepts sort=latest|popular and period=week (omitted means no window). */
export type PostsListParams = PageParams & {
  sort?: 'latest' | 'popular'
  period?: 'week'
}

export type CareerStatus = 'satisfied' | 'seeking' | 'feedback'

/** Hub tenure filter. push-be still accepts a legacy `0-2` from older clients. */
export type Tenure = '0' | '1-2' | '3-5' | '6-9' | '10+'

export type PostCategory = 'work' | 'dev' | 'daily' | 'career' | 'talk' | 'coffeechat' | 'marketing'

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
