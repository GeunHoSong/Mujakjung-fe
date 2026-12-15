import type { PlaceLocation } from "../types/location";

// 카카오 장소 검색 함수
export function searchPlaces(keyword: string): Promise<PlaceLocation[]> {

    return new Promise(function (resolve, reject) {

        const kakao = (window as any).kakao;

        // 카카오 지도 API 확인
        if (!kakao?.maps?.services) {
            reject(new Error("카카오 지도 API가 로드되지 않았습니다."));
            return;
        }

        // 장소 검색 객체 생성
        const places = new kakao.maps.services.Places();

        // 카카오 키워드 검색
        places.keywordSearch(keyword, function (data: any[], status: string) {

            // 검색 성공
            if (status === kakao.maps.services.Status.OK) {

                const results: PlaceLocation[] = data.map(function (place) {
                    return {
                        name: place.place_name,
                        address: place.road_address_name || place.address_name,
                        latitude: Number(place.y),
                        longitude: Number(place.x)
                    };
                });

                resolve(results);

            } else if (status === kakao.maps.services.Status.ZERO_RESULT) {

                // 검색 결과 없음
                resolve([]);

            } else {

                // 검색 실패
                reject(new Error("장소 검색에 실패했습니다."));
            }
        });
    });
}