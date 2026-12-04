import api from "../../axiosConfig";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import kakaoBtn from "../../assets/kakaologin.jpg";
import NaverBtn from "../../assets/Naverlogin.png";
import googleBtn from "../../assets/googleLoignBtn.png";
import "./Login.css" ;

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  // 서버 주소 통일
  const SERVER_URL = import.meta.env.VITE_API_URL;

  // 1. 소셜 로그인 성공 후 토큰, 권한, 이름 처리
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const role = params.get("role");
    const name = params.get("name");

    if (token) {
      localStorage.removeItem("userName");
      localStorage.removeItem("role");
      localStorage.setItem("accessToken", token); 
      
      if (role) {
        localStorage.setItem("role", role);
      }
      if (name) {
        localStorage.setItem("userName", name);
      }

      api.post("/api/member/mypage")
        .then((res) => {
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
    }
  }, []);

  // 2. 일반 로그인
  const login = async () => {
    try {
      const response = await fetch(`${SERVER_URL}/api/member/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) throw new Error("로그인 실패");

      const data = await response.json();
      

      localStorage.setItem("accessToken", data.token);

      if (data.name) localStorage.setItem("userName", data.name);
      if (data.role) localStorage.setItem("role", data.role);

      alert("로그인 성공!");
      navigate("/");
    } catch (error) {
      console.error(error);
      alert("로그인 중 오류가 발생했습니다.");
    }
  };

  // 3. 소셜 로그인 이동 함수들
  const kakaoLogin = () => { window.location.href = `${SERVER_URL}/auth/kakao`; };
  const naverLogin = () => { window.location.href = `${SERVER_URL}/oauth2/authorization/naver`; };
  const googleLogin = () => { window.location.href = `${SERVER_URL}/oauth2/authorization/google`; };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2 className="login-title">로그인</h2>
          <p className="login-subtitle">나만의 특별한 여행을 시작해요!</p>
          <div className="login-field">
            <label htmlFor="login-email">이메일</label>
            <input  id="login-email" type="email" placeholder="이메일" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="login-field">
            <label htmlFor="login-password">비밀 번호</label>
            <input id="login-password" type="password" placeholder="비밀번호" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button type="button" className="login-submit" onClick={login}>로그인</button>

      <div className="login-divider">
        <span>간편 로그인</span>
      </div>
      {/* 카카오 로그인 */}
      <button type="button" onClick={kakaoLogin} className="social-login-button">
        <img src={kakaoBtn} alt="카카오 로그인"  />
      </button>

      {/* 네이버 로그인 */}
        <button type="button" onClick={naverLogin} className="social-login-button">
          <img src={NaverBtn} alt="네이버 로그인"  />
        </button>
      {/* 구글 로그인 */}
        <button type="button" onClick={googleLogin} className="social-login-button">
          <img src={googleBtn} alt="구글 로그인" className="google-login-img" />
        </button>
      </div>
    </div>
  );
}

export default Login;