
import axios from "axios";
import { useState, useEffect } from "react";
import ItineraryMap from "../travel/ItineraryMap";
import "./MyPageTravel.css";
// 여행 목록 정보
interface TravelItem {
    id: number;
    title: string;
}

// 여행 코스 정보
interface ScheduleItem {
    time: string;
    place: string;
    description: string;
    category: string;
    address: string;
    latitude: number;
    longitude: number;
    recommendation_reason: string;
    // 관광지 사진 주소
    image_url?: string | null;
}

// 날짜별 여행 일정
interface DaySchedule {
    day: number;
    courses: ScheduleItem[];
}

// 여행 상세 정보
interface TravelDetail {
    id: number;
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
        address?: string |null;
    }

}

function MyPageTravel() {

    // 여행 목록
    const [travelList, setTravelList] =
        useState<TravelItem[]>([]);

    // 여행 목록 로딩 상태
    const [loading, setLoading] = useState(true);

    // 선택한 여행 상세 정보
    const [selectedTravel, setSelectedTravel] =
        useState<TravelDetail | null>(null);

    // 상세 정보 로딩 상태
    const [detailLoading, setDetailLoading] =
        useState(false);

    // 여행 목록 조회 오류
    const [listError, setListError] = useState("");

    // 여행 목록 조회
    useEffect(() => {

        const fetchTravelData = async () => {

            const token = localStorage.getItem("accessToken");

            if (!token) {
                setListError("로그인이 필요합니다.");
                setLoading(false);
                return;
            }

            try {
                setLoading(true);

                const response = await axios.get(
                    "/api/mypage/travel-plans/list",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                console.log("서버에서 받은 여행 일정", response.data);

                setTravelList(response.data);

            } catch (error) {
                console.error("여행 일정 로드 실패:", error);
                setListError("여행 목록을 불러오지 못했습니다.");

            } finally {
                setLoading(false);
            }
        };

        fetchTravelData();

    }, []);

    // 여행 일정 삭제
    const handleDeleteTravel = async (id: number) => {

        const token = localStorage.getItem("accessToken");

        if (!token) {
            alert("로그인이 필요합니다.");
            return;
        }

        if (!window.confirm("여행 일정을 삭제하시겠습니까?")) {
            return;
        }

        try {

            await axios.delete(
                `/api/mypage/travel-plans/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            // 삭제된 여행 목록에서 제거
            setTravelList((prev) =>
                prev.filter((item) => item.id !== id)
            );

            // 선택한 여행이 삭제되면 상세 화면 닫기
            setSelectedTravel((prev) =>
                prev?.id === id ? null : prev
            );

            alert("여행 일정이 삭제되었습니다.");

        } catch (error) {
            console.error("여행 일정 삭제 실패:", error);
            alert("여행 일정 삭제에 실패했습니다.");
        }
    };

    // 여행 상세 일정 조회
    const handleTravelDetail = async (id: number) => {

        const token = localStorage.getItem("accessToken");

        if (!token) {
            alert("로그인이 필요합니다.");
            return;
        }

        try {

            setDetailLoading(true);
            setSelectedTravel(null);

            const response = await axios.get(
                `/api/mypage/travel-plans/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = response.data;

            // JSON 문자열을 배열로 변환
            const itinerary = JSON.parse(
                data.itinerary || "[]"
            );

            if (!Array.isArray(itinerary)) {
                throw new Error("잘못된 여행 일정 데이터입니다.");
            }

            // 여행 상세 정보 저장
            setSelectedTravel({
                id: data.id,
                title: data.title,
                summary: data.summary,
                itinerary: itinerary,
                // 교통수단
                transport: data.transport || undefined,
                // 출발지 정보
                departure: data.departure && data.departure !== "{}"? JSON.parse(data.departure): undefined
            });

        } catch (error) {
            console.error("여행 상세 조회 실패:", error);
            alert("여행 상세 일정을 불러오지 못했습니다.");

        } finally {
            setDetailLoading(false);
        }
    };

    // 여행 목록 로딩 화면
    if (loading) {
        return (
            <div className="p-6 text-gray-500">
                여행 일정 불러오는 중...
            </div>
        );
    }

    return (
        <div className="mypage-travel-container">

            <h2 className="text-2xl font-bold text-gray-800">
                나의 여행 일정 관리
            </h2>

            {/* 여행 일정 목록 */}
            {listError ? (
                <p className="text-red-600">
                    {listError}
                </p>
            ) : travelList.length === 0 ? (

                <p className="text-gray-500 text-center py-6">
                    아직 저장한 여행 일정이 없어요.
                </p>

            ) : (

                <ul className="mypage-travel-list">

                    {travelList.map((item) => (

                        <li
                            key={item.id}
                            className="mypage-travel-item"
                        >

                            {/* 여행 제목 클릭 */}
                            <button
                                type="button"
                                disabled={detailLoading}
                                onClick={() =>
                                    handleTravelDetail(item.id)
                                }
                                className="mypage-travel-title"
                            >
                                {item.title}
                            </button>

                            {/* 여행 삭제 버튼 */}
                            <button
                                type="button"
                                disabled={detailLoading}
                                onClick={() =>
                                    handleDeleteTravel(item.id)
                                }
                                className="mypage-travel-delete"
                            >
                                삭제
                            </button>

                        </li>

                    ))}

                </ul>
            )}

            {/* 상세 일정 로딩 */}
            {detailLoading && (
                <p className="text-gray-500">
                    여행 상세 일정을 불러오는 중...
                </p>
            )}

            {/* 여행 상세 일정 출력 */}
            {selectedTravel && (

                <div className="mypage-travel-detail">

                    <div className="mypage-travel-detail-header">

                        <h3 className="mypage-travel-detail-title">
                            {selectedTravel.title}
                        </h3>

                        <button
                            type="button"
                            onClick={() => setSelectedTravel(null)}
                            className="mypage-travel-close"
                        >
                            닫기
                        </button>

                    </div>

                    {/* 여행 요약 */}
                    <p className="mypage-travel-summary">
                        {selectedTravel.summary}
                    </p>
                    {/*여행 경로 지도*/}
                    {selectedTravel.itinerary.length> 0 && (
                        <div className="mypage-travel-map">
                            <ItineraryMap
                                itinerary={selectedTravel.itinerary}
                                 transport={selectedTravel.transport}
                                departure={selectedTravel.departure}
                            >

                            </ItineraryMap>

                        </div>
                    )}

                    {/* 날짜별 여행 일정 */}
                    {selectedTravel.itinerary.length === 0 ? (

                        <p className="mt-4 text-gray-500">
                            저장된 상세 일정이 없습니다.
                        </p>

                    ) : (

                        selectedTravel.itinerary.map((day, dayIndex) => (

                            <div
                                key={dayIndex}
                                className="mypage-travel-day"
                            >

                                <h4 className="mypage-travel-day-title">
                                    DAY {day.day}
                                </h4>

                                {day.courses.map((course, index) => (

                                    <div
                                        key={index}
                                        className="mypage-travel-day-title"
                                    >
                                        {course.image_url && (
                                            <img src={course.image_url} alt={course.place} className="mypage-travel-image"
                                                loading="lazy" />
                                        )}
                                        <p className="mypage-travel-course-title">
                                            {course.time} - {course.place}
                                        </p>

                                        <p className="mypage-travel-category">
                                            {course.category}
                                        </p>

                                        <p className="mypage-travel-description">
                                            {course.description}
                                        </p>

                                        <p className="mypage-travel-address">
                                            📍 {course.address}
                                        </p>

                                        <p className="mypage-travel-reason">
                                            추천 이유: {course.recommendation_reason}
                                        </p>

                                    </div>

                                ))}

                            </div>

                        ))

                    )}

                </div>

            )}

        </div>
    );
}

export default MyPageTravel;
