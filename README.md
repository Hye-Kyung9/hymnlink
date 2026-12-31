# HymnLink

말씀과 찬양을 잇다. 성경 말씀과 찬양을 서로 연결해 탐색하고 예배 콘티를 구성하는 웹 서비스입니다.

## 시작하기

Node.js 22.22 이상이 필요합니다.

```bash
npm install
npm run dev
```

| 명령                     | 설명                                |
| ------------------------ | ----------------------------------- |
| `npm run dev`            | 개발 서버                           |
| `npm run build`          | 타입 검사 후 프로덕션 빌드          |
| `npm run typecheck`      | 타입 검사                           |
| `npm run lint`           | ESLint                              |
| `npm test`               | 단위 테스트 (Vitest)                |
| `npm run format`         | Prettier 적용                       |
| `npm run bible:validate` | 성경 데이터 검사                    |
| `npm run bible:import`   | 성경 원본을 받아 책별 JSON으로 변환 |

## 구조

```
src/
├── app/         앱 진입점, 라우터, Provider
├── components/  공용 UI (ui/는 shadcn/ui 원본)
├── features/    기능별 페이지, 훅, 전용 컴포넌트
├── services/    검색·추천 로직
├── data/        성경 본문 로딩과 색인, YouTube 조회, mock 데이터, repository
├── stores/      Zustand 스토어 (LocalStorage)
└── types/       도메인 타입
```

데이터 흐름은 `features → services → data/repositories → data/*` 한 방향입니다.

## 성경 본문

「성경전서 개역한글판」(대한성서공회) 66권 1,189장을 책별 JSON으로 담고 있습니다. 출처, 이용 조건, 대조 결과와 한계는 [docs/bible-data.md](docs/bible-data.md)에 있습니다.

## YouTube 찬양

API 키가 없어도 개발 서버에서는 예시 데이터로 동작합니다. 키 발급, 하루 한도, 워십팀 채널 관리 방법은 [docs/youtube.md](docs/youtube.md)에 있습니다.

한 찬양을 부른 여러 아티스트의 영상은 `npm run youtube:collect`로 공식 채널에서 모읍니다. 영상 ID와 분류만 저장하고, 제목과 썸네일은 화면을 열 때 조회합니다.

## 묵상 노트

묵상은 브라우저의 LocalStorage(`hymnlink:devotions`)에 자동으로 저장됩니다. 화면은 `services/devotion`만 부르고, 저장 방식은 `data/repositories/devotionRepository.ts`에 모여 있어 서버로 옮길 때 이 파일을 바꾸면 됩니다. 항목과 안내 글은 `constants/devotionSections.ts`에서 관리합니다.

묵상 글은 모두 비공개로 저장하며, AI가 대신 써 주거나 분석하지 않습니다.

## 데이터 원칙

- 성경 본문은 원본을 그대로 쓰고, 고치거나 다른 번역본과 섞지 않습니다.
- 확인되지 않은 찬양 정보는 추측하지 않고 `null`로 둡니다.
- 같은 곡의 커버는 찬양으로 다시 등록하지 않고 아티스트별 버전으로 묶습니다.
- 저작권이 있는 가사는 저장하지 않습니다.
- 찬양과 말씀의 연결에는 이유와 출처(`editor` / `ai`)를 기록합니다. 사람이 검토한 연결만 `editor`로 표시합니다.

## TypeScript 버전

`typescript-eslint`가 TypeScript 6.1 미만까지만 지원해 6.0.x로 고정했습니다. 지원 범위가 넓어지면 7.x로 올립니다.
