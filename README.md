# FUNKITA — TOO BOLD TO BLEND IN.

FUNKITA 브랜드 캠페인 프로젝트 아카이브 웹사이트 (1차 프로토타입)
경험디자인 · 22561035 박민서 · 조선영 교수님

## 실행

- `index.html`을 브라우저로 바로 열면 됩니다. 인터넷 연결이 필요합니다(GSAP, Lenis, Gmarket Sans는 CDN에서 불러옵니다).
- 라이브러리를 불러오지 못하거나 OS의 '동작 줄이기' 설정이 켜져 있으면, 모션 없이 모든 콘텐츠가 정적으로 보이도록 처리되어 있습니다.

## GitHub Pages 배포

1. 이 폴더 전체를 GitHub 저장소 루트에 올립니다.
2. Settings → Pages → Source: `Deploy from a branch` → `main` / `(root)` 선택 후 저장합니다.
3. 잠시 후 `https://<아이디>.github.io/<저장소명>/` 주소로 접속할 수 있습니다.

## 폴더 구조

```
index.html          콘텐츠(텍스트·이미지 경로) — 섹션마다 주석으로 구분
css/style.css       디자인 토큰(:root), 섹션별 스타일, 반응형(1199px / 767px)
js/main.js          인터랙션 — 섹션별 블록(01 MAIN ~ 11 ENDING)으로 분리
assets/images/      PDF에서 추출한 이미지
assets/videos/      스토리·로고 모션 영상 (현재는 임시 영상)
assets/fonts/       Archivo Black (OFL)
```

## 영상 교체

`story-01~03.mp4`는 PDF 스틸 이미지로 만든 **임시 영상**입니다. 같은 파일명으로 덮어쓰면 그대로 교체됩니다. `logo-motion.mp4`는 실제 캠페인 로고 모션입니다.

| 파일 | 위치 | 권장 비율 |
| --- | --- | --- |
| `story-01.mp4` ~ `story-03.mp4` | 08 Social Media › 스토리 | 9:16 |
| `logo-motion.mp4` | 08 Social Media › 로고 모션 (실제 영상) | 2:1 |

영상이 재생되기 전에는 `poster` 속성의 이미지(`assets/images/story-0X.jpg`, `logo-motion-poster.jpg`)가 보입니다.

## 이미지 ↔ PDF 페이지

| 파일 | PDF |
| --- | --- |
| `brand-funkita.jpg` | p.2 |
| `reason-*.jpg` | p.4 |
| `asset-*.jpg`, `logo-funkita-*.png` | p.6, p.19 |
| `comp-*.jpg` | p.7–10 |
| `campaign-theme-bg.jpg` | p.15 |
| `mood-01~15.jpg` | p.16 |
| `graphic-01~06.jpg` | p.17 |
| `photo-04~05.jpg`, `kv-*.jpg`, `story-01~03.jpg`, `mockup-*.jpg` | p.18, 22, 24 |
| `slogan-lettering-*.png` | p.18–19 |
| `photo-01~03.jpg` | p.21 |
| `poster-01~03.jpg` | p.23 |
| `feed-01~09.jpg`, `feed-mockup.jpg` | p.25 |
| `logo-motion-poster.jpg` | 로고 모션 영상 마지막 프레임 |
| `offline-popup.jpg` | p.29 |
| `web-pc.jpg`, `web-mobile.jpg` | p.30 |
| `offline-photobooth.jpg`, `offline-goods.jpg` | p.31 |

## 수정 가이드

- **메인 수영복 슬라이드**: `index.html`의 `hero__slide` — 이미지 `src`와 초점 위치 `--pos`만 바꾸면 됩니다.

- **색상 / 여백 / 서체**: `css/style.css` 상단 `:root` 변수
- **섹션 배경색 전환**: 각 `<section>`의 `data-bg` 값(하위 블록은 `data-bg-sub`)
- **모션 수정**: `js/main.js`에서 `/* 0X SECTION */` 블록을 찾아 수정
- **패럴랙스 속도**: 무드보드 이미지의 `data-speed` (1보다 크면 빠르게, 작으면 느리게)
- **Gmarket Sans를 로컬로 쓰려면**: `assets/fonts/`에 폰트 파일을 넣고 `style.css`의 `@font-face` url을 바꿔 주세요.
