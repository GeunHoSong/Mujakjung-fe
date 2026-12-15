import { use, useState } from "react";
import type {PlaceLocation, DepartureLocation} from "../types/location";

// 여행 출발지 관리 Hook
function useDeparture( latitude: number | null , longitude: number | null){

    // 출발지 상태 관리 
    const [departure,  setDeparture] = useState<DepartureLocation| null >(null);
    // 검색할 장소를 출발지 설정 
    function selectDeparture(place: PlaceLocation){
         setDeparture({
        ...place,
        source: "search"
    });
    }

    // 현재 위치를 출발지로 설정 
    function selectCurrentLocation(){
        if(latitude == null || longitude== null){
            return false;
        }
       setDeparture({
            name: "현재 위치",
            address: "",
            latitude,
            longitude,
            source: "gps"
        });
        return true;
    }

    // 출발지 초기화 
    function clearDeparture(){
        setDeparture(null);
    }

    // 외부에서 사용할 기능 반환 
    return {
        departure,
        selectDeparture,
        selectCurrentLocation,
        clearDeparture

    }

}

export default useDeparture;