// ── 역할 ──────────────────────────────────────────────
export type Role = 'admin' | 'manager' | 'viewer'

export const ROLE_LABEL: Record<Role, string> = {
  admin:   '관리자',
  manager: '현장소장',
  viewer:  '열람자',
}

export const ROLE_COLOR: Record<Role, string> = {
  admin:   'bg-purple-100 text-purple-800',
  manager: 'bg-blue-100 text-blue-800',
  viewer:  'bg-gray-100 text-gray-600',
}

// ── 공유 링크 ──────────────────────────────────────────
export interface ShareLink {
  id: string          // Firestore doc id (= URL token)
  siteId: string
  siteName: string
  role: Role
  createdBy: string   // uid
  createdAt: number   // ms
  expiresAt: number | null  // null = 만료 없음
  label: string       // 메모 (예: "1공구 A블록 - 현장소장용")
  active: boolean
}

// ── 현장 ──────────────────────────────────────────────
export interface Site {
  id: string
  name: string
  loc: string
  plan: number        // 계획 공정률 %
  createdAt: number
}

// ── 동 ────────────────────────────────────────────────
export interface Building {
  id: string
  siteId: string
  name: string        // 예: 101동
  floors: number      // 지상 층수
  basementFloors: number
}

// ── 공정 진행률 ────────────────────────────────────────
export interface WorkProgress {
  id: string
  siteId: string
  buildingId: string
  zoneKey: string     // F1-5, B1, AUX_LOBBY …
  workIndex: number   // 0~21
  pct: number
  updatedAt: number
  updatedBy: string
}

// ── 사용자 프로필 ──────────────────────────────────────
export interface UserProfile {
  uid: string
  email: string
  displayName: string
  role: Role
  siteIds: string[]   // 접근 가능 현장 (admin은 무시)
}
