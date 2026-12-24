import type { ThemeLabels } from "../types/theme";
// FastAPI 서버 주소
const API_URL = import.meta.env.VITE_ROUTE_API_BASE_URL;

// 테마 여행 키워드 목록 조회
export async function getThemeLabels(): Promise<ThemeLabels> {

    // 테마 여행 목록 api 
    const response = await fetch(`${API_URL}/api/themes`, {
        method: "GET"
    });

    // API 응답 오류 확인 
    if (!response.ok){
        throw new Error(`테마 여행 목록 조회 실패: ${response.status}`);
    }
    // 테마 여행 목록 데이터 변환 
    return await response.json();
    
}