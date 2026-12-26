import api from "../../axiosConfig";
import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

function KakaoCallback() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    // 중복 인증 코드 교환 방지
    const requested = useRef(false);

    useEffect(() => {
        if (requested.current) return;
        requested.current = true;

        const code = searchParams.get("code");

        if (!code) {
            console.error("카카오 인증 코드가 없습니다.");
            navigate("/login", { replace: true });
            return;
        }

        // URL에서 일회용 인증 코드 제거
        window.history.replaceState(
            null,
            "",
            window.location.pathname
        );

        // 일회용 인증 코드를 JWT로 교환
        api.post(
            "/auth/kakao/exchange",
            { code },
            { withCredentials: true }
        )
            .then(async (res) => {
                const token = res.data.token;

                if (!token) {
                    throw new Error("JWT 발급 실패");
                }

                localStorage.removeItem("userName");
                localStorage.removeItem("role");
                localStorage.setItem("accessToken", token);

                try {
                    const memberRes = await api.post(
                        "/api/member/mypage"
                    );

                    if (memberRes.data.nickname) {
                        localStorage.setItem(
                            "userName",
                            memberRes.data.nickname
                        );
                    }
                } catch {
                    console.error("회원 정보 조회 실패");
                }

                window.location.replace("/");
            })
            .catch(() => {
                console.error("카카오 로그인 실패");
                navigate("/login", { replace: true });
            });

    }, [searchParams, navigate]);

    return (
        <div style={{
            textAlign: "center",
            marginTop: "100px"
        }}>
            <h3>카카오 로그인 처리 중입니다</h3>
        </div>
    );
}

export default KakaoCallback;