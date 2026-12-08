# Project Coding Rules

## UDA Display

- Show the user-defined area (UDA) section as a collapsed, clickable disclosure by default.
- Summarize available category numbers into odd/even groups (for example, `유형 1/3/5 사용 가능` and `유형 2/4/6 사용 가능`) instead of repeating tool/process rows. Use only categories present in the source and keep localized wording wired to the language switcher.

## Protected Local Entry — 사용자 명시 승인 없이 변경 금지

- `index.html`을 `file:///`로 열면 `http://127.0.0.1:8080/index.html`로 자동 이동해야 합니다. 기존 query와 hash를 유지합니다.
- HTTP/HTTPS로 실행하는 페이지는 이동시키지 않습니다.
- `src/scripts/local-entry.js`와 `index.html`, `src/index.template.html`의 초기 로딩 연결을 삭제·우회·비활성화하거나 주소·포트를 변경하지 마십시오. 리팩터링·빌드·재생성 과정에서도 반드시 유지합니다.
- 위 동작은 사용자 보호 요청입니다. 변경하려면 해당 변경에 대한 사용자의 명시적인 승인을 먼저 받아야 합니다. 다른 수정 요청을 승인으로 간주하지 마십시오.
- HTML은 로컬 서버를 직접 시작할 수 없습니다. `로컬 서버 열기.cmd`와 `run_server.ps1`의 8080 서버 실행 경로를 유지합니다.
- 내부 개발용 loopback 로컬 서버(`127.0.0.1`, `localhost`, `::1`)는 로그인 없이 접속합니다. 사용자 명시 승인 없이 로컬 로그인 요구를 다시 추가하지 마십시오. 배포 사이트의 인증 보호는 유지하며, 로컬 편의를 위해 배포 인증 코드를 변경하지 마십시오.

1. When inserting images into HTML, check whether the source image is already WebP. If it is not WebP, convert it to WebP first, then place it in the appropriate folder under `assets/images/` before referencing it from HTML.

## Permanent Translation Rules

- These rules apply to every current and future translation task in this repository, not only to the current conversation or requested section.
- A request to translate, translate to English/Japanese, or check missing translations includes all visible and dynamic content in scope: page text, template cards, modals, popups, tooltips, buttons, attributes, independent external HTML documents, and iframe documents.
- Do not treat an iframe or external document as out of scope because it is stored in a different file. When adding or changing one, implement the parent language handoff and the document's own language update path together.
- Translation validation must cover the actual rendering path, including data transforms and dynamic DOM generation. A static source-only check is not sufficient.
- English and Japanese validation must fail if Korean remains in rendered text or user-facing attributes within the changed scope.
- Do not report translation completion from source inspection or automated checks alone. Verify the user's specified execution environment; if that environment cannot be opened, state that before work and do not claim completion.

## hyperDENT Manual Content

- When adding a hyperDENT post title, body description, caption, button, or navigation label, add its Korean, English, and Japanese translations in the same change.
- A hyperDENT post is not ready to report until its Korean, English, and Japanese screen text has been wired to the language switcher.

## Direct Visual Verification

- For nested `assets/**/index.html` documents, verify that images, scripts, and styles resolve to the same files at the explicit HTML URL and the Vercel folder URL without a trailing slash. Keep `npm run check:document-paths` in the deployment build and check dynamic content in the browser before release.

- When the user provides a `file:///C:/Users/USER/Documents/GitHub/GenCorewebsite/...` URL and asks to directly check, inspect, or verify it, automatically convert the project-relative path to `http://127.0.0.1:8766/...` and launch the read-only local preview server with `node tools/preview-server.js 8766` if it is not already running.
- Do not ask the user to convert URLs, start a server, or provide a localhost URL. Open the converted URL yourself and verify the actual rendered screen.
- When the user asks for proof of direct verification, provide a screenshot of the inspected target section and state that the screenshot was captured from the local preview of the supplied file URL.

## Sentence Line Breaks

- 설명·본문·캡션은 별도 요청이 없어도 문장 단위로 줄바꿈합니다. 사용자가 특정 줄바꿈을 명시하면 그 지정을 우선합니다. 문구의 의미와 내용은 유지합니다.

## MillFix Woodrruff Exclusion

- 사용자 지시에 따라 MillFix의 Woodrruff 공구를 사용하는 공정은 모든 재료·템플릿에서 제외합니다. 원본 DB에 있어도 홈페이지의 공정, Implant Interfaces wall, UDA, 공구 목록에 반영하지 않습니다.
- 기존 표시 항목도 제거하며, 향후 DB 비교·재생성 시에도 이 예외를 유지합니다.
- 공구 번호 T24만으로 제외하지 말고 Woodrruff 공구명을 기준으로 판별합니다. M AI에는 이 제외 규칙을 적용하지 않습니다.

## Output Organization

- 결과물은 날짜별 폴더 대신 작업명·품목명 기준으로 C:\Users\USER\Documents\Codex\Output 아래에 정리합니다.
- 같은 작업의 관련 파일은 한 폴더에 모읍니다. 날짜는 버전 구분이 필요한 경우에만 보조적으로 사용합니다.
- 앞으로 환봉 STL 산출물은 C:\Users\USER\Documents\Codex\Output\환봉 폴더를 사용합니다. 기존 outputs/환봉/ 파일은 별도 이동 요청 전까지 유지합니다.

## 콘텐츠 추가 시 최적화 구조 유지

- 앞으로 추가하는 콘텐츠도 현재의 분할 로딩·파일 정리 구조를 따릅니다. 대용량 데이터와 해당 기능의 실행 코드는 제품·메뉴별로 분리하고, 필요한 메뉴나 상세 화면을 열 때 불러옵니다. 분리한 파일을 다시 초기 화면에서 모두 로딩하지 않습니다.
- 기존 DB는 `src/scripts/database-loader.js`의 제품별 로딩 그룹을 유지합니다. 새 의존 파일은 데이터 → 번역 보조 파일 → 화면 실행 코드 순서를 확인하여 연결하고, 중복 로딩 방지와 실패 시 재시도 동작을 유지합니다.
- 늦게 불러오는 코드는 `DOMContentLoaded`가 이미 끝난 뒤에도 초기화되어야 합니다. 로딩 도중 언어 변경·다른 메뉴 이동이 발생해도 현재 화면 상태를 덮어쓰거나 이벤트를 중복 등록하지 않도록 합니다.
- 새 콘텐츠는 해당 섹션과 기능에 한정해 연결합니다. 기존 메뉴 주소·상세 직접 주소·검색·필터·팝업·사진 확대·언어 전환·브라우저 뒤로/앞으로 가기를 유지합니다. 동적으로 추가된 상세 화면도 메뉴 전환 시 정상적으로 숨겨져야 합니다.
- 미디어는 기존 자산 폴더 체계를 따르며, 이미지 WebP 규칙을 유지합니다. 화면 밖 이미지는 적절히 지연 로딩하고, 영상은 필요한 시점에 로딩합니다. 기존 화질·내용·핫스팟 위치를 임의로 바꾸지 않습니다.
- 로컬 서버의 스트림·영상 Range 응답·텍스트 압축·캐시 재검증·내부 파일 접근 차단을 유지합니다. 보호된 8080 진입 경로와 배포 인증·설정을 콘텐츠 추가 때문에 변경하지 않습니다.
- 변경 범위에 맞춰 `npm run check:runtime`과 빌드를 실행하고, 실제 브라우저에서 데스크톱·모바일 및 관련 메뉴·상세·검색·팝업을 확인합니다. 번역 검사의 실패는 모듈 사전 누락 등 검사기 문제와 실제 화면 누락을 구분하며, 검사 통과를 위해 정상 번역을 임의로 교체하거나 검사 범위를 축소하지 않습니다.
