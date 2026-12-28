import { useState } from "react";
import { searchPlaces } from "../../services/placeService";
import type { PlaceLocation } from "../../types/location";
import "./PlaceSearch.css";
import "../../mobile/RecommendForm.mobile.css";

interface PlaceSearchProps{
    placeholder?: string;
    onSelect: (place: PlaceLocation) => void; 
}

function PlaceSearch ({
    placeholder="장소 또는 주소를 입력을 해주세요",
    onSelect 
}: PlaceSearchProps){
    // 검색어 
    const [keyword, setKeyword] = useState("");

    // 검색어 결과 
    const [results, setResults] = useState<PlaceLocation[]>([]);

    // 검색어 진행 상태 
    const [loading, setLoading] = useState(false);
    // 오류 메시지 
    const [error , setError] = useState("");

    async function handleSearch() {
        // 검색어 입력확인
        if(!keyword.trim()){
            setError("검색어를 입력 해주세요");
            return;
        } 
        if(loading) return;
        setLoading(true);
        setError("");
        setResults([]);

        try{
            // 카카오 장소 검색 요청 
            const places = await searchPlaces(keyword);

            // 검색 결과저장 
            setResults(places);
            if(places.length ===0){
                setError("현재 결과가 없습니다");
            }

        }catch (error){
            console.error("장소 검색 오류", error);
            setError("장소를 검색하지 못했어요. 다시 시도해 주세요.");
        }finally{
            setLoading(false);
        }
    }
    function handleSelect(place: PlaceLocation){
        setKeyword(place.name);
        onSelect(place);
        setResults([]);
        setError("");
    }

    return (
        <div className="place-search">
            {/* 장소 검색 입력 영역 */}
            <input type="text" value={keyword} placeholder={placeholder} onChange={(e)=> setKeyword(e.target.value)} 
            onKeyDown={
                (e) =>{ if(e.key === "Enter"){
                    e.preventDefault();
                    handleSearch();
                }}
            }
            />
            <button type="button" onClick={handleSearch} disabled={loading}>
                {loading ? "검색중 ... ":"검색"}
            </button>
            {/*장소 검색 결과 목록*/}
            {results.length> 0 && (
                <ul className="place-search-results">
                    {results.map((place, index)=> (
                        <li key={index}>
                            <button type="button" onClick={()=> handleSelect(place)}>
                                <strong>{place.name}</strong>
                                <strong>{place.address}</strong>
                            </button>
                        </li>
                    ) )}

                </ul>
            )}
            {/*장소 검색 오류 메세지*/}
            {error && (
                <p className="place-search-error">
                    {error}
                </p>
            )}
        </div>
    )

}

export default PlaceSearch;