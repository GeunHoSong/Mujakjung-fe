
import React, { useState , useEffect, use } from "react";
import "./RecommendForm.css";
import PlaceSearch from "./location/PlaceSearch";
import type { PlaceLocation } from "../types/location";
import { getEmotionLabls } from "../services/emotionService";
import type { EmotionLabels } from "../types/emotion";
/*1. 부모 컴포넌트에서 전달받는 Props 타입 */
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

    // 출발지 목적지 
    departure?: PlaceLocation;
    destination?: PlaceLocation;
}

/* 2. 기분별 장소 태그 목록 */
const MOOD_TAGS = [
    "조용한 곳",
    "출발 하기 좋은 곳",
    "매운 음식",
    "사색/휴식",
    "분위기 좋은",
    "빠르게 먹는"
];

/* 3. 테마 여행 카테고리 목록 */
const THEME_TAGS = [
    "힐링·휴식",
    "맛집 투어",
    "자연 여행",
    "문화·역사",
    "액티비티",
    "야경 명소"
];

/* 4. 여행 추천 입력 컴포넌트 */
function RecommendForm({
    latitude,
    longitude,
    selectedTags,
    setSelectedTags,
    onFindLocation,
    onRecommend
}: RecommendFormProps) {

    /* 5. useState 상태 관리*/

    // 여행 카테고리
    const [selectedCategory, setSelectedCategory] =useState<string>("AI 맞춤 여행");

    // 사용자 여행 요청
    const [query, setQuery] = useState("");

    // 선택한 여행 테마
    const [selectedTheme, setSelectedTheme] =useState<string>("");
    // 여행 기간 
    const [duration, setDuration] = useState<number>(1);

    // 여행 예산
    const [budget, setBudget] =useState<number>(100000);

    // 최대 이동 거리
    const [maxDistance, setMaxDistance] =useState<number>(5);

    // 이동수단
    const [transport, setTransport] =useState<string>("car");
    // 출발지 
    const [departure, setDeparture] = useState<PlaceLocation | null>(null);
    // 도착지 
    const [destination , setDestination] = useState<PlaceLocation | null>(null);
    // 감정 키워드 목록 
    const [emotionLabels, setEmotionLabels] = useState<EmotionLabels>({});
    // 현재 선택한 상위 감정 
    const [activeEmotionCategory, setActiveEmotionCategory] = useState<string | null >(null);
    // 선택한 세부 감정 코드 목록 
    const [selectedEmotions, setSelectedEmotions] = useState<string[]>([]);

    // 감정 목록 로딩 상태 
    const [emotionLoading, setEmotionLoading] = useState(false);

    // 감정 목록 조회 오류 
    const [emotionError, setEmotionError] = useState("");

    // 감정 기워드 목록 불러오기 
    useEffect(()=>{
        async function loadEmotions() {
            // 로딩 시작 밎 기존 오류 초기화 
            setEmotionLoading(true);
            setEmotionError("");
            try{
                // fastApi 감정 목록 조회 
                const labels = await getEmotionLabls();
                // 조회할 감정 데이터 조회 
                setEmotionLabels(labels);
            }catch (error){
                console.error("김정 목록 조회 오류", error);
                setEmotionError("감정 목록을 불러오지 못했습니다");
            }finally{
                setEmotionLoading(false)
            }
        }
        loadEmotions();
    
    },[]);

    /* 6. 기분 태그 선택 및 해제 함수 */
    const toggleTag = (tag: string) => {
        setSelectedTags((prev: string[]) =>
            prev.includes(tag)
                ? prev.filter((t) => t !== tag)
                : [...prev, tag]
        );
    };
    // 상위 감정 선택 및 펼치기
    const toggleEmotionCategory = (category: string) => {
        setActiveEmotionCategory((prev)=> prev === category ? null : category);
    };
    // 세부 감정 선택 및 해제
    const toggleEmotion = (code:  string) => {
        setSelectedEmotions((prve)=> prve.includes(code)? prve.filter((item)=> item != code) : [...prve , code])
    }

    /* 7. AI 여행 추천 버튼 클릭 함수 */
    const handleRecommend = () => {
        const options :TravelOptions ={
            duration,
            budget,
            theme: selectedCategory === "테마 여행"? selectedCategory: undefined,
            transport,

            // 출발지 밎 목적지 
            departure: departure ?? undefined,
            destination: destination ?? undefined
        };

        // 직접 선택한 출발지 또는 현재 위치 확인
        if(!departure && (latitude == null || longitude == null)){
            alert("출발지를 설정 해주세요");
            return;
        }

        // 테마 여행 
        if(selectedCategory === "테마 여행"){
           // 여행 테마 선택 확인
            if(!selectedTheme){
                alert("여행 테마를 선택해주세요");
                return;

            }
            const themeQuery = `${selectedTheme} 테마에 맞는 여행 일정을 추천 해줘 ${query.trim()}`;
            onRecommend(themeQuery, selectedCategory, options);
            return;
        }

        // AI 맟춤 여행 
        if(!query.trim()){
            alert("어떤 여행을 원하는지 입력을 하세요");
            return;
        }
        // 여행 옵션 확인 
        console.log("선택한 여행 옵션 확인", options);

        //  부모 컴포넌트애 추천 하는 요청 전달 
        onRecommend(query.trim(), selectedCategory, options);
    };
      

    /* 8. 여행 추천 화면 JSX */

    return (
        <div className="recommend-card">

            {/* 9. 여행 카테고리 선택 탭 */}
            <div className="category-tabs">

                {["AI 맞춤 여행", "테마 여행"].map(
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

            {/*10. 여행 요청 및 조건 좌우 배치*/}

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
                    
                    {/* 출발지 검색 영역*/}
                    <div className="travel-location-field">
                        <label >출발지</label>
                        <PlaceSearch placeholder="출발지는 또는 주소를 입력을 해주세요" onSelect={setDeparture}/>
                        <button type="button" className="location-button" onClick={()=> {setDeparture(null); onFindLocation();}}>
                             📍 현재 위치를 출발지로 설정
                        </button>
                        {departure ? (
                            <p>선택한 출발지 : {departure.name}</p>
                        ):latitude != null && longitude != null ?(
                            <p>현재 위치를 출발지로 사용을 합니다</p>
                        ):(
                            <p>출발지를 설정해 주세요</p>
                        )}
                    </div>
                    {/*목적지 설정*/}
                    <div  className="travel-location-field">
                        <label>목적지</label>
                        <PlaceSearch placeholder="여행 목적지를 입력해주세요" onSelect={setDestination}/>
                        {destination && (
                            <p>선택한 목적지: {destination.name}</p>
                        )}
                    </div>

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
                {/* recommend-right 종료 */}\
            </div>
            {/* recommend-layout 종료 */}
            {/*12. 사용자 여행 조건 입력 영역 */}
            <div>
                {/* AI 맞춤 여행 감정 키워드 */}
                {selectedCategory === "AI 맞춤 여행" && (
                    <div className="emotion-section">
                        <h3>지금 어떤 기분인가요?</h3>
                        <p className="emotion-description">
                            현재 느끼고 있는 감정을 선택해 주세요.
                        </p>
                        {emotionLoading && (
                            <p>감정 목록을 불러오는 중입니다</p>
                        )}
                        {/*오류 메세지*/}
                        {emotionError && (
                            <p className="emotion-error">
                                {emotionError}
                            </p>
                        )}
                        {/* 상위 감정 목록 */}
                        <div className="emotion-category-list">
                            {Object .entries(emotionLabels).map(
                                ([code , category]) => (
                                    <button key={code} type="button" className={`emotion-category-btn ${
                                        activeEmotionCategory === code? "active" : ""
                                    }`} onClick={()=> toggleEmotionCategory(code)}> {category.name}</button>
                                )
                            )}

                        </div>
                            {/* 세부 감정 목록 */}
                            {activeEmotionCategory && (
                                emotionLabels[activeEmotionCategory] && (
                                    <div className="emotion-detail-btn">
                                        <h4>세부 감정을 선택해 주세요.</h4>
                                        {emotionLabels[activeEmotionCategory].emotions.map(
                                            (emotion)=> (
                                                <button key={emotion.code} type="button" className={`emotion-detail-btn ${
                                                    selectedEmotions.includes(emotion.code)? "active": "" 
                                                }`} aria-pressed ={
                                                    selectedEmotions.includes(emotion.code)
                                                } onClick={()=> toggleEmotion(emotion.code)}>
                                                    {emotion.name}
                                                </button>
                                            )
                                        )}

                                    </div>
                                )
                            )}
                    </div>
                )}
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

                {/* 15. 기분 태그 선택 영역 */}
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
