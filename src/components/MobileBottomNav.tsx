import { NavLink } from "react-router-dom";
import "../mobile/MobileBottomNav.css";

function MobileBottomNav(){

    //로그인 여부 확인 
    const token = localStorage.getItem("accessToken");

    return (
        <nav className="mobile-bottom-nav" aria-label="하단 메뉴">
            <NavLink to="/" end className="bottom-nav-item">
                <span>홈</span>
            </NavLink>
            {/* AI 상담 */}
            <NavLink to="/chat" className="bottom-nav-item">
                <span>무무와 뭉이</span>
            </NavLink>
            {/* 로그인 여부에 따른 메뉴 */}
            {token? (
                <>
                    {/*내 일정*/}
                    <NavLink to="/mypage/travel" className="bottom-nav-item">
                        <span>내 일정</span>
                    </NavLink>
                    {/*마이페이지*/}
                    <NavLink to="/mypage" end className="bottom-nav-item" >
                        <span>마이페이지</span>
                    </NavLink>
                </>
            ):(
                <NavLink to="/login" className="bottom-nav-item">
                    <span>로그인</span>
                </NavLink>

            )}
        </nav>
    )
}
export default MobileBottomNav;