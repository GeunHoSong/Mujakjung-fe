
import React, { useState, useEffect, useRef } from "react";

import TripResult from "./TripResult";
import RecommendForm, { type TravelOptions } from "../../components/RecommendForm";
import "./AiChatSection.css";
import "../../mobile/AiChatSection.mobile.css";
import "./TripResult.css";
import "../../mobile/TripResult.mobile.css";
const AI_URL = import.meta.env.VITE_AI_URL;
// 1. 부모 컴포넌트에서 전달받는 Props
interface AiChatSectionProps {
    latitude: number | null;
    longitude: number | null;
    selectedTags: string[];
    setSelectedTags: React.Dispatch<React.SetStateAction<string[]>>;
    onFindLocation: ()=> void;
}

// 2. 장소 하나의 정보 타입
interface ItineraryItem {
    time?: string;
    place?: string;
    description?: string;
    category?: string;
    address?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    recommendation_reason?: string | null;
    image_url?: string | null; // 관광지 이미지 주소
}

// 3. 하루의 일정 타입
interface ItineraryDay {
    day: number;
    courses: ItineraryItem[];
}
// 4. 추천 API 응답 타입
interface RecommendationResponse {
    title?: string;
    summary?: string;
    itinerary?: ItineraryDay[];
}


// 5. 채팅 메시지 타입
export interface Message {
    retry?: { query: string; options: TravelOptions | null; tags: string[] };
    sender: "user" | "ai";
    text: string;
    recommendation?: RecommendationResponse;
    transport?: string;
    // 여행 조건 정보 
    duration?: number;
    companion?: string;
    theme?: string;
    budget?: number;
    // 출발지 정보 
    departure?:{
        name: string;
        latitude: number;
        longitude: number;
        address?: string | null;
    }
}

// 6. AI 채팅 컴포넌트
function AiChatSection({
    latitude,
    longitude,
    selectedTags,
    setSelectedTags,
    onFindLocation
}: AiChatSectionProps) {

    const messageEndRef = useRef<HTMLDivElement | null>(null);

    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [isChatOpen , setIsCharOpen] = useState(false);
    // 사용자가 선택한 여행 옵션 저장
    const [travelOptions, setTravelOptions] = useState<TravelOptions| null>(null);

    // 처음 채팅 화면에 표시할 AI 인사말
    const [message, setMessage] = useState<Message[]>([
        {
            sender: "ai",
            text: "요즘 많이 지치셨나요? 마음속 이야기를 편하게 들려주시면 딱 맞는 힐링 여행지와 일정을 함께 찾아드릴게요. 🌊"
        }
    ]);

    // 7. 메시지나 로딩 상태가 바뀌면 채팅창 아래로 이동
    useEffect(() => {
        const last = message[message.length - 1];
        if (last?.recommendation?.itinerary?.some(day => day.courses.length)) {
            messageEndRef.current?.parentElement?.querySelectorAll(".mj-trip")
                .forEach((node, i, list) => {
                    if (i === list.length - 1) node.scrollIntoView({ block: "start" });
                });
            return;
        }
        messageEndRef.current?.scrollIntoView({
            behavior: "smooth"
        });
    }, [message, loading]);

    // 11. AI 대화와 여행 장소 추천 요청
    const handleSendToAI = async (userQuery: string, options:TravelOptions | null = travelOptions, tags: string[] = selectedTags) => {
    if (loading) return;
    // 직접 선택한 출발지를 우선 사용 
    const departureLatitude =  options?.departure?.latitude ?? latitude

    const departurLongitude = options?.departure?.longitude ?? longitude
    // 출발지 좌표 확인 
    if(departureLatitude == null || departurLongitude == null){
        alert("출발지를 결정 해주세요");
        return;

    }


    if (!userQuery.trim()) return;
    setLoading(true);
    // 사용자가 입력한 질문을 채팅창에 표시 
    setMessage((prve)=> [...prve, {sender: "user", text: userQuery}])
    // 여행 일수 추출
    const durationMatch = userQuery.match(
        /(\d+)\s*박\s*(\d+)\s*일|(\d+)\s*일/
    );

    const duration = durationMatch
        ? Number(durationMatch[2] || durationMatch[3])
        : (options?.duration ?? 1);

    // 일반 AI 답변에 위치와 선호 태그 전달
    const enhancedMessage =
    `출발지:${options?.departure?.name ?? "현재 위치"}\n` +
    `출발지 위도: ${departureLatitude}\n `+
    `출발지 경도 ${departurLongitude}\n` +
    `목적지: ${options?.destination?.name ?? "AI 자동 추천"}\n` +
    `선호 태그: ${tags.length ? tags.join(", ") : "특별한 태그 없음"}\n` +
    `여행 기간: ${duration}일\n` +
    `여행 예산: ${options?.budget ?? "미지정"}\n` +
    `여행 테마: ${options?.theme ?? "미지정"}\n` +
    `최대 이동 거리: ${options?.max_distance_km ?? "자동 설정"}\n` +
    `동행자:${options?.companion ??"미지정"}\n`+
    `이동수단: ${options?.transport ?? "미지정"}\n` +
    `사용자 요청: ${userQuery}`;
    // 아래쪽 기존 코드부터는 그대로 유지
        try {
            // 일반 AI 대화와 장소 추천 API 동시 요청
            const [chatResponse, recommendResponse] = await Promise.all([
               fetch(`${AI_URL}/generate`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        content: enhancedMessage
                    })
                }),

                fetch(`${AI_URL}/api/ai/recommend`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        latitude: departureLatitude,
                        longitude: departurLongitude,
                        //출발지 밎 목적지 
                        departure: options?.departure?.name,
                        destination: options?.destination?.name,
                        // 목적지 주소 및 좌표 
                        destination_address: options?.destination?.address,
                        destination_latitude: options?.destination?.latitude,
                        destination_longitude: options?.destination?.longitude,
                        tags,
                        query: userQuery,
                        // 선택한 감정 코드 전달 
                        emotions: options?.emotions ?? [],
                        duration, 
                        budget: options?.budget,
                        theme: options?.theme,
                        theme_keywords: options?.theme_keywords ?? [],

                        max_distance_km: options?.max_distance_km,
                        transport:options?.transport,
                        companion: options?.companion
                    })
                })
            ]);

            // 12. 일반 AI 답변 처리
            let aiText =
                "질문에 맞는 답변을 준비했어요. 추천 장소를 확인해 보세요. 🌿";

            if (chatResponse.ok) {
                const chatData = await chatResponse.json();
                aiText = chatData.analysis_result || aiText;
            } else {
                console.error(
                    "AI 대화 API 오류:",
                    chatResponse.status,
                    await chatResponse.text()
                );
            }

            // 13. 장소 추천 결과 처리
            let recommendation: RecommendationResponse | undefined;

            if (recommendResponse.ok) {
                const recommendationData: RecommendationResponse =
                    await recommendResponse.json();

                recommendation = recommendationData;
                // 실제 검색된 여행 일정으로 AI 설명 통일 
                const courese = (recommendationData.itinerary ?? []).flatMap(
                    (day) => day.courses
                );
                if(courese.length> 0){
                    const placeName = courese.map((courese)=> courese.place).filter(Boolean).join("->");
                    aiText= `${recommendationData.summary ?? "맞춤 여행 일정 준비 했어요"}\n\n`+ `추천 여행 코스: ${placeName}`
                }

            } else {
                const errorText = await recommendResponse.text();

                console.error(
                    "장소 추천 API 오류:",
                    recommendResponse.status,
                    errorText
                );

                aiText +=
                    "\n\n여행 일정 생성에 실패했어요. 잠시 후 다시 시도해 주세요.";
            }


            // 14. AI 답변과 추천 결과를 하나의 메시지로 저장
            setMessage((prev) => [
                ...prev,
                {
                    sender: "ai",
                    text: aiText,
                    retry: { query: userQuery, options, tags: [...tags] },
                    recommendation, 
                    transport: options?.transport,
                    duration,
                    companion: options?.companion,
                    theme: options?.theme,
                    budget: options?.budget,
                    // 출발지 정보 저장 
                    departure: {
                        name: options?.departure?.name ?? "현재 위치",
                        latitude: departureLatitude,
                        longitude: departurLongitude,
                        address: options?.departure?.address ?? null
                    }
                }
            ]);

        } catch (error) {
            console.error("AI 통신 오류:", error);

            setMessage((prev) => [
                ...prev,
                {
                    sender: "ai",
                    text: "서버와 연결하지 못했어요. FastAPI 서버가 실행 중인지 확인해 주세요."
                }
            ]);

        } finally {
            setLoading(false);
        }
    };
    const handleRecommend = (
        query: string,
        category: string,
        options: TravelOptions
    ) => {
    if (!query.trim()) return;

    // 직접 선택한 출발지 또는 현재 위치 확인
    if (
        (options.departure?.latitude ?? latitude) == null ||
        (options.departure?.longitude ?? longitude) == null
    ) {
        alert("출발지를 설정해 주세요.");
        return;
    }

    // 여행 옵션 전달 확인

    // 여행 옵션 저장
    setTravelOptions(options);

    // AI 채팅창 열기
    setIsCharOpen(true);

    // 여행 유형과 사용자 요청 전달
    const enhancedQuery = `[여행 유형: ${category}]\n${query}`;

    // AI 여행 추천 요청
    void handleSendToAI(enhancedQuery, options);
};

    // 15. 입력창에서 사용자가 직접 질문을 전송
    const handleSendMessage = (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        if (!input.trim() || loading) return;

        const userQuery = input.trim();
        setInput("");

        void handleSendToAI(userQuery);
    };


    
return (
    // 1. 전체 화면 영역
    <div className="ai-chat-container">

        {/* =====================================
            2. 여행 추천 설정 화면
            - 채팅창이 닫혀 있을 때 표시
            - 설정값은 컴포넌트가 유지되는 동안 보존
        ===================================== */}
        <div className={`ai-recommend-form ${isChatOpen ? "is-hidden" : ""}`}>
            <RecommendForm
                latitude={latitude}
                longitude={longitude}
                selectedTags={selectedTags}
                setSelectedTags={setSelectedTags}
                onFindLocation={onFindLocation}
                onRecommend={handleRecommend}
            />
        </div>


        {/* =====================================
            3. AI 채팅 화면
            - 추천 버튼을 누르면 표시
            - X 버튼을 누르면 설정 화면으로 복귀
        ===================================== */}
        {isChatOpen && (
            <div className="ai-chat-panel">

                {/* 4. 채팅창 헤더 */}
                <div className="ai-chat-header">
                    <span>무작정 AI 감성 가이드와 대화 중</span>

                    {/* X 버튼: 추천 설정 화면으로 돌아가기 */}
                    <button type="button"onClick={() => setIsCharOpen(false)}
                        className="ai-chat-close"
                        >
                        ✕
                    </button>
                </div>


                {/* =====================================
                    5. 채팅 메시지 목록
                    - 사용자 질문
                    - AI 답변
                    - AI 추천 결과
                ===================================== */}
                <div className="ai-chat-messages" >

                    {message.map((msg, idx) => (

                        /* 6. 메시지 한 줄 */
                        <div key={idx} className={`ai-message-row ${msg.sender}`}>

                            {/* 7. 메시지 말풍선 */}
                            <div className={`ai-message-bubble ${msg.sender} ${
                                msg.recommendation ? "has-recommendation" : ""
                            }`}  >

                                {msg.recommendation?.itinerary?.some(day => day.courses.length) ? (
                                    <TripResult msg={msg} busy={loading} onRetry={() => {
                                        const retry = msg.retry;
                                        if (retry) void handleSendToAI(retry.query, retry.options, retry.tags);
                                    }} />
                                ) : <div>{msg.text}</div>}
                            </div>
                        </div>
                    ))}


                    {/* 13. AI 응답 대기 중 로딩 표시 */}
                    {loading && (
                        <div className="ai-chat-loading" >
                            마음에 맞는 장소를 찾고 답변을 정리하는 중이에요...
                        </div>
                    )}


                    {/* 채팅창 스크롤 위치 */}
                    <div ref={messageEndRef} />

                </div>


                {/* =====================================
                    14. 사용자 메시지 입력 폼
                    - 추가 질문을 입력하고 AI에게 전송
                ===================================== */}
                <form onSubmit={handleSendMessage} className="ai-chat-form">

                    {/* 사용자 입력창 */}
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="예: 요즘 너무 지쳐서 조용한 곳에서 힐링하고 싶어..."
                        className="ai-chat-input"
                    />


                    {/* 메시지 전송 버튼 */}
                    <button type="submit"disabled={loading} className="ai-chat-send">
                        {loading ? "생성 중..." : "보내기"}
                    </button>

                </form>

            </div>
        )}

    </div>
);

}

export default AiChatSection;
