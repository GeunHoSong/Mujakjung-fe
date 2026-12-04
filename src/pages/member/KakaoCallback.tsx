import api from "../../axiosConfig";
import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
// 화살표 함수 대신 function 키워드를 사용했습니다.
function KakaoCallback(){
    const [searchParams]= useSearchParams();
    const navigate = useNavigate();

    useEffect(()=>{
        const token = searchParams.get("token");
        if(token){
            localStorage.removeItem("userName");
            localStorage.removeItem("role");
            localStorage.setItem("accessToken", token );
            api.post("/api/member/mypage")
                .then(res => {
                    if (res.data.nickname) {
                        localStorage.setItem("userName", res.data.nickname);
                    }
                })
                .catch(() => {
                    console.error("회원 정보 조회 실패");
                })
                .finally(() => {
                    window.location.replace("/");
                });
        }else{
            console.error("카카오 토큰을 찾을 수 없습니다");
            navigate("/login");
        }
    }, [searchParams , navigate])
    return (
        <div style={{textAlign: "center", marginTop: "100px"}}>
            <h3>카카오 로그인 처리 중입니다</h3>

        </div>
    )
}

export default KakaoCallback