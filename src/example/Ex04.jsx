import React from 'react'
import 'bootstrap/dist/css/bootstrap.min.css';
// 하위 컴포넌트 불러오기
import Ex04Map from '../components/Ex04Map.jsx'
// json 파일 불러오기
// 이전 세 카드의 데이터는 ex04data.json에 그대로 보관합니다.
// import data from '../json/ex04data.json'
import bigbangData from '../json/bigbangData.json'
import './Ex04.css'


const Ex04 = () => {
  // json 파일의 데이터를 반복처리 - 배열테이터 - Map함수
  return (
    <main className="map-page">
      <header className="page-hero">
        <p className="hero-eyebrow">EST. 2006 <span aria-hidden="true">/</span> THE 20TH YEAR</p>
        <h1 className="bigbang-title">
          <img src="/bigbang-logo.png" alt="BIGBANG" />
        </h1>
        <p className="hero-members">G-DRAGON <span>·</span> TAEYANG <span>·</span> DAESUNG</p>
      </header>

      <section className="members-section" aria-labelledby="members-title">
        <div className="section-heading">
          <div>
            <p>THE ARTISTS</p>
            <h2 id="members-title">멤버 소개</h2>
          </div>
        </div>
        <div className="map-cards">
          {/* 이전 세 카드 출력 코드 (아이유, 수지, 나연)
          {data.result.map((item, index) => (
            <Ex04Map key={index} info={item} />
          ))}
          */}
          {bigbangData.result.map((item) => (
            <Ex04Map key={item.title} info={item} />
          ))}
        </div>
      </section>
    </main>
  )
}

export default Ex04

/*
이전 세 카드의 원본 내용 (아이유, 수지, 나연)
{
  "result": [
    {
      "title": "아이유 (IU)",
      "birthYear": 1993,
      "content": "대한민국의 가수 겸 배우. 15세였던 중학교 3학년 때 2008년에 가수로 데뷔했으며, 예명인 '아이유'는 '음악으로 너와 내가 하나가 된다'라는 뜻을 가지고 있다.",
      "imgSrc": "https://mblogthumb-phinf.pstatic.net/MjAxNzA5MDdfMjQ1/MDAxNTA0NzY2MTg3NjMw.082G5PddLUVM6x35yJ5Ex6lKonxHrf_tf7lJHjEijYsg.WSzLj8tTAdxrZqXxMMutfLdOE-P7oNKK80_asLRlEmAg.PNG.morning1377/%EC%95%84%EC%9D%B4%EC%9C%A0_%EC%9D%B8%EC%8A%A4%ED%83%80%EA%B7%B8%EB%9E%A8_%EA%B7%BC%ED%99%A9.PNG?type=w2",
      "SNS": "https://www.instagram.com/dlwlrma"
    },
    {
      "title": "수지 (Suzy)",
      "birthYear": 1994,
      "content": "대한민국의 가수이자 배우. 2010년 데뷔한 JYP 소속의 걸그룹 미쓰에이의 원년 멤버다. 2011년 드림하이로 처음 연기 데뷔를 했고 2019년부터 매니지먼트 숲 소속으로 연기자와 유튜버로 활동하고 있다.",
      "imgSrc": "https://newsimg.sedaily.com/2019/09/04/1VO45O5N53_3.jpg",
      "SNS": "https://www.instagram.com/skuukzky"
    },
    {
      "title": "나연 (Nayeon)",
      "birthYear": 1995,
      "content": "대한민국의 가수. JYP엔터테인먼트 소속 9인조 그룹 TWICE의 맏언니이며, 리드보컬과 리드댄서를 맡고 있다.2022년 6월 24일 첫 미니 앨범인 IM NAYEON을 발매하며 솔로 활동을 시작했다.",
      "imgSrc": "https://cphoto.asiae.co.kr/listimglink/1/2022021015065139442_1644473211.jpg",
      "SNS": "https://www.instagram.com/nayeonyny"
    }
  ]
}
*/
