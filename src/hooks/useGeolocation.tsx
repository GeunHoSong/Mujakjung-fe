
import { useState, useEffect, useCallback } from "react";

// 위치 정보 타입 정의
interface LocationState {
    latitude: number | null;
    longitude: number | null;
    error: string | null;
    loading: boolean;
}

// 위치 정보 및 재조회 함수 반환
function useGeolocation(): LocationState & {
    getLocation: () => void;
} {
    const [location, setLocation] = useState<LocationState>({
        latitude: null,
        longitude: null,
        error: null,
        loading: true
    });

    // 현재 위치 조회 함수
    const getLocation = useCallback(() => {

        // 위치 조회 시작
        setLocation(prev => ({
            ...prev,
            error: null,
            loading: true
        }));

        // 브라우저 위치 서비스 지원 여부 확인
        if (!navigator.geolocation) {
            setLocation({
                latitude: null,
                longitude: null,
                error: "브라우저가 위치 정보를 지원하지 않습니다.",
                loading: false
            });
            return;
        }

        // 브라우저에 현재 위치 요청
        navigator.geolocation.getCurrentPosition(
            (position) => {
                // 위치 조회 성공
                setLocation({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    error: null,
                    loading: false
                });
            },
            (error) => {
                // 위치 조회 실패
                setLocation({
                    latitude: null,
                    longitude: null,
                    error: error.code === 1
                        ? "위치 정보 권한이 거부되었습니다."
                        : "현재 위치를 가져오지 못했습니다.",
                    loading: false
                });
            },
            {
                enableHighAccuracy: false,
                timeout: 10000,
                maximumAge: 0
            }
        );
    }, []);

    // 최초 페이지 접속 시 위치 조회
    useEffect(() => {
        getLocation();
    }, [getLocation]);

    // 위치 정보와 재조회 함수 반환
    return {
        ...location,
        getLocation
    };
}

export default useGeolocation;
