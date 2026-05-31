// src/lib/shareLinks.ts
import {
  db, shareLinksCol, doc, setDoc, getDoc, getDocs,
  updateDoc, deleteDoc, query, where,
} from './firebase'
import { ShareLink, Role } from '../types'

// 랜덤 토큰 생성 (URL-safe 16자)
function genToken(): string {
  const arr = new Uint8Array(12)
  crypto.getRandomValues(arr)
  return btoa(String.fromCharCode(...arr))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

// 링크 생성
export async function createShareLink(params: {
  siteId: string
  siteName: string
  role: Role
  createdBy: string
  label: string
  expiresInDays: number | null
}): Promise<ShareLink> {
  const id = genToken()
  const now = Date.now()
  const link: ShareLink = {
    id,
    siteId:    params.siteId,
    siteName:  params.siteName,
    role:      params.role,
    createdBy: params.createdBy,
    createdAt: now,
    expiresAt: params.expiresInDays
      ? now + params.expiresInDays * 86400_000
      : null,
    label:  params.label,
    active: true,
  }
  await setDoc(doc(db, 'shareLinks', id), link)
  return link
}

// 링크 조회 (공유 URL 접근 시)
export async function getShareLink(token: string): Promise<ShareLink | null> {
  const snap = await getDoc(doc(db, 'shareLinks', token))
  if (!snap.exists()) return null
  const link = snap.data() as ShareLink
  if (!link.active) return null
  if (link.expiresAt && link.expiresAt < Date.now()) return null
  return link
}

// 현장별 링크 목록
export async function getSiteShareLinks(siteId: string): Promise<ShareLink[]> {
  const q = query(shareLinksCol(), where('siteId', '==', siteId))
  const snaps = await getDocs(q)
  return snaps.docs.map(d => d.data() as ShareLink)
}

// 링크 비활성화 (삭제 대신 soft delete)
export async function deactivateShareLink(id: string): Promise<void> {
  await updateDoc(doc(db, 'shareLinks', id), { active: false })
}

// 링크 완전 삭제
export async function deleteShareLink(id: string): Promise<void> {
  await deleteDoc(doc(db, 'shareLinks', id))
}

// 공유 URL 생성
export function buildShareUrl(token: string): string {
  return `${window.location.origin}/share/${token}`
}
