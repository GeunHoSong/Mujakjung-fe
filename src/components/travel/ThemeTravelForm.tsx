import type React from "react";
import { useState , useEffect } from "react";
import type { ThemeLabels } from "../../types/theme";
import { getThemeLabels } from "../../services/themeService";
// 테마 여행 props 타입 
interface ThemeTravelFromProps{
    selectedTheme: string;
    setSelectedTheme: (theme: string) => void;

    // 세부 여행 키워드 
    selectedKeywords: string[];
    setSelectedKeywords: React.Dispatch<React.SetStateAction<string[]>>;
}


/* 3. 테마 여행 컴포넌트 */
function ThemeTravelFrom ({selectedTheme, setSelectedTheme, selectedKeywords, setSelectedKeywords}: ThemeTravelFromProps){
    const [themeLabels, setThemeLabels] = useState<ThemeLabels>({});
    useEffect(()=>{
        async function loadThemes() {
            try{
                // FastAPI 테마 데이터 요청
                const data  = await getThemeLabels();
                // 테마 데이터 상태 저장 
                setThemeLabels(data);
                console.log("테마 여행 목록", data);
            }catch (error){
                console.error("테마 여행 목록 조회 실패", error);
            }
        }
        loadThemes();
    },[])
    const handleThemeSelect = (theme: string) => {
        if(selectedTheme !== theme){
            setSelectedTheme(theme);
            setSelectedKeywords([]);
        }
    }

    const toggleKeyword = (keyword: string) => {
        setSelectedKeywords((prev)=> prev.includes(keyword) ? prev.filter((item)=> item !== keyword): [...prev, keyword])
    }
    const activeTheme = Object.values(themeLabels).find(
        (theme) => theme.name === selectedTheme
    )
    return (
        <div className="theme-list">
            <h3 className="theme-title">여행 테마 선택</h3>
            <p className="theme-description">
                원하는 여행 테마와 세부 키워드를 선택해 주세요.
            </p>
            {Object.entries(themeLabels).map(([code , theme])=> (
                <button type="button" key={code} onClick={()=> handleThemeSelect(theme.name)}
                    aria-pressed={selectedTheme === theme.name} className= {selectedTheme === theme.name ? "theme_button active" : "theme_button"}
                >
                    {theme.name}
                </button>
            ))}
            {activeTheme && (
                <div className="theme-keyword-list">
                    <h4>세부 여행 키워드</h4>
                    {activeTheme.keywords.map((keyword)=>(
                        <button type="button" key={keyword.code} onClick={()=> toggleKeyword(keyword.name)}
                            aria-pressed={selectedKeywords.includes(keyword.name)} className={selectedKeywords.includes(keyword.name)? "theme_button active": "theme_button"}
                            title={keyword.description}
                        >
                            {keyword.name}
                        </button>
                    ))}

                </div>
            )}
        </div>
    )
}

export default ThemeTravelFrom;