// src/lib/firebase.ts
// ──────────────────────────────────────────────────────
// 1. Firebase Console → 프로젝트 설정 → 앱 추가 → Web
// 2. 아래 firebaseConfig 값을 교체하세요
// 3. Firebase Console → Authentication → 로그인 방법 → 이메일/비밀번호 활성화
// 4. Firebase Console → Firestore → 데이터베이스 생성
// ──────────────────────────────────────────────────────

import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore'

const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
}

export const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)

// ── 컬렉션 참조 ──────────────────────────────────────
export const sitesCol      = () => collection(db, 'sites')
export const buildingsCol  = () => collection(db, 'buildings')
export const progressCol   = () => collection(db, 'progress')
export const shareLinksCol = () => collection(db, 'shareLinks')
export const usersCol      = () => collection(db, 'users')

// ── 유틸 re-export ────────────────────────────────────
export {
  collection, doc, setDoc, getDoc, getDocs, updateDoc, deleteDoc,
  query, where, serverTimestamp, Timestamp,
}
