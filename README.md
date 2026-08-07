# Academic Personal Website

연구자용 개인 홈페이지입니다. HTML과 CSS만 사용한 정적 웹사이트로,
npm 설치나 빌드 과정 없이 **GitHub Pages에 업로드하면 바로 작동**합니다.

## 파일 구조

```
/
├── index.html          ← 메인(Home) 페이지
├── publications.html   ← 전체 논문 목록 페이지
├── cv.pdf              ← CV 파일 (본인 CV로 교체하세요)
├── make-cv.js          ← (선택) 홈페이지 내용으로 cv.pdf를 만드는 스크립트
├── css/
│   └── style.css       ← 전체 스타일 (색상 변경 등)
├── assets/
│   └── profile.jpg     ← 프로필 사진 (본인 사진으로 교체하세요)
└── README.md
```

웹사이트 자체는 JavaScript 없이 HTML과 CSS만으로 동작합니다.
`make-cv.js`는 브라우저가 아니라 내 컴퓨터에서 실행하는 선택용 도구로, 배포와는 무관합니다.

## 로컬에서 미리보기

`index.html` 파일을 더블클릭하면 브라우저에서 바로 열립니다.
별도 프로그램 설치가 필요 없습니다.

## GitHub Pages 배포 방법

1. [github.com](https://github.com)에 로그인한 뒤 새 repository를 만듭니다.
2. **Add file → Upload files** 버튼으로 이 폴더의 파일을 전부 업로드합니다.
   (`index.html`, `publications.html`, `cv.pdf`, `css` 폴더, `assets` 폴더, `README.md`)
3. `cv.pdf`를 본인의 CV로 교체해서 업로드합니다. 파일 이름은 반드시 `cv.pdf`여야 합니다.
4. `assets/profile.jpg`를 본인 사진으로 교체해서 업로드합니다. 파일 이름은 반드시 `profile.jpg`여야 합니다.
5. repository의 **Settings → Pages** 메뉴로 이동합니다.
6. Source에서 **Deploy from a branch**를 선택합니다.
7. Branch를 **main**, 폴더를 **/(root)** 로 선택하고 **Save**를 누릅니다.
8. 1~2분 뒤 Pages 화면 상단에 표시되는 URL로 접속하면 홈페이지가 보입니다.

### repository 이름에 따른 주소 차이

| repository 이름 | 홈페이지 주소 |
|---|---|
| `USERNAME.github.io` | `https://USERNAME.github.io/` |
| 그 외 (예: `research-homepage`) | `https://USERNAME.github.io/research-homepage/` |

- `USERNAME.github.io` 형식은 계정당 하나만 만들 수 있는 개인 대표 주소입니다.
- 일반 이름의 repository는 주소 뒤에 repository 이름이 붙습니다.
- 이 사이트는 상대 경로만 사용하므로 **두 방식 모두 수정 없이 그대로 작동합니다.**

## 내용 수정 가이드

모든 수정 위치에는 `<!-- EDIT: ... -->` 주석이 달려 있습니다.
HTML 파일을 메모장이나 VS Code로 열고 **`EDIT`로 검색**하면 수정할 곳을 전부 찾을 수 있습니다.

| 수정할 내용 | 파일 | 방법 |
|---|---|---|
| 이름 | `index.html`, `publications.html` | `Your Name`을 전부 본인 이름으로 변경 (`<title>`, 상단 메뉴, 프로필, footer에 있습니다) |
| 직위 / 소속 | `index.html` | 프로필의 `profile-role` 부분 수정 |
| 자기소개 | `index.html` | 프로필의 짧은 소개와 `About Me` 섹션의 문단 수정 |
| 프로필 사진 | `assets/profile.jpg` | 같은 이름으로 본인 사진 파일을 덮어쓰기 (정사각형에 가까운 사진 권장) |
| Research Interests | `index.html` | `<li>` 항목 추가/삭제 |
| 이메일 | `index.html` | `mailto:` 주소와 표시 텍스트 두 곳 수정 |
| Google Scholar 주소 | `index.html` | `href="https://scholar.google.com/..."` 부분을 본인 프로필 주소로 변경 |
| GitHub 주소 | `index.html` | `href="https://github.com/USERNAME"` 부분을 본인 계정 주소로 변경 |
| 학력 (Education) | `index.html` | 아래 "학력/경력 추가하기" 참고 |
| 경력 (Experience) | `index.html` | 아래 "학력/경력 추가하기" 참고 |
| 논문 추가 | `publications.html` | 아래 "논문 추가하기" 참고 |
| 대표 논문 변경 | `index.html` | Selected Publications 섹션의 논문 블록을 교체 (3~5개 권장) |
| CV | `cv.pdf` | 본인 CV 파일로 덮어쓰기, 또는 `node make-cv.js`로 자동 생성 (아래 "CV 자동 생성하기" 참고) |
| 포인트 색상 | `css/style.css` | 파일 맨 위 `--accent` 값 변경 |
| footer 연도 / 날짜 | 두 HTML 파일 | 맨 아래 `© 2026 ...` 부분 수정 |

### 학력/경력 추가하기

`index.html`의 Education 또는 Experience 섹션에서
`<div class="cv-item">`부터 `</div>`가 닫히는 곳까지 한 블록을 복사해서
바로 아래에 붙여넣고 내용만 바꾸면 됩니다.

```html
<div class="cv-item">
  <div class="cv-period">2024 &ndash; Present</div>
  <div class="cv-detail">
    <div class="cv-title">M.S. in XXXXX</div>
    <div class="cv-org">XXXX University</div>
  </div>
</div>
```

`&ndash;`는 연도 사이의 긴 대시(–) 기호입니다.

### 논문 추가하기

`publications.html`을 열면 페이지 제목 바로 아래 주석 안에 **복사용 템플릿**이 들어 있습니다.

1. 템플릿의 `<article class="publication">`부터 `</article>`까지 복사합니다.
2. 원하는 연도 제목(`<h2 class="pub-year">2026</h2>`) 아래의 `<div class="pub-list">` 안에 붙여넣습니다.
3. 제목, 저자, 학회/저널 이름, 링크 주소를 수정합니다.
4. 사용하지 않는 링크는 `<a href="#">...</a>` 한 줄을 통째로 지웁니다.
5. 본인 이름은 `<strong>Your Name</strong>`처럼 감싸면 굵게 강조됩니다.

```html
<article class="publication">
  <h3 class="pub-title">Paper Title</h3>
  <p class="pub-authors"><strong>Your Name</strong>, Coauthor A, Coauthor B</p>
  <p class="pub-venue">Conference / Journal Name, 20XX <span class="pub-type">&middot; Conference Paper</span></p>
  <p class="pub-links">
    <a href="https://...">Paper</a>
    <a href="https://...">PDF</a>
    <a href="https://...">Code</a>
  </p>
</article>
```

- **논문 종류 표시**: `<span class="pub-type">` 안의 텍스트를
  `Journal Article` / `Conference Paper` / `Workshop` / `Preprint` 중 하나로 바꾸거나,
  필요 없으면 span 전체를 지우면 됩니다.
- **Equal contribution**: 저자 이름 뒤에 `*`를 붙이고 저자 줄 아래에
  `<p class="pub-note">* Equal contribution</p>`를 추가하면 됩니다.
- **새 연도 추가**: `<h2 class="pub-year">20XX</h2>`와 `<div class="pub-list"> ... </div>`를
  함께 복사해서 **최신 연도가 위에 오도록** 추가하세요.

메인 페이지의 Selected Publications도 같은 구조를 사용하므로,
`publications.html`에서 완성한 블록을 `index.html`에 그대로 복사해 쓰면 됩니다.

## CV 자동 생성하기 (선택)

직접 만든 CV를 `cv.pdf` 이름으로 올려도 되고, 홈페이지에 입력해 둔 내용
(프로필, Research Interests, Education, Experience, 논문 목록)으로 CV를 자동 생성할 수도 있습니다.

1. [nodejs.org](https://nodejs.org)에서 Node.js를 설치합니다. (이미 설치되어 있으면 생략)
2. `index.html`과 `publications.html`의 내용을 먼저 수정합니다.
3. 이 폴더에서 터미널(PowerShell 또는 명령 프롬프트)을 열고 다음을 실행합니다.

       node make-cv.js

4. 같은 폴더에 `cv.pdf`가 새로 만들어집니다. 열어서 확인한 뒤 GitHub에 업로드하세요.

참고 사항:

- 스크립트는 홈페이지 HTML을 **읽기만 하며 수정하지 않습니다.** 외부 패키지 설치도 필요 없습니다.
- 홈페이지 내용을 바꿀 때마다 다시 실행하면 CV가 최신 상태로 갱신됩니다.
- 이메일과 Google Scholar 등 외부 링크는 PDF 안에서 클릭 가능한 링크로 들어갑니다.
- PDF 기본 폰트(Helvetica) 한계로 **한글 등 라틴 문자 이외의 글자는 `?`로 표시**됩니다.
  한글 CV가 필요하면 직접 만든 PDF를 `cv.pdf`로 올려 주세요.
- `make-cv.js`는 배포에 필요 없으므로 GitHub에 올리지 않아도 됩니다. (올려도 문제는 없습니다)
