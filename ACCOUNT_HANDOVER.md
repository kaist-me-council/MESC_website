# ⚠️ 계정 인수인계 — 이걸 잃으면 사이트 전체를 잃는다

`kaist.mesc@gmail.com` 구글 계정 하나에 다음이 전부 묶여 있다.

- **Vercel** — 호스팅·배포
- **Turso** — 프로덕션 DB
- **Google Cloud** — OAuth 클라이언트 (Drive 행사사진 동기화)
- **Vercel Blob** — 사진/파일·백업 저장소
- **Google Sheets / Calendar** — 과비 확인, 예산, 학과 일정

이 계정 접근이 끊기면 GitHub에 코드가 남아 있어도 배포·DB·이미지·연동이 전부 멈춘다. 회장단이 바뀔 때마다 반드시 아래를 확인할 것.

## 인수인계 체크리스트

- [ ] 비밀번호 변경
- [ ] 복구 이메일 갱신
- [ ] 복구 전화번호 갱신
- [ ] 2단계 인증 백업 코드 재발급
- [ ] 2단계 인증 기기(휴대폰 등) 이전
- [ ] Vercel 프로젝트에 신임 담당자 초대 후 전임자 권한 정리
- [ ] Turso org 멤버 확인·정리

## Google OAuth 동의화면 승격 (권장)

Drive 동기화용 OAuth 클라이언트가 "테스트" 상태로 남아 있으면 refresh token이 **7일마다 만료**되어 주기적으로 재인증해야 한다. "게시됨"으로 승격하면 이 문제가 사라진다.

경로: Google Cloud Console → APIs & Services → OAuth consent screen → Publishing status → **Publish App**

## 주간 자동 백업

`/api/cron/backup`이 매주 월요일 05:00(KST, `vercel.json` cron)에 자동 실행된다. 두 가지 일을 한다.

1. **개인정보 보유기간 정리**: 건의 연락처 30일, IP 해시 90일, 신고·감사 로그 180일, 캠페인 신청자 정보는 마감 180일 뒤 익명화.
2. **DB 전체 백업**: Turso 전 테이블을 JSON으로 덤프한 뒤 **AES-256-GCM으로 암호화**해 Vercel Blob `backups/backup-YYYY-MM-DD-<랜덤>.json.enc`에 저장한다.

**백업이 멈췄는지 보는 법**: `/admin` 대시보드 "오늘 처리할 일" 아래에 마지막 백업 날짜가 나온다. 10일 넘게 지나면 빨간색으로 바뀐다.

**⚠️ `CRON_SECRET` = 백업 암호화 키**
- Vercel 환경변수 `CRON_SECRET`이 없으면 크론이 매번 401로 실패한다.
- 복호화 키는 `sha256(CRON_SECRET)`이다. **값을 바꾸면 그 전 백업은 영원히 못 연다.** 인수인계 때 다른 비밀값처럼 "교체"하지 말 것. 꼭 바꿔야 하면 옛 값을 따로 안전하게 보관한다.

**복원**: `BLOB_READ_WRITE_TOKEN`으로 `@vercel/blob`의 `list({ prefix: "backups/" })`를 불러 URL을 찾고 파일을 내려받는다. 그다음 `node scripts/decrypt-backup.mjs <파일> <CRON_SECRET>`로 풀고, 필요한 테이블만 골라 Turso에 수동으로 다시 넣는다. 자동 복원 스크립트는 없다. 이 백업은 전멸 방지용 최후 스냅샷이다.
