// 1. 테마 여행 세부 키워드 타입
export interface ThemeKeyword{
    code: string;
    name: string;
    description: string;
}
// 2. 테마 여행 카테고리 타입
export interface ThemeCategory{
    name: string;
    keywords: ThemeKeyword[];
}
// 3. 테마 여행 전체 API 응답 타입
export type ThemeLabels = Record<string , ThemeCategory>;