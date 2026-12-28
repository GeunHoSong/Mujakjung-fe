
import React, { useState } from "react";
import "./Main.css";
import mumu from "../../assets/mumu_travel.png";

// AI 여행 추천 및 채팅 컴포넌트
import AiChatSection from "./AiChatSection";

// 사용자의 현재 위치를 가져오는 커스텀 훅
import useGeolocation from "../../hooks/useGeolocation";
import "../../mobile/Main.mobile.css";
import { Link } from "react-router-dom";
import mumuMungi from "../../assets/mumu_mungi.png";
// 마스코트 

/* ========================================
   1. AI 여행 일정 데이터 타입 정의
======================================== */

// AI가 추천하는 개별 여행 장소 정보
interface ItineraryItem {
    time?: string;                  // 방문 시간
    place?: string;                 // 장소 이름
    description?: string;           // 장소 설명
    category?: string;              // 장소 카테고리
    latitude?: number | null;       // 위도
    longitude?: number | null;      // 경도
    recommendation_reason?: string; // AI 추천 이유
}

// AI 여행 추천 결과 데이터
interface RecommendationResponse {
    title?: string;                 // 여행 제목
    summary?: string;               // 여행 요약
    itinerary?: ItineraryItem[];    // 여행 일정 목록
}

// 부모 컴포넌트에서 전달받는 Props
interface MainProps {
    onRecommendationReceived: (
        result: RecommendationResponse | null
    ) => void;
}

/* ========================================
   2. 메인 페이지 컴포넌트
======================================== */

function Main(_props: MainProps) {

    // 현재 위치의 위도와 경도 가져오기
   const { latitude, longitude, getLocation } = useGeolocation();

    // 사용자가 선택한 여행 분위기 태그 관리
    const [selectedTags, setSelectedTags] =
        useState<string[]>([]);

    return (
        <main className="main-container">

            {/* =================================
                3. 메인 여행 배너 영역
            ================================= */}

            <section className="main-hero">

                {/* 왼쪽 여행 소개 문구 */}
                <div className="main-hero-text">
                    <span className="main-hero-label">
                        MUJAKJUNG · AI TRAVEL
                    </span>
                    <h1>
                        지친 일상에서, <br />
                        무작정 떠나다.
                    </h1>

                    <p>
                        오늘의 감정에 맞춰 <br />
                        AI가 당신만의 여행을 찾아드려요.
                    </p>
                </div>

                {/* 오른쪽 배너 문구 */}
                <p className="main-hero-image">
                    <img src={mumu} alt="무작정 여행 친구 무무" />
                </p>

            </section>

            {/* =================================
                4. AI 여행 추천 및 상담 영역
            ================================= */}

            <div className="main-content">

                <AiChatSection
                    // 현재 위치 전달
                    latitude={latitude}
                    longitude={longitude}

                    // 선택된 여행 태그 전달
                    selectedTags={selectedTags}

                    // 태그 상태 변경 함수 전달
                    setSelectedTags={setSelectedTags}

                    // 현재 위치 재조회 기능 (추후 구현)
                    onFindLocation={getLocation}
                />
            </div>

            {/*무무와 뭉이 AI 상담 배너*/}
            <Link to="/chat" className="main-chat-banner">
                <img src={mumuMungi} alt="무무와 뭉이" className="chat-banner-image"/>
                <div className="chat-banner-text">
                    <h2>무무와 뭉이</h2>
                    <p>여행 가이드와 AI 비서에게 물어보세요</p>
                </div>
                <span className="chat-banner-arrow"></span>
            </Link>
       
        </main>
    );
}

export default Main;
