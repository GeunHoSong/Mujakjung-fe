
import React, { useState , useEffect, use } from "react";
import "./RecommendForm.css";
import PlaceSearch from "./location/PlaceSearch";
import type { PlaceLocation } from "../types/location";
import { getEmotionLabls } from "../services/emotionService";
import type { EmotionLabels } from "../types/emotion";
import ThemeTravelFrom from "./travel/ThemeTravelForm";
import "../mobile/RecommendForm.mobile.css";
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
    // 테마 여행 세부 키워드 
    theme_keywords?: string[];
    max_distance_km?: number;
    transport?: string;

    // 출발지 목적지 
    departure?: PlaceLocation;
    destination?: PlaceLocation;
    // 사용자가 선택한 감정 코드 
    emotions?: string[];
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
const EMOTION_ICONS: Record<string, string> = {
    "기쁨": "😊",
    "슬픔": "😢",
    "불안": "😟",
    "분노": "😡",
    "상처": "💔",
    "당황": "😳"
};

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
    // 선택한 세부 여행 키워드 목록
    const [selectedKeywords , setSelectedKeywords] = useState<string[]>([]);
     // 여행 기간 
    const [duration, setDuration] = useState<number>(1);

    // 여행 예산
    const [budget, setBudget] =useState<number>(100000);
    const [isCustomBudget, setIsCustomBudget] = useState(false);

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
    const [isDepartureOpen, setIsDepartureOpen] = useState(false);
    const [companion, setCompanion] = useState<string>("혼자");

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
            theme: selectedCategory === "테마 여행"? selectedTheme: undefined,
            transport,

            // AI 맟춤 여행에서 선택한 감정 전달 
            emotions: selectedCategory.trim() === "AI 맞춤 여행"? selectedEmotions : [],

            // 출발지 밎 목적지 
            departure: departure ?? undefined,
            destination: destination ?? undefined,

            // 선택한 테마 세부 키워드 
            theme_keywords: selectedCategory.trim() === "테마 여행" ? selectedKeywords : []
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
                     
                    {selectedCategory === "AI 맞춤 여행" ? (
                        <>
                            <label htmlFor="travel-query" className="query-label">
                                오늘 기분은 어때요?
                            </label>
                            <p className="query-description">
                                어떤 여행을 원하는지 자유롭게 이야기해 주세요.
                            </p>
                            <textarea id="travel-query"className="recommend-input"value={query}maxLength={500}onChange={(e) => setQuery(e.target.value)}
                                placeholder="지금 마음을 편하게 적어보세요"
                            />
                            <div className="query-count">
                                {query.length}/500
                            </div>
                        </>
                    ):(
                        <ThemeTravelFrom selectedTheme={selectedTheme} setSelectedTheme={setSelectedTheme} selectedKeywords={selectedKeywords} setSelectedKeywords={setSelectedKeywords}/>
                    )}
                </div>
                {/* recommend-left 종료 */}


                {/* 10-2. 오른쪽 여행 조건 영역 */}
                <div className="recommend-right">

                    {/* 11. 현재 위치 상태 표시 */}
                    
                    {/* 출발지 검색 영역*/}
                    <div className="travel-location-field">
                        <span className="departure-label">출발지</span>
                        <PlaceSearch placeholder="출발지 또는 주소를 입력해 주세요" onSelect={setDeparture}/>
                        <button type="button" className="location-button" onClick={()=> {setDeparture(null); onFindLocation()}}> 🎯</button>
                        {departure ? (
                            <p>선택한 출발지 : {departure.name}</p>
                        ):latitude != null && longitude != null ?(
                            <p> 현재 위치를 출발지로 사용해요.</p>
                        ):(
                            <p>출발지를 설정해 주세요</p>
                        )}
                    </div>

                    {/* 여행 조건 선택 영역 */}
                    <div className="travel-options">
                        {/*여행 기간  */}
                        <div className="travel-option-field">
                            <label htmlFor="travel-duration">
                                여행 기간
                            </label>
                            <select id="travel-duration" value={duration} onChange={(e)=> setDuration(Number(e.target.value)) }>
                                <option value={1}>당일치기</option>
                                <option value={2}>1박 2일</option>
                                <option value={3}>2박 3일</option>
                                <option value={4}>3박 4일</option>
                                <option value={5}>4박 5일</option>
                                <option value={6}>5박 6일</option>
                                <option value={7}>6박 7일</option>

                            </select>
                        </div>

                        {/* 이동수단: 모든 여행 유형에서 선택 */}
                        <div className="travel-option-field">
                            <label htmlFor="travel-transport">
                                이동수단
                            </label>

                            <select id="travel-transport" value={transport} onChange={(e)=> setTransport(e.target.value)}>
                                <option value="car">자동차</option>
                                <option value="transit">대중교통</option>
                                <option value="walk">도보</option>

                            </select>
                        </div>
                        {/*동행자*/}
                        <div className="travel-option-field">
                            <label htmlFor="travel-companion">
                                동행자
                            </label>
                            <select id="travel-companion" value={companion} onChange={(e)=> setCompanion(e.target.value)}>
                                <option value="혼자">혼자</option>
                                <option value="친구">친구</option>
                                <option value="연인">연인</option>
                                <option value="가족">가족</option>
                                <option value="부모님">부모님</option>
                                <option value="아이와 함께">아이와 함께</option>
                                <option value="단체">단체</option>
                            </select>
                        </div>

                        {/*여행 예산*/}
                        <div className="travel-option-field">
                            <label htmlFor="travel-budget-select">
                                여행 예산
                            </label>
                            
                            {/* 여행 예산 선택 및 직접 입력 */}
                            <select id="travel-budget-select" value={isCustomBudget ? "custom" :budget} onChange={(e)=> {
                                if (e.target.value === "custom"){
                                    setIsCustomBudget(true);
                                }else {
                                    setIsCustomBudget(false);
                                    setBudget(Number(e.target.value))
                                }
                            }}>
                                <option value={30000}>3만원</option>
                                <option value={50000}>5만원</option>
                                <option value={100000}>10만원</option>
                                <option value={200000}>20만원</option>
                                <option value={300000}>30만원</option>
                                <option value={500000}>50만원</option>
                                <option value={1000000}>100만원</option>
                                <option value={1500000}>150만원</option>
                                <option value={2000000}>200만원</option>
                                <option value="custom">직접 입력</option>
                            </select>
                            {isCustomBudget && (
                                <input type="number" className="budget-input" placeholder="예산을 입력하세요" aria-label="여행 예산 직접 입력" min={0} step={1} value={budget} onChange={(e)=> setBudget(Math.max(0, Math.trunc(Number(e.target.value))))}/>
                            )}
                        </div>

                    </div>
                </div>
                {/* recommend-right 종료 */}
            </div>
            {/* recommend-layout 종료 */}
            {/*12. 사용자 여행 조건 입력 영역 */}
            <div>
                {/* AI 맞춤 여행 감정 키워드 */}
                {selectedCategory === "AI 맞춤 여행" && (
                    <div className="emotion-section">
                        <h3>지금 어떤 기분인가요?</h3>
                        <p className="emotion-description">
                            지금 느끼는 감정을 선택해 주세요.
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
                            {Object.entries(emotionLabels).map(
                                ([code , category])=> (
                                    <button key={code} type="button" className={`emotion-category-btn${
                                        activeEmotionCategory === code ? "active" : "" 
                                    }`} onClick={()=> toggleEmotionCategory(code)}>
                                    <span aria-hidden="true">
                                        {EMOTION_ICONS[category.name]}
                                    </span>
                                        {" "}
                                        {category.name}  
                                    </button>
                                )
                            )}

                        </div>
                            {/* 세부 감정 목록 */}
                            {activeEmotionCategory && (
                                emotionLabels[activeEmotionCategory] && (
                                    <div className="emotion-detail-list">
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
                {/* 16. AI 여행 추천 실행 버튼 */}
                <button
                    type="button"
                    className="recommend-button"
                    onClick={handleRecommend}
                >
                   ✨ 맞춤 여행 추천받기
                </button>

            </div>
            {/* 사용자 여행 조건 입력 영역 종료 */}

        </div>
    );

}
export default RecommendForm;
