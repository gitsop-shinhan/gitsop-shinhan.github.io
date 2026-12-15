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

## GitHub Pages 정적 빌드

Node.js 22에서 의존성을 설치한 뒤 아래 명령을 실행합니다.

```sh
npm run build:pages
npm run preview:pages
```

[정적 미리보기](http://127.0.0.1:3051/)는 [GitHub Pages 배포 사이트](https://gitsop-shinhan.github.io/)와 동일하게 루트 경로에서 `out/`을 제공합니다. 기존 `/gitsop/`과 `/gitsop/login/` 방문자는 루트로 이동합니다. 하위 경로에 배포할 때는 두 명령 모두에 `PAGES_BASE_PATH=/저장소명`을 지정합니다. 일반 Next.js 서버를 다시 실행할 때는 `npm run build` 후 `npm start`를 실행합니다.

- `src/demo/static-params.ts`에서 데모 데이터에 맞춰 저장소, 커밋, 파일, 티켓 등 상세 주소를 생성합니다. 새 데이터나 경로를 추가하면 다시 빌드합니다.
- 빌드 마지막 단계에서 `scripts/verify-pages.mjs`가 주요 경로와 정적 자산을 검증합니다. 파일명으로 끝나는 주소의 화면 전환에 필요한 데이터와 `.nojekyll`도 생성합니다.
- 최초 설정 시 **Settings → Pages → Build and deployment → Source**에서 **GitHub Actions**를 선택합니다.
- `main`에 푸시하면 자동으로 빌드하고 검증을 통과한 `out/`을 배포합니다.
- 수동으로 다시 배포하려면 **Actions → Deploy GitSOP to GitHub Pages → Run workflow**에서 `main`을 선택하고 실행합니다.

배포된 정적 파일은 로그인 없이도 내려받을 수 있습니다. 심사 로그인은 데모 화면 전환용이며 실제 인증이나 접근 제어를 제공하지 않습니다.
