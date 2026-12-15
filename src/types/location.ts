// 장소 정보 공통 타입 
export interface PlaceLocation{
    name: string;
    address: string;
    latitude: number;
    longitude: number;
}


// 출발지 선택 장소 선택 
export type  DepartureSource = "gps" | "search";
export interface DepartureLocation extends PlaceLocation {
    source: DepartureSource;
}