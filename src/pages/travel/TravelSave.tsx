
import React, { useState } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
const API_URL = import.meta.env.VITE_API_URL;

interface ScheduleItem {
    time: string;
    place: string;
    description: string;
    category: string;
    address?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    recommendation_reason?: string | null;
    image_url?: string | null;
}



interface DaySchedule {
    day: number;
    courses: ScheduleItem[];
}

interface RecommendResponse {
    title: string;
    summary: string;
    itinerary: DaySchedule[];
    // 교통수단 
    transport?: string;
    // 출발지 정보 
     departure?:{
        name: string;
        latitude: number;
        longitude: number;
        address: string;

     }
}

function TravelSave() {
    const navigate = useNavigate();
    const location = useLocation();

    // AI 추천 화면에서 전달받은 실제 여행 데이터
    const receiveData = location.state as {
        travelData?: RecommendResponse;
    } | null;

    const [travelData, setTravelData] =
        useState<RecommendResponse | null>(
            receiveData?.travelData || null
        );

    const [loading, setLoading] = useState(false);

    // 여행 일정 저장
    const handleSaveSchedule = async (
        e: React.FormEvent
    ) => {
        e.preventDefault();

        if (!travelData) {
            alert("저장할 여행 일정이 없습니다.");
            return;
        }
        // 로그인 토큰 확인 
        const token = localStorage.getItem("accessToken");
        console.log("accessToken 존재 여부", !!token);

        if(!token){
            alert("로그인이 필요 합니다");
            return;
        }

        const payload = {
            title: travelData.title,
            summary: travelData.summary,
            itinerary: JSON.stringify(travelData.itinerary),
            // 교통 수단 저장 
            transport: travelData.transport ?? null,
            // 출발지 정보 저장
            departure: travelData.departure ? JSON.stringify(travelData.departure) : null
        };
        console.log("교통수단 확인:", travelData.transport);
        console.log("출발지 확인:", travelData.departure);
        console.log("서버 전송 데이터:", payload);

        try {
            setLoading(true);

            const response = await axios.post(
               `${API_URL}/api/mypage/travel-plans`,
                payload,
                {
                    headers: {
                         Authorization: `Bearer ${token}`
                    }
                }
            );

            console.log("여행 일정 저장 응답:", response.data);

            alert("여행 제목 저장 성공!");
            navigate("/mypage/travel");

        } catch (error) {
            console.error("여행 일정 저장 실패:", error);
            alert("저장에 실패했습니다.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            padding: "40px",
            maxWidth: "700px",
            margin: "0 auto",
            fontFamily: "sans-serif"
        }}>

            <h2>여행 일정 저장</h2>

            {!travelData ? (
                <p>전달받은 AI 여행 일정이 없습니다.</p>
            ) : (
                <>
                    <h3>{travelData.title}</h3>
                    <p>{travelData.summary}</p>

                    {travelData.itinerary.map((day) => (
                        <div key={day.day} style={{ marginBottom: "25px" }}>

                            <h3>{day.day}일 차</h3>

                            {day.courses.map((course, index) => (
                                <div
                                    key={`${day.day}-${index}`}
                                    style={{
                                        padding: "16px",
                                        marginBottom: "12px",
                                        background: "#f8fafc",
                                        border: "1px solid #e2e8f0",
                                        borderRadius: "8px"
                                    }}
                                >
                                    <strong>
                                        {course.time} - {course.place}
                                    </strong>

                                    <p>{course.category}</p>
                                    <p>{course.description}</p>
                                    <p>{course.address}</p>
                                    <p>
                                        추천 이유: {course.recommendation_reason}
                                    </p>
                                </div>
                            ))}
                        </div>
                    ))}
                </>
            )}

            <form onSubmit={handleSaveSchedule}>
                <button
                    type="submit"
                    disabled={loading || !travelData}
                    style={{
                        padding: "14px",
                        backgroundColor: "#4F46E5",
                        color: "#fff",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer"
                    }}
                >
                    {loading ? "저장 중..." : "여행 일정 저장"}
                </button>

                <button
                    type="button"
                    onClick={() => navigate("/mypage")}
                    style={{ padding: "14px", marginLeft: "10px" }}
                >
                    취소
                </button>
            </form>
        </div>
    );
}

export default TravelSave;
