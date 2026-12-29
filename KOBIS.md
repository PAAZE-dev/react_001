# KOBIS 오픈API 준비

1. 프로젝트 루트의 `.env.local`에서 `KOBIS_API_KEY=` 뒤에 발급받은 키를 입력합니다. 이 파일은 Git에서 제외됩니다.
2. `npm run dev`를 다시 실행합니다. 키를 바꾼 뒤에도 서버를 다시 시작해야 합니다.
3. 조회할 서비스를 정한 뒤 `src/api/kobis.js`의 `fetchKobis`를 사용합니다.

예: 일별 박스오피스 JSON 조회

```js
import { fetchKobis } from './api/kobis.js'

const data = await fetchKobis('boxoffice/searchDailyBoxOfficeList', {
  targetDt: '20261215',
})

console.log(data.boxOfficeResult.dailyBoxOfficeList)
```

클라이언트는 `/api/kobis/{분류}/{서비스명}`으로 요청합니다. Vite 개발 서버가 키를 붙여 KOBIS REST API를 호출하므로 화면 코드에 키를 넣을 필요가 없습니다. 지원하는 분류는 `boxoffice`, `code`, `movie`, `company`, `people`입니다. 서비스별 필수 파라미터는 [KOBIS 제공서비스](https://www.kobis.or.kr/kobisopenapi/homepg/apiservice/searchServiceInfo.do)에서 확인합니다. 조회할 데이터가 정해지면 해당 서비스의 입력과 결과 화면을 연결할 수 있습니다.

현재 구성은 Vite 개발 서버와 `vite preview`에서 동작합니다. 정적 파일만 배포할 때는 같은 역할을 하는 서버 API가 필요합니다.
