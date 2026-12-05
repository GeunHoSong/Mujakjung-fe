
import React, { useState } from "react";
import "./RecommendForm.css";

/* ==========================================
   1. 부모 컴포넌트에서 전달받는 Props 타입
========================================== */
interface RecommendFormProps {
    latitude: number | null;
    longitude: number | null;
    selectedTags: string[];
    setSelectedTags: React.Dispatch<React.SetStateAction<string[]>>;
    onFindLocation: () => void;
    onRecommend: (
        query: string, 
        category: string,
        options: TravelOptions
    ) => void;
}

export interface TravelOptions {
    duration: number;
    budget: number;
    theme?: string;
    max_distance_km?: number;
    transport?: string;
}

/* ==========================================
   2. 기분별 장소 태그 목록
========================================== */
const MOOD_TAGS = [
    "조용한 곳",
    "출발 하기 좋은 곳",
    "매운 음식",
    "사색/휴식",
    "분위기 좋은",
    "빠르게 먹는"
];

/* ==========================================
   3. 테마 여행 카테고리 목록
========================================== */
const THEME_TAGS = [
    "힐링·휴식",
    "맛집 투어",
    "자연 여행",
    "문화·역사",
    "액티비티",
    "야경 명소"
];

/* ==========================================
   4. 여행 추천 입력 컴포넌트
========================================== */
function RecommendForm({
    latitude,
    longitude,
    selectedTags,
    setSelectedTags,
    onFindLocation,
    onRecommend
}: RecommendFormProps) {

    /* ======================================
       5. useState 상태 관리
    ====================================== */

    // 여행 카테고리
    const [selectedCategory, setSelectedCategory] =useState<string>("AI 여행");

    // 사용자 여행 요청
    const [query, setQuery] = useState("");

    // 선택한 여행 테마
    const [selectedTheme, setSelectedTheme] =useState<string>("");
    // 여행 기간 
    const [duration, setDuration] = useState<number>(1);

    // 여행 예산
    const [budget, setBudget] =useState<number>(100000);

    // 최대 이동 거리
    const [maxDistance, setMaxDistance] =useState<number>(20);

    // 이동수단
    const [transport, setTransport] =useState<string>("car");

    /* ======================================
       6. 기분 태그 선택 및 해제 함수
    ====================================== */
    const toggleTag = (tag: string) => {
        setSelectedTags((prev: string[]) =>
            prev.includes(tag)
                ? prev.filter((t) => t !== tag)
                : [...prev, tag]
        );
    };

    /* ======================================
       7. AI 여행 추천 버튼 클릭 함수
    ====================================== */
    const handleRecommend = () => {
        const options :TravelOptions ={
            duration,
            budget,
            theme : selectedCategory === "테마 여행" ? selectedTheme : undefined,
            max_distance_km: selectedCategory === "맞춤 여행" ? maxDistance : undefined,
            transport: transport
        }
        

        // 현재 위치 확인
        if (latitude == null || longitude == null) {
            alert("먼저 위치를 확인해 주세요.");
            return;
        }

        // 테마 여행
        if (selectedCategory === "테마 여행") {

            if (!selectedTheme) {
                alert("여행 테마를 선택해 주세요.");
                return;
            }

            const themeQuery =
                `${selectedTheme} 테마에 맞는 여행 일정을 추천해 줘. ${query.trim()}`;

            onRecommend(themeQuery, selectedCategory, options);
            return;
        }

        // 사용자 요청 확인
        if (!query.trim()) {
            alert("어떤 여행을 원하는지 입력해 주세요.");
            return;
        }
        // 여행 옵션 확인 
        console.log("선택한 여행 옵션 확인", options)
        // 부모 컴포넌트에 추천 요청 전달
        onRecommend(query.trim(), selectedCategory , options);
    };

    /* ======================================
       8. 여행 추천 화면 JSX
    ====================================== */

    return (
        <div className="recommend-card">

            {/* 9. 여행 카테고리 선택 탭 */}
            <div className="category-tabs">

                {["AI 여행", "테마 여행", "맞춤 여행"].map(
                    (category) => (
                        <button
                            type="button"
                            key={category}
                            onClick={() => setSelectedCategory(category)}
                            className={
                                selectedCategory === category
                                    ? "category-tab active"
                                    : "category-tab"
                            }
                        >
                            {category}
                        </button>
                    )
                )}

            </div>

            {/* =================================
                10. 여행 요청 및 조건 좌우 배치
            ================================= */}

            <div className="recommend-layout">

                {/* 10-1. 왼쪽 여행 요청 영역 */}
                <div className="recommend-left">

                    <label
                        htmlFor="travel-query"
                        className="query-label"
                    >
                        어떤 여행을 떠나고 싶나요?
                    </label>

                    <p className="query-description">
                        원하는 여행을 자유롭게 이야기해 주세요.
                    </p>

                    <textarea
                        id="travel-query"
                        className="recommend-input"
                        value={query}
                        maxLength={500}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="예) 요즘 일이 너무 힘들어요. 혼자 조용히 쉴 수 있는 바닷가로 여행을 가고 싶어요."
                    />

                    {/* 입력 글자 수 */}
                    <div className="query-count">
                        {query.length}/500
                    </div>

                </div>
                {/* recommend-left 종료 */}


                {/* 10-2. 오른쪽 여행 조건 영역 */}
                <div className="recommend-right">

                    {/* 11. 현재 위치 상태 표시 */}
                    <div className="location-box">

                        {latitude == null || longitude == null ? (
                            <>
                                <span className="location-icon">
                                    📍
                                </span>

                                <strong>내 위치</strong>

                                <p>위치 확인이 필요해요</p>
                            </>
                        ) : (
                            <>
                                <span className="location-icon">
                                    📍
                                </span>

                                <strong>내 위치</strong>

                                <p>현재 위치를 확인했어요</p>
                            </>
                        )}

                        {/* 현재 위치 다시 찾기 버튼 */}
                        <button
                            type="button"
                            className="location-button"
                            onClick={onFindLocation}
                        >
                            현재 위치 찾기
                        </button>

                    </div>
                    {/* location-box 종료 */}

                    {/* 여행 기간 및 예산 선택 영역 */}
                    <div className="travel-options">
                        {/*여행 기간  */}
                        <div className="travel-option-field">
                            <label htmlFor="travel-duration">
                                여행 기간
                            </label>
                            <strong className="travel-option-value">
                                {duration === 1 ? "당일치기" : `${duration -1 }박 ${duration}일`}
                            </strong>
                            {/* 여행 기간 슬라이더 추가 */}
                            <input id="travel-duration" className="travel-range" type="range" min={1} max={5} step={1} value={duration} onChange={(e)=> setDuration(Number(e.target.value))}/>
                            <div className="range-labels">
                                <span>당일</span>
                                <span>1박</span>
                                <span>2박</span>
                                <span>3박</span>
                                <span>4박</span>
                            </div>
                        </div>
                        {/*여행 예산*/}
                        <div className="travel-option-field">
                            <label htmlFor="travel-budget-select">
                                여행 예산
                            </label>
                            <input  id="travel-budget-select" className="budget-input" type="number"  
                               min={0} step={1} value={budget} onChange={(e)=> setBudget(Math.max(0, Math.trunc(Number(e.target.value))))}/>
                            {/* 예산 슬라이더 */}
                            <input className="travel-range" type="range" min={0} max={1000000} step={10000} value={Math.min(budget, 1000000)} aria-label="여행 예산 조절" onChange={(e) => setBudget(Number(e.target.value))}/>
                            <div className="range-labels">
                                <span>0원</span>
                                <span>50만원</span>
                                <span>100만원</span>
                            </div>
                            <strong className="travel-option-value">
                                {budget.toLocaleString("ko-KR")}원
                            </strong>
                        </div>

                    </div>
                    {/* 이동수단: 모든 여행 유형에서 선택 */}
                    <div className="custom-travel-field" style={{ marginTop: 20 }}>
                        <label id="transport-label">이동 수단</label>
                        <div role="group" aria-labelledby="transport-label"
                            style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }}>
                            {[
                                { value: "car", label: "자동차", icon: "🚗" },
                                { value: "transit", label: "대중교통", icon: "🚌" },
                                { value: "walk", label: "도보", icon: "🚶" }
                            ].map((item) => (
                                <button
                                    key={item.value}
                                    type="button"
                                    aria-pressed={transport === item.value}
                                    onClick={() => setTransport(item.value)}
                                    style={{
                                        padding: "12px 4px",
                                        border: `1px solid ${transport === item.value ? "#2F5D50" : "#D5DED7"}`,
                                        borderRadius: 10,
                                        backgroundColor: transport === item.value ? "#E8F2EB" : "#FFFFFF",
                                        color: "#123D32",
                                        fontWeight: transport === item.value ? 700 : 400,
                                        cursor: "pointer"
                                    }}
                                >
                                    <span aria-hidden="true" style={{ display: "block", fontSize: 22 }}>{item.icon}</span>
                                    {item.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
                {/* recommend-right 종료 */}

            </div>
            {/* recommend-layout 종료 */}


            {/* =================================
                12. 사용자 여행 조건 입력 영역
            ================================= */}

            <div>

                {/* 13. 테마 여행 선택 영역 */}
                {selectedCategory === "테마 여행" && (

                    <div className="theme-travel-section">

                        <h3>
                            어떤 테마로 여행을 하고 싶어요?
                        </h3>

                        <div className="theme-list">

                            {THEME_TAGS.map((theme) => (

                                <button
                                    type="button"
                                    key={theme}
                                    onClick={() => setSelectedTheme(theme)}
                                    className={
                                        selectedTheme === theme
                                            ? "theme_button active"
                                            : "theme_button"
                                    }
                                >
                                    {theme}
                                </button>

                            ))}

                        </div>
                    </div>
                )}


                {/* 14. 맞춤 여행 설정 영역 */}
                {selectedCategory === "맞춤 여행" && (

                    <div className="custom-travel-section">

                        {/* 14-2. 최대 이동 거리 */}
                        <div className="custom-travel-field">

                            <label htmlFor="travel-distance">
                                최대 이동 거리
                            </label>

                            <strong>
                                {maxDistance}km
                            </strong>

                            <input
                                id="travel-distance"
                                type="range"
                                min={1}
                                max={100}
                                step={1}
                                value={maxDistance}
                                onChange={(e) =>
                                    setMaxDistance(Number(e.target.value))
                                }
                            />

                        </div>

                    </div>
                )}

                {/* =================================
                    15. 기분 태그 선택 영역
                ================================= */}

                <div style={{ marginBottom: "20px" }}>

                    <label style={{display: "block",fontWeight: "bold",marginBottom: "10px",color: "#374151",fontSize: "15px"}}>
                        지금 어떤 느낌의 장소를 원해?
                    </label>

                    <div style={{display: "flex",flexWrap: "wrap",gap: "8px"}}>

                        {MOOD_TAGS.map((tag) => {

                            const isSelected =
                                selectedTags.includes(tag);

                            return (
                                <button
                                    type="button"
                                    key={tag}
                                    onClick={() => toggleTag(tag)}
                                    style={{
                                        padding: "8px 14px",
                                        borderRadius: "20px",

                                        border: isSelected
                                            ? "2px solid #2563eb"
                                            : "1px solid #d1d5db",

                                        backgroundColor: isSelected
                                            ? "#eff6ff"
                                            : "#ffffff",

                                        color: isSelected
                                            ? "#2563eb"
                                            : "#4b5563",

                                        cursor: "pointer",

                                        fontWeight: isSelected
                                            ? "bold"
                                            : "normal",

                                        fontSize: "14px",
                                        transition: "all 0.2s ease"
                                    }}
                                >
                                    #{tag}
                                </button>
                            );
                        })}

                    </div>
                </div>


                {/* 16. AI 여행 추천 실행 버튼 */}
                <button
                    type="button"
                    className="recommend-button"
                    onClick={handleRecommend}
                >
                    AI 여행 상담 및 추천받기
                </button>

            </div>
            {/* 사용자 여행 조건 입력 영역 종료 */}

        </div>
    );
}

export default RecommendForm;
