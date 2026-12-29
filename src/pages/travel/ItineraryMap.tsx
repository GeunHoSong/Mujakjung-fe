import { useEffect, useRef , useState } from "react";
import { getCarRoute, getWalkRoute } from "../../services/routeService";
import { data } from "react-router-dom";
import { Flag } from "lucide-react";

// ==========================================
// 1. 여행 일정 데이터 타입
// ==========================================
interface ItineraryItem {
    place?: string;
    latitude?: number | null;
    longitude?: number | null;
    address?: string | null;
    category?: string;
    time?: string;
    description?: string;
    recommendation_reason?: string | null;
}

// 날짜별 일정 데이터 타입
interface ItineraryDay {
    day?: number;
    courses: ItineraryItem[];
}

// 지도 컴포넌트 Props 타입
interface ItineraryMapProps {
    itinerary: (ItineraryItem | ItineraryDay)[];
    transport?: string;
    departure?: DepartureLocation;
}
// 출발지 데이터 타입 
interface DepartureLocation{
    name: string;
    latitude: number;
    longitude: number;
    address?: string | null;

}

// ==========================================
// 2. 여행 일정 지도 컴포넌트
// ==========================================
function ItineraryMap({
    itinerary,
    transport, 
    departure
}: ItineraryMapProps) {
    console.log("선택한 출발지", departure)

    console.log("ItineraryMap 실행됨", itinerary);
    console.log("선택한 교통수단:", transport);

    // 지도를 표시할 HTML 영역
    const mapElement = useRef<HTMLDivElement>(null);
    // 총 이동 거리 
    const [totalDistance, setTotalDistance] = useState(0);

    // 총 예산 이동 계산(분)
    const [totalDuration , setTotalDuration]= useState(0);

    // 총 예산 통행료
    const [totalTollFee, setTotalTollFee] = useState(0);
    // 경로 조회 실패 구간 수 
    const [failedRoutes, setFailedRoutes] = useState(0);
    // 이동 경로 조회 진행 상태 
    const [routerLoading, setRouterLoading] = useState(false);
    // 통행료 정보 누락 여부
    const [tollFeeMissing, setTollFeeMissing] = useState(false);
    // 경로 조회 성공 구간 수
    const [successfulRoutes, setSuccessfulRoutes] = useState(0);
    // 귀가 경로 조회 성공 여부
    const [returnRouteSuccess, setReturnRouteSuccess] = useState(false);

    useEffect(() => {
        setRouterLoading(false);
        setTotalDistance(0);
        setTotalDuration(0);
        setTotalTollFee(0);
        setTollFeeMissing(false);
        setFailedRoutes(0);
        setSuccessfulRoutes(0);
        setReturnRouteSuccess(false);
        const kakaoMap = (window as any).kakao;

        // 지도 정리 및 중복 작업 방지
        let cancelled = false;
        const cleanupTasks: (() => void)[] = [];

        // 지도 영역과 카카오 지도 API 확인
        if (!mapElement.current || !kakaoMap?.maps) {
            console.error(
                "카카오 지도 API를 확인할 수 없습니다."
            );
            return;
        }

        // ==========================================
        // 3. 카카오 지도 라이브러리 초기화
        // ==========================================
        kakaoMap.maps.load(() => {

            if (!mapElement.current || cancelled) return;

            console.log(
                "추천 장소 원본 전체:",
                JSON.stringify(itinerary, null, 2)
            );

            // 날짜별 courses를 하나의 장소 목록으로 합치기
            const courseItems: ItineraryItem[] =
                itinerary.flatMap((item) => {

                    if ("courses" in item) {
                        return item.courses ?? [];
                    }

                    return [item];
                });

            // 위도와 경도가 유효한 장소만 선택
            const places = courseItems.filter(
                (
                    item
                ): item is ItineraryItem & {
                    latitude: number;
                    longitude: number;
                } =>
                    typeof item.latitude === "number" &&
                    Number.isFinite(item.latitude) &&
                    typeof item.longitude === "number" &&
                    Number.isFinite(item.longitude)
            );

            // 디버깅 로그
            console.log("전체 장소 목록:", courseItems);
            console.log("좌표가 확인된 장소:", places);
            console.log("마커 생성 대상 개수:", places.length);

            // ==========================================
            // 4. 지도 중심 및 지도 생성
            // ==========================================
            const firstPlace = places[0];

            const center = firstPlace
                ? new kakaoMap.maps.LatLng(
                    firstPlace.latitude,
                    firstPlace.longitude
                )
                : new kakaoMap.maps.LatLng(
                    37.3949,
                    126.6340
                );

            // 실제 지도 생성
            const map = new kakaoMap.maps.Map(
                mapElement.current,
                {
                    center,
                    level: 5
                }
            );

            // 여러 장소를 포함할 지도 영역
            const bounds =
                new kakaoMap.maps.LatLngBounds();
                // 지도 영역 크기 변경 감지
                const resizeObserver = new ResizeObserver(()=>{
                    if(cancelled || !mapElement.current) return;
                    // 지도 크기 재 계산 
                    map.relayout();
                    //전체 여행 경로가 보이도록 조정
                    if(!bounds.isEmpty()){
                        map.setBounds(bounds);
                    }
                })
                // 지도 영역 감시 시작
                if(mapElement.current){
                    resizeObserver.observe(mapElement.current);
                }
                cleanupTasks.push(()=>{
                    resizeObserver.disconnect();
                })
            // 4-1 사용자 지점 출발지 마커 생성 
            if (
                departure && Number.isFinite(departure.latitude) &&
                Number.isFinite(departure.longitude)
            ){
                // 출발지 좌표 생성 
                const departurePosition = new kakaoMap.maps.LatLng(
                    departure.latitude, 
                    departure.longitude
                );
                // 출발지 마커 생성
                const departureMarker = new kakaoMap.maps.Marker({
                    map, 
                    position: departurePosition,
                    title: `출발지: ${departure.name}`
                });
                // 출발지 정보창 생성
                const departureContent= document.createElement("div");
                departureContent.style.padding= "12px";
                departureContent.style.fontWeight = "bold";
                departureContent.textContent= `출발지: ${departure.name}`;
                const departureInfoWindow = new kakaoMap.maps.InfoWindow({
                    content: departureContent,
                    removable: true
                })
                // 출발지 마커 클릭 이벤트
                const handleDepartureClick = ()=> {
                    departureInfoWindow.open(
                        map,
                        departureMarker
                    );
                };

                kakaoMap.maps.event.addListener (
                    departureMarker,
                    "click",
                    handleDepartureClick
                )
                // 출발지를 지도 범위에 추가
                bounds.extend(departurePosition)
                // 지도 변경 시 출발지 마커 정리
                cleanupTasks.push(()=>{
                    kakaoMap.maps.event.removeListener(
                        departureMarker,
                        "click",
                        handleDepartureClick
                    );
                    departureInfoWindow.close();
                    departureMarker.setMap(null);
                })

            }
            //
            //  ==========================================
            // 5. 관광지 마커 생성
            // ==========================================
            places.forEach((item) => {

                const position =
                    new kakaoMap.maps.LatLng(
                        item.latitude,
                        item.longitude
                    );

                const marker =
                    new kakaoMap.maps.Marker({
                        map,
                        position
                    });

                // 마커 위치를 지도 범위에 추가
                bounds.extend(position);

                // ==========================================
                // 6. 관광지 상세 정보창
                // ==========================================
                const infoContent =
                    document.createElement("div");

                infoContent.style.width = "240px";
                infoContent.style.maxHeight = "250px";
                infoContent.style.overflow = "auto";
                infoContent.style.padding = "14px";
                infoContent.style.boxSizing = "border-box";
                infoContent.style.fontSize = "13px";
                infoContent.style.lineHeight = "1.6";
                infoContent.style.color = "#1f2937";
                infoContent.style.backgroundColor = "#ffffff";
                infoContent.style.wordBreak = "keep-all";

                // 장소 제목
                const title =
                    document.createElement("div");

                title.textContent =
                    item.place || "추천 장소";

                title.style.fontSize = "16px";
                title.style.fontWeight = "bold";
                title.style.marginBottom = "8px";

                infoContent.appendChild(title);

                // 정보가 있을 때만 표시
                const addInfo = (
                    label: string,
                    value?: string | null
                ) => {

                    if (!value?.trim()) return;

                    const row =
                        document.createElement("div");

                    row.style.marginTop = "5px";
                    row.textContent = `${label} : ${value}`;

                    infoContent.appendChild(row);
                };

                // 장소별 상세 정보
                addInfo("종류", item.category);
                addInfo("주소", item.address);
                addInfo("영업 시간", item.time);
                addInfo("설명", item.description);
                addInfo("추천 이유", item.recommendation_reason);

                // 정보창 생성
                const infoWindow =
                    new kakaoMap.maps.InfoWindow({
                        content: infoContent,
                        removable: true
                    });

                // 마커 클릭 이벤트
                const handleMarkerClick = () => {
                    infoWindow.open(map, marker);
                };

                kakaoMap.maps.event.addListener(
                    marker,
                    "click",
                    handleMarkerClick
                );

                // 지도 변경 시 기존 마커 정리
                cleanupTasks.push(() => {

                    kakaoMap.maps.event.removeListener(
                        marker,
                        "click",
                        handleMarkerClick
                    );

                    infoWindow.close();
                    marker.setMap(null);
                });
            });

            // ==========================================
            // 7. 실제 자동차 이동 경로 표시
            // ==========================================
            const drawRoutes = async () => {
                // 경로 조회 시작 
                setRouterLoading(true);
                // 전체 이동 거리 누적(km)
               let distanceSum = 0;
               // 전체 예상 이동 시간 누적 (분)
               let durationSum = 0;
               // 전체 예상 통행료 누적(원)
               let tollFeeSum = 0;

               // 경로 조회 실패 횟수 
               let failedCount= 0;
               let successCount= 0;


               let missingTollFee = false;
               


                // 날짜별 여행 일정 분리
                const days = itinerary.some(
                    (item) => "courses" in item
                )
                    ? itinerary.map((item) =>
                        "courses" in item
                            ? item.courses ?? []
                            : [item]
                    )
                    : [courseItems];
                    // 사용자 지점 출발지를 첫날 이동 경로의 추가
                    // 출발지 및 귀가 경로 설정                  
                    if(departure && Number.isFinite(departure.latitude) && Number.isFinite(departure.longitude)&&
                    days.length> 0&& 
                    days[0].length> 0
                    ){
                        // 출발지 정보 생성 
                        const home={
                            place: departure.name,
                            latitude: departure.latitude,
                            longitude: departure.longitude,
                            address: departure.address,
                            category: "출발지"
                        };
                        // 첫번째 일정에 출발지 추가 
                        days[0] = [home, ...days[0]]
                        // 당일 치기 자동차 여행 귀가 경로 추가 
                        if(days.length ===1 && transport === "car"){
                            days[0].push({
                                ...home,
                                category: "귀가"
                            });
                        }
                    }

                // 날짜별 이동 경로 조회
                for (const day of days) {

                    for (
                        let i = 0;
                        i < day.length - 1;
                        i++
                    ) {

                        if (cancelled) return;

                        // 현재 장소와 다음 장소
                        const start = day[i];
                        const end = day[i + 1];

                        // 귀가 경로인지 확인 (추가)
                        const isReturnRoute= end?.category === "귀가";

                        // 좌표 유효성 검사
                        if (
                            !start ||
                            !end ||
                            typeof start.latitude !== "number" ||
                            typeof start.longitude !== "number" ||
                            typeof end.latitude !== "number" ||
                            typeof end.longitude !== "number" ||
                            !Number.isFinite(start.latitude) ||
                            !Number.isFinite(start.longitude) ||
                            !Number.isFinite(end.latitude) ||
                            !Number.isFinite(end.longitude)
                        ) {
                            failedCount++;
                            continue;
                        }

                        // 동일한 장소는 경로 조회 생략
                        if (
                            start.latitude === end.latitude &&
                            start.longitude === end.longitude
                        ) {
                            continue;
                        }

                        try {

                            // 출발지 및 목적지 좌표 
                            const request ={
                                start_x:start.longitude,
                                start_y:start.latitude,
                                end_x: end.longitude,
                                end_y: end.latitude 
                            };
                            // 이동 수단에 따른 경로 API 호출 
                            const result = transport === "walk"? await getWalkRoute(request) :await getCarRoute(request);

                            if (cancelled) return;
                          

                            // 실제 도로 좌표 변환
                            const path = result.coordinates.map(
                                (coordinate) =>
                                    new kakaoMap.maps.LatLng(
                                        coordinate.latitude,
                                        coordinate.longitude
                                    )
                            );

                            // 경로 좌표 확인
                            if (path.length < 2){
                                // 유효하지 않은 경로는 실패 처리 
                                failedCount++;
                                continue;
                            }
                              // 구간별 이동거리 누적 
                            distanceSum += result.distance_km;
                            // 구간별 예상 이동 시간 누적 
                            durationSum += result.duration_min;
                            // 통행료 정보 확인 및 합산
                            if(transport === "car"){
                                if(
                                    typeof result.toll_fee === "number" &&
                                    Number.isFinite(result.toll_fee)
                                ){
                                    tollFeeSum += result.toll_fee;
                                }else {
                                    missingTollFee= true;
                                }
                            }
                        

                            // 실제 도로 경로 그리기
                            const polyline = new kakaoMap.maps.Polyline({
                                map, 
                                path,
                                strokeWeight: 5,
                                // 이동경로별 색상 구분 
                                strokeColor: isReturnRoute ? "#F97316" : transport === "walk"? "#2563EB":"#2F5D50",
                                strokeOpacity: 0.9,
                                // 귀가 경로 점선 표시 
                                strokeStyle: isReturnRoute ? "shortdsh": "solid"
                            });

                            // 실제 도로 좌표를 지도 범위에 추가
                            for (const position of path) {
                                bounds.extend(position);
                            }

                            // 기존 경로 정리 함수 등록
                            cleanupTasks.push(() => {
                                polyline.setMap(null);
                            });
                            successCount++;
                            if(isReturnRoute && !cancelled){
                                setReturnRouteSuccess(true);
                            }

                            // 경로 조회 결과 확인
                            console.log(
                                "자동차 경로 조회 결과:",
                                result
                            );

                            console.log(
                                "출발지:",
                                start.place
                            );

                            console.log(
                                "목적지:",
                                end.place
                            );

                            console.log(
                                "이동 거리:",
                                result.distance_km,
                                "km"
                            );

                            console.log(
                                "예상 소요 시간:",
                                result.duration_min,
                                "분"
                            );

                            console.log(
                                "통행료:",
                                result.toll_fee,
                                "원"
                            );

                        } catch (error) {

                            if (cancelled) return;
                            // 경로 조회  실패 횟수 증가 
                            failedCount ++ ;

                            console.error(
                                "자동차 경로 조회 실패:",
                                error
                            );
                        }
                    }
                }
                // 최종 이동 정보 상태 저장 
                if(!cancelled){
                    setTotalDistance(distanceSum);
                    setTotalDuration(durationSum);
                    setTotalTollFee(tollFeeSum);
                    setTollFeeMissing(missingTollFee);
                    setFailedRoutes(failedCount);
                    setSuccessfulRoutes(successCount);
                    // 경로 조회 완료 
                    setRouterLoading(false);
                }

                // 전체 자동차 경로가 보이도록 지도 조정
                if (!cancelled && !bounds.isEmpty()){
                    map.setBounds(bounds)
                }
            };

            // ==========================================
            // 8. 자동차 선택 시에만 경로 표시
            // ==========================================
            if (transport === "car"  || transport === "walk") {
                void drawRoutes();
            }

            // 여러 장소가 있으면 지도 범위 조정
            if (!bounds.isEmpty()) {
                map.setBounds(bounds);
            }
        });

        // ==========================================
        // 9. 기존 지도 객체 및 이벤트 정리
        // ==========================================
        return () => {
            cancelled = true;

            cleanupTasks.forEach((cleanup) => {
                cleanup();
            });
        };

    }, [itinerary, transport, departure]);

     // ==========================================
    // 10. 여행 이동 정보 및 지도 화면
    // ==========================================

    const roundedMinutes = Math.round(totalDuration);
    const hours = Math.floor(roundedMinutes / 60);
    const minutes = roundedMinutes % 60;

    const isRoundTrip =
        returnRouteSuccess && failedRoutes === 0;

    return (
        <>
            {/* 여행 이동 정보 */}
            {(transport === "car" || transport === "walk") && (
                <div className="route-summary">

                    {routerLoading ? (
                        <p className="route-loading">
                            이동 경로를 계산하고 있어요.
                        </p>
                    ) : successfulRoutes > 0 ? (
                        <>
                            {/* 이동 정보 카드 */}
                            <div className="route-info-grid">

                                {/* 이동 거리 */}
                                <div className="route-info-item">
                                    <span className="route-info-label">
                                        {isRoundTrip
                                            ? "왕복 거리"
                                            : "이동 거리"}
                                    </span>

                                    <strong className="route-info-value">
                                        {totalDistance.toFixed(1)}km
                                    </strong>
                                </div>

                                {/* 이동 시간 */}
                                <div className="route-info-item">
                                    <span className="route-info-label">
                                        이동 시간
                                    </span>

                                    <strong className="route-info-value">
                                        {hours > 0 && `${hours}시간 `}
                                        {minutes}분
                                    </strong>
                                </div>

                                {/* 자동차 통행료 */}
                                {transport === "car" && (
                                    <div className="route-info-item">
                                        <span className="route-info-label">
                                            예상 통행료
                                        </span>

                                        <strong className="route-info-value">
                                            {tollFeeMissing
                                                ? "일부 미확인"
                                                : `${totalTollFee.toLocaleString()}원`}
                                        </strong>
                                    </div>
                                )}

                            </div>

                            {/* 경로 조회 실패 안내 */}
                            {failedRoutes > 0 && (
                                <p className="route-warning">
                                    {failedRoutes}개 구간을 제외한
                                    이동 정보입니다.
                                </p>
                            )}

                            {/* 왕복 경로 안내 */}
                            {isRoundTrip && (
                                <div className="route-legend">

                                    <span className="route-outbound">
                                        가는 길
                                    </span>

                                    <span className="route-return">
                                        돌아오는 길
                                    </span>

                                </div>
                            )}
                        </>
                    ) : (
                        <p className="route-empty">
                            조회된 이동 경로가 없습니다.
                        </p>
                    )}

                </div>
            )}

            {/* 카카오 지도 */}
            <div
                ref={mapElement}
                className="trip-kakao-map"
                style={{
                    width: "100%",
                    height: "320px",
                    marginTop: "16px",
                    borderRadius: "16px",
                    overflow: "hidden"
                }}
            />

        </>
    );
}

export default ItineraryMap;