# KAIST 기계공학과 학생회 웹사이트

라이브: https://mesc-website.vercel.app · 상태 확인: [`/api/health`](https://mesc-website.vercel.app/api/health)

Next.js 16 (App Router) · Prisma 7 + Turso(libSQL) · NextAuth v5 · Tailwind + shadcn/ui · Vercel

## 처음 왔다면 이 순서로 읽기

| 누구 | 문서 |
|---|---|
| 회장단 (계정을 넘겨받는 사람) | [ACCOUNT_HANDOVER.md](ACCOUNT_HANDOVER.md) — 구글 계정 하나에 호스팅·DB·백업이 전부 묶여 있다 |
| 관리자 페이지만 쓰는 운영진 | [docs/manual/관리자-운영매뉴얼.md](docs/manual/관리자-운영매뉴얼.md) (PDF: `docs/manual/pdf/`) |
| 학생 안내용 | [docs/manual/학생용-사용법.md](docs/manual/학생용-사용법.md) |
| 코드를 고칠 개발자 | [docs/HANDOVER.md](docs/HANDOVER.md) → [AGENTS.md](AGENTS.md) (변경 이력) → [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) |

## 로컬 실행

```bash
npm install                 # prisma generate 자동 실행
cp .env.example .env.local  # 값 채우기 (docs/HANDOVER.md §2)
npm run dev                 # http://localhost:3000
```

## 검사 (CI가 PR마다 같은 것을 돌린다)

```bash
npm test            # scripts/*.test.mjs
npm run typecheck
npm run lint
```

## 배포

`main`에 병합하면 프로덕션이 배포된다. **프리뷰 배포는 꺼져 있다** (`vercel.json` ignoreCommand). 병합 후 `npm run verify:deploy`로 라이브 커밋을 확인한다. 자세한 흐름과 사고 사례는 [docs/HANDOVER.md §3](docs/HANDOVER.md), DB를 처음부터 다시 만들 때는 [docs/DEPLOYMENT-first-setup.md](docs/DEPLOYMENT-first-setup.md).

## 환경 변수

`.env.example`이 기준이다(`npm test`가 코드와 어긋나면 실패). Vercel에는 **Settings → Environment Variables**에 같은 키를 넣는다. `CRON_SECRET`은 백업 암호화 키이기도 하니 바꾸지 말 것 ([ACCOUNT_HANDOVER.md](ACCOUNT_HANDOVER.md)).

## 보안

[docs/security/](docs/security/) — 2026-06 감사 보고서와 남은 후속 작업.

## Google Drive 행사 사진 동기화

행사마다 사진을 일일이 업로드하는 대신 Google Drive 폴더 하나만 등록하면 자동으로 행사와 사진이 등록됩니다.

### 사전 준비 (1회)

1. [Google Cloud Console](https://console.cloud.google.com/) 에서 프로젝트 생성 (또는 기존 사용)
2. **APIs & Services → Library** → "Google Drive API" 검색 → **Enable**
3. **APIs & Services → Credentials → Create Credentials → API key** 발급
4. 발급된 키를 `.env.local` 의 `GOOGLE_DRIVE_API_KEY=...` 에 입력
5. Vercel 대시보드에도 같은 키 추가 (Production + Preview 환경 모두)

### 폴더 만들기 / 동기화 절차

1. Google Drive 에 **`YYYY-MM-DD-행사명`** 형식으로 폴더 생성  
   예: `2026-05-10-신입생 환영회`
2. 사진들을 폴더에 업로드 (파일명은 자유)
3. 폴더 **우클릭 → 공유 → "링크가 있는 모든 사용자가 보기"** 설정
4. 폴더 우클릭 → "링크 복사" → 사이트 `/admin/events` 페이지의 "Google Drive 폴더로 일괄 등록" 카드에 붙여넣기 → **동기화** 클릭
5. 추후 사진을 추가했으면 행사 카드 → "사진" → **🔄 Drive 재동기화** 버튼으로 새 사진만 가져옴

### 동작 방식

- 폴더명에서 날짜와 행사명을 자동으로 파싱하여 `Event` 레코드 생성
- 폴더 안의 이미지(JPG/PNG/WebP/GIF 등) 만 자동 등록 (다른 파일은 무시)
- 같은 폴더를 다시 동기화하면 **새로 추가된 사진만** 등록 (멱등성)
- 기존에 직접 업로드한 Vercel Blob 사진과 **병행**해서 표시 가능
