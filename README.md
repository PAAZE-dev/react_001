# 예제 화면 실행

## 온라인 배포 (Vercel)

Ex07은 `/api/kobis` 서버 경로를 사용하므로 정적 호스팅만으로는 실시간 박스오피스 데이터를 가져올 수 없습니다. GitHub 저장소를 Vercel에 연결해 프런트엔드와 `api/kobis/[...path].js` 서버 함수를 함께 배포합니다.

1. GitHub 저장소에는 이 프로젝트의 **내용**을 저장소 루트에 올립니다. `package.json`과 `src/`가 저장소 최상단에 있어야 합니다.
2. Vercel에서 GitHub 저장소를 Import하고 기본 빌드 설정(`npm run build`, 출력 폴더 `dist`)으로 Deploy합니다.
3. Vercel 프로젝트의 **Settings → Environment Variables**에서 `KOBIS_API_KEY`를 Production 환경에 Secret으로 추가합니다. 키를 GitHub, 코드, `VITE_` 변수, 채팅에 넣지 않습니다.
4. 환경 변수를 저장한 뒤 Production 재배포를 실행합니다.
5. 공개할 링크는 `https://배포주소/?example=Ex07` 형식입니다.

페이지에는 검색 제외 메타 태그와 `robots.txt`가 설정되어 있습니다. 이것은 검색엔진에 노출되지 않도록 요청하는 설정이며, 접근 제어가 아닙니다. 링크를 가진 사람은 누구나 접속할 수 있습니다. KOBIS 함수는 GET 요청만 허용하고 Ex07에 필요한 두 경로만 열며, 인스턴스별 요청 제한을 둡니다.

`03.usestate` 폴더의 터미널에서 다음 명령을 실행합니다.

```powershell
npm run show -- Ex06
```

서버가 실행 중이지 않으면 시작하고 `Ex06` 화면을 엽니다. 서버를 켠 터미널은 유지한 채, 다른 터미널에서 아래처럼 예제를 바꿀 수 있습니다.

```powershell
npm run show -- Ex07
npm run show -- Ex08
npm run show -- Ex07_01
```

브라우저 자동 열기가 막히면 출력된 주소를 클릭하세요. 주소의 `example` 값으로도 선택할 수 있습니다. 예: `http://localhost:5174/?example=Ex06` (포트 번호는 실행 결과를 확인하세요). 인수를 생략하면 현재 기본 화면인 `Ex07_01`을 엽니다.

`Ex08.jsx`는 도시 버튼을 누르면 실제 현재 날씨를 불러옵니다. `03.usestate/.env.local`에 `VITE_OPENWEATHER_API_KEY=발급받은키`를 설정하면 [OpenWeather 현재 날씨 API](https://openweathermap.org/api/current)의 `main.temp`, `weather[0].icon`, `clouds.all`을 사용합니다. 키가 없으면 [Open-Meteo](https://open-meteo.com/en/docs)를 사용하므로 바로 실행할 수 있습니다. 두 경우 모두 [OpenWeather 아이콘](https://openweathermap.org/weather-conditions)을 표시합니다. `.env.local`을 변경한 뒤에는 개발 서버를 다시 시작하세요.

---

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
