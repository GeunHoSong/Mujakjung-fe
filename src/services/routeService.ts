// 자동차 경로 요청 데이터
export interface CarRouteRequest {
    start_x: number;
    start_y: number;
    end_x: number;
    end_y: number;
}

// 실제 도로 좌표
export interface RouteCoordinate {
    longitude: number;
    latitude: number;
}

// 자동차 경로 응답 데이터
export interface CarRouteResponse {
    transport: string;
    distance_km: number;
    duration_min: number;
    toll_fee: number;
    coordinates: RouteCoordinate[];
}
// 도보 경로 요청 데이터 
export type WalkRouteRequest = CarRouteRequest;
// 도보 경로 응답 데이터 
export type WalkRouteResponse = CarRouteResponse;

// FastAPI 서버 주소
const API_URL = import.meta.env.VITE_ROUTE_API_BASE_URL;

// 자동차 실제 이동 경로 조회
export async function getCarRoute(
    request: CarRouteRequest
): Promise<CarRouteResponse> {

    const response = await fetch(
        `${API_URL}/api/route/car`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(request)
        }
    );

    if (!response.ok) {
        throw new Error(
            `자동차 경로 조회 실패: ${response.status}`
        );
    }

    return await response.json();
}

// 도보 실제 이동 경로 조회
export async function getWalkRoute(
    request: WalkRouteRequest
): Promise<WalkRouteResponse> {

    const response = await fetch(
        `${API_URL}/api/route/walk`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(request)
        }
    );

    if (!response.ok) {
        throw new Error(
            `도보 경로 조회 실패: ${response.status}`
        );
    }

    return await response.json();
}