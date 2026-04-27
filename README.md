# Next.js App

This is a Next.js App...

## 투표 시스템 설정 방법 (Google Sheets 연동)

이 프로젝트는 구글 계정 로그인(학교 도메인 제한)과 구글 시트를 데이터베이스로 사용합니다.

### 1. 환경 변수 설정
`.env.example` 파일을 복사하여 `.env.local` 파일을 생성하고 아래 항목들을 채워주세요.
```bash
cp .env.local .env.local
```

### 2. Google OAuth 설정
1. Google Cloud Console에서 프로젝트를 생성합니다.
2. "API 및 서비스 -> 사용자 인증 정보" 에서 **OAuth 2.0 클라이언트 ID**를 생성합니다.
3. 승인된 리디렉션 URI에 `http://localhost:3000/api/auth/callback/google` (배포시 배포 도메인)을 추가합니다.
4. 얻은 Client ID와 Secret을 `.env.local`의 `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`에 입력합니다.

### 3. Google Sheets DB 설정
1. Google Cloud Console에서 **Google Sheets API**를 사용 설정합니다.
2. **서비스 계정(Service Account)**을 생성하고 키(JSON 형식)를 다운로드합니다.
3. 다운로드 받은 JSON에서 `client_email` 값을 `.env.local`의 `GOOGLE_SERVICE_ACCOUNT_EMAIL`에 넣습니다.
4. `private_key` 값을 `.env.local`의 `GOOGLE_PRIVATE_KEY`에 넣습니다. (따옴표 안에 긴 문자열 그대로, `\n` 포함)
5. 빈 구글 스프레드시트를 생성하고, URL에 있는 ID를 복사하여 `GOOGLE_SHEETS_ID`에 넣습니다.
6. **(중요)** 생성한 구글 스프레드시트의 공유 버튼을 눌러, 서비스 계정의 `client_email` 주소를 '편집자'로 추가합니다.
7. 스프레드시트 안에 아래 두 개의 시트를 만듭니다 (이름 정확히 일치):
   - **첫 번째 시트 탭 이름:** `Matches`
   - **두 번째 시트 탭 이름:** `Votes`

### 4. 도메인 및 관리자 권한
- `.env.local`의 `SCHOOL_DOMAIN`을 자신의 학교 도메인 (예: `uos.ac.kr`)으로 변경하면 해당 도메인의 구글 계정만 로그인 가능합니다.
- `ADMIN_EMAILS`에 관리자 권한을 줄 이메일 계정을 콤마(,) 구분을 통해 입력합니다. 

### 5. 실행
```bash
npm run dev
```

관리자 계정으로 로그인 후 `관리자 페이지` 버튼을 통해 새로운 대결(기간 설정 포함)을 생성할 수 있습니다.
