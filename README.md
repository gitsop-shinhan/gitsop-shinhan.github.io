# GitSOP 어워드 데모

`awards` 브랜치는 Next.js만 실행하면 됩니다. 외부 백엔드, 인증 정보, API 환경 변수는 필요하지 않습니다.

```sh
npm install --legacy-peer-deps
npm run dev
```

[로그인 화면](http://localhost:3050/)에서 심사 계정으로 로그인합니다. 기본 언어는 영어이며 프로필에서 한국어로 전환할 수 있습니다. 오른쪽 `테스트` 버튼은 입력값과 관계없이 데모를 여는 임시 기능입니다.

로그인 및 심사 안내 확인 상태만 현재 탭의 세션에 저장합니다. 아이디와 비밀번호를 저장하거나 외부로 전송하지 않습니다. 로그인 검사는 브라우저에서 수행하므로 공개 가능한 데모 데이터만 사용하세요. 비밀번호 검사는 localhost 또는 HTTPS 환경에서 동작합니다.

- [저장소](http://localhost:3050/og/Gitlab/groups/platform/web/mobile-web)
- [머지 요청](http://localhost:3050/og/Gitlab/merge-requests)
- [칸반 보드](http://localhost:3050/og/Gitlab/projects/kanban)

## 데모 데이터

SDK는 내부 요청 형식과 타입만 제공합니다. `src/demo/client.ts`가 요청을 로컬 함수에 전달합니다. `src/demo/fixtures.ts`에서 경로에 맞는 데이터를 선택합니다. 데이터는 `src/demo` 아래의 팀, 저장소, 리뷰, 프로젝트, 빌드, 공지 파일에서 수정합니다.

등록, 수정, 삭제 및 작업 실행은 실제로 저장하거나 실행하지 않습니다. 데모는 Gitlab 경로만 사용합니다. 실제 서비스 인증이 필요한 환경에 이 브랜치를 배포하지 마세요.

```sh
# Node.js 22.13 이상
node --experimental-strip-types --test src/demo/*.test.ts src/components/auth/login-screen/*.test.*
npm run build
```

## Storybook

Install dependencies (includes Storybook dev dependencies):

```bash
yarn install
```

Storybook 10 requires Node.js 20.19+ or 22.12+.

Run Storybook:

```bash
yarn storybook
```

If you need a different port, set `STORYBOOK_PORT`:

```bash
STORYBOOK_PORT=6008 yarn storybook
```

Build Storybook (static output):

```bash
yarn build-storybook
```
