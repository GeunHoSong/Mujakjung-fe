import type { EmotionLabels } from "../types/emotion";


// FasApi 서버 주소 
const API_URL = import.meta.env.VITE_ROUTE_API_BASE_URL;

// 감정 키워드 목록 조회 
export async function getEmotionLabls(): Promise<EmotionLabels> {
    // 감정 목록 api 요청 
    const response = await fetch(`${API_URL}/api/emotions`, {
        method: "GET"
    }
);

// API 응답 오류 확인 
if(!response.ok){
    throw new Error(`감정 목록 조회 실패: ${response.status}`);
}

// 감정 목록 데이터 변환 
return await response.json();
    
}