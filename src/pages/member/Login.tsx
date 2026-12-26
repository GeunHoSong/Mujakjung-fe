
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import kakaoBtn from "../../assets/kakaologin.jpg";
import NaverBtn from "../../assets/Naverlogin.png";
import googleBtn from "../../assets/googleLoignBtn.png";

import "./Login.css";

function Login() {

  // 1. 일반 로그인 입력 상태 관리
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  // 2. 백엔드 서버 주소
  // 로컬 환경: localhost 백엔드 주소
  // 운영 환경: 동일 도메인 사용
  const SERVER_URL = import.meta.env.VITE_API_URL ?? "";

  /*
   * 3. 소셜 로그인 운영 정책
   *
   * 일반 로그인: 활성화
   * 카카오 로그인: 활성화
   * 네이버 로그인: 임시 비활성화
   * 구글 로그인: 임시 비활성화
   *
   * 비활성화 이유
   * ① URL을 통한 JWT 노출 위험 방지
   * ② 소셜 제공자 및 사용자 고유 ID 검증 필요
   * ③ 무료 베타 서비스 안정성 확보
   *
   * 추후 일회용 인증 코드 방식으로 개선하고
   * 보안 테스트 완료 후 다시 활성화할 예정
   *
   * 카카오 로그인은 KakaoCallback.tsx에서
   * 일회용 인증 코드 교환 방식으로 처리
   */

  // 4. 일반 로그인
  const login = async () => {

    // 이메일 및 비밀번호 입력 확인
    if (!email.trim() || !password) {
      alert("이메일과 비밀번호를 입력해 주세요.");
      return;
    }

    try {
      const response = await fetch(
        `${SERVER_URL}/api/member/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      // 로그인 응답 확인
      if (!response.ok) {
        throw new Error("로그인 실패");
      }

      const data = await response.json();

      // JWT 발급 여부 확인
      if (!data.token) {
        throw new Error("인증 토큰 발급 실패");
      }

      // 이전 사용자 정보 제거
      localStorage.removeItem("userName");
      localStorage.removeItem("role");

      // 인증 토큰 저장
      localStorage.setItem("accessToken", data.token);

      // 사용자 이름 저장
      if (data.name) {
        localStorage.setItem("userName", data.name);
      }

      // 사용자 권한 저장
      if (data.role) {
        localStorage.setItem("role", data.role);
      }

      alert("로그인 성공!");
      navigate("/");

    } catch (error) {
      console.error(error);
      alert("로그인 중 오류가 발생했습니다.");
    }
  };

  // 5. 카카오 로그인
  // OAuth state 및 일회용 인증 코드 방식 사용
  const kakaoLogin = () => {
    window.location.href = `${SERVER_URL}/auth/kakao`;
  };

  // 6. 네이버 로그인
  // 인증 보안 개선 완료 전까지 임시 비활성화
  const naverLogin = () => {
    alert("네이버 로그인은 서비스 준비 중입니다.");

    // 보안 개선 완료 후 다시 활성화
    // window.location.href =
    //   `${SERVER_URL}/oauth2/authorization/naver`;
  };

  // 7. 구글 로그인
  // 인증 보안 개선 완료 전까지 임시 비활성화
  const googleLogin = () => {
    alert("구글 로그인은 서비스 준비 중입니다.");

    // 보안 개선 완료 후 다시 활성화
    // window.location.href =
    //   `${SERVER_URL}/oauth2/authorization/google`;
  };

  // 8. 로그인 화면
  return (
    <div className="login-container">

      <div className="login-card">

        <h2 className="login-title">
          로그인
        </h2>

        <p className="login-subtitle">
          나만의 특별한 여행을 시작해요!
        </p>

        {/* 이메일 입력 */}
        <div className="login-field">

          <label htmlFor="login-email">
            이메일
          </label>

          <input
            id="login-email"
            type="email"
            placeholder="이메일"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

        </div>

        {/* 비밀번호 입력 */}
        <div className="login-field">

          <label htmlFor="login-password">
            비밀번호
          </label>

          <input
            id="login-password"
            type="password"
            placeholder="비밀번호"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

        </div>

        {/* 일반 로그인 버튼 */}
        <button
          type="button"
          className="login-submit"
          onClick={login}
        >
          로그인
        </button>

        {/* 간편 로그인 구분선 */}
        <div className="login-divider">
          <span>간편 로그인</span>
        </div>

        {/* 카카오 로그인: 정상 이용 가능 */}
        <button
          type="button"
          onClick={kakaoLogin}
          className="social-login-button"
        >
          <img
            src={kakaoBtn}
            alt="카카오 로그인"
          />
        </button>

        {/* 네이버 로그인: 베타 기간 준비 중 */}
        <button
          type="button"
          onClick={naverLogin}
          className="social-login-button"
          title="네이버 로그인 준비 중"
        >
          <img
            src={NaverBtn}
            alt="네이버 로그인 준비 중"
          />
        </button>

        {/* 구글 로그인: 베타 기간 준비 중 */}
        <button
          type="button"
          onClick={googleLogin}
          className="social-login-button"
          title="구글 로그인 준비 중"
        >
          <img
            src={googleBtn}
            alt="구글 로그인 준비 중"
            className="google-login-img"
          />
        </button>

      </div>
    </div>
  );
}

export default Login;
