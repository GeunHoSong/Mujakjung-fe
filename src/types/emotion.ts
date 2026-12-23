// 1. 세부 감정 데이터
export interface EmotionItem {
    code: string;
    name: string;
    description: string;
}

// 2. 상위 감정 분류 데이터
export interface EmotionCategory{
    name: string;
    emotions: EmotionItem[];
}

// 3. 전체 감정 목록 응답 데이터
export type EmotionLabels = Record<string, EmotionCategory>;