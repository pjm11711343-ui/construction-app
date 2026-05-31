# 현장 공정 관리 시스템 — 설치 및 배포 가이드

## 기술 스택
- React 18 + TypeScript + Vite
- Tailwind CSS
- Firebase (Auth + Firestore)
- Vercel 배포

---

## 1. Firebase 프로젝트 설정

### 1-1. Firebase 프로젝트 생성
1. https://console.firebase.google.com 접속
2. "프로젝트 추가" → 프로젝트명 입력
3. Google Analytics 선택 (선택사항)

### 1-2. Authentication 활성화
1. Firebase Console → Authentication → 시작하기
2. 로그인 방법 탭 → **이메일/비밀번호** → 사용 설정 ON

### 1-3. Firestore 데이터베이스 생성
1. Firebase Console → Firestore Database → 데이터베이스 만들기
2. **테스트 모드**로 시작 (나중에 규칙 적용)
3. 위치: `asia-northeast3` (서울)

### 1-4. 웹 앱 등록 및 설정값 복사
1. Firebase Console → 프로젝트 설정 → 내 앱 → **웹 앱 추가**
2. 앱 닉네임 입력 후 등록
3. SDK 설정값 복사

---

## 2. 로컬 개발 환경 설정

```bash
# 의존성 설치
npm install

# 환경 변수 파일 생성
cp .env.local.example .env.local
# .env.local 을 열어 Firebase 설정값 붙여넣기

# 개발 서버 실행
npm run dev
```

---

## 3. Firestore 보안 규칙 적용

1. Firebase Console → Firestore → **규칙** 탭
2. `firestore.rules` 파일의 내용을 전체 복사 후 붙여넣기
3. **게시** 클릭

---

## 4. 최초 관리자 계정 설정

앱을 실행한 후:
1. `/login` 에서 첫 번째 계정 가입
2. Firebase Console → Firestore → `users` 컬렉션 → 해당 문서
3. `role` 필드를 `viewer` → **`admin`** 으로 수동 변경
4. `siteIds` 필드: `[]` (admin은 전체 접근)

이후 관리자 계정으로 로그인하면 다른 사용자의 역할을 앱 내에서 변경할 수 있습니다.

---

## 5. Vercel 배포

### 방법 1: Vercel CLI
```bash
npm install -g vercel
vercel login
vercel --prod
# 환경 변수를 Vercel 대시보드에서 설정
```

### 방법 2: GitHub 연동 (권장)
1. 이 프로젝트를 GitHub에 push
2. https://vercel.com → "New Project" → GitHub 저장소 선택
3. Framework: **Vite** 자동 감지
4. **Environment Variables** 탭에서 `.env.local` 의 모든 값 입력
5. Deploy 클릭

---

## 6. 공유 링크 사용 방법

1. 관리자 또는 현장소장으로 로그인
2. 현장 선택 후 우측 상단 **"공유 링크"** 버튼 클릭
3. 역할(열람자/현장소장) 선택 → 만료일 설정 → **링크 생성**
4. 생성된 링크 **복사** → 카카오톡/이메일 등으로 전송
5. 링크 수신자는 **로그인 없이** `https://your-domain.com/share/토큰` 으로 접속

### 역할별 권한
| 역할 | 현황 조회 | 실적 입력 | 링크 생성 | 현장 관리 |
|------|----------|----------|----------|----------|
| 관리자 | ✅ 전체 | ✅ | ✅ | ✅ |
| 현장소장 | ✅ 담당 현장 | ✅ | ✅ | ❌ |
| 열람자 | ✅ 조회만 | ❌ | ❌ | ❌ |

---

## 7. 폴더 구조

```
src/
├── components/
│   └── ShareLinkManager.tsx  # 공유 링크 생성/관리 UI
├── lib/
│   ├── firebase.ts           # Firebase 초기화
│   ├── AuthContext.tsx        # 로그인 상태 관리
│   ├── shareLinks.ts          # 링크 생성/조회/삭제
│   └── constants.ts           # 공정명, 구역 등 상수
├── pages/
│   ├── LoginPage.tsx          # 로그인/회원가입
│   ├── Dashboard.tsx          # 메인 대시보드 (로그인 필요)
│   └── SharedViewPage.tsx     # 공유 링크 접근 뷰 (로그인 불필요)
└── types/
    └── index.ts               # TypeScript 타입 정의
```
