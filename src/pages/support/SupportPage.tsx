import { useNavigate } from "react-router-dom";
import "./Support.css";
import "../../mobile/Support.mobile.css";
function SupportPage() {
    const navigate = useNavigate();

    // 자주 찾는 질문 키워드
    const keywords = [
        "여행 추천",
        "서비스 이용",
        "회원가입",
        "로그인",
        "비밀번호",
        "회원 탈퇴",
        "오류 신고",
    ];

    // 키워드 클릭 시 FAQ 페이지 이동
    const handleKeyword = (keyword: string) => {
        navigate(
            `/support/faq?keyword=${encodeURIComponent(keyword)}`
        );
    };

    return (
        <main className="support-page">
            <div className="support-container">

                {/* 고객센터 제목 */}
                <section className="support-heading">
                    <span className="support-label">
                        고객센터
                    </span>

                    <h1>
                        무엇을 도와드릴까요?
                    </h1>

                    <p>
                        무작정 이용에 궁금한 점이 있으신가요?
                    </p>
                </section>

                {/* 자주 찾는 키워드 */}
                <section className="support-keywords">
                    <h2>자주 찾는 키워드</h2>

                    <div className="support-keyword-list">
                        {keywords.map((keyword) => (
                            <button
                                key={keyword}
                                type="button"
                                onClick={() =>
                                    handleKeyword(keyword)
                                }
                            >
                                {keyword}
                            </button>
                        ))}
                    </div>
                </section>

                {/* 고객지원 메뉴 */}
                <section className="support-menu">
                    <h2>고객 지원</h2>

                    <button
                        type="button"
                        className="support-menu-card"
                        onClick={() =>
                            navigate("/support/faq")
                        }
                    >
                        <div className="support-menu-icon">
                            ?
                        </div>

                        <div className="support-menu-text">
                            <h3>자주 묻는 질문</h3>
                            <p>
                                궁금한 내용을 빠르게 확인해 보세요.
                            </p>
                        </div>

                        <span className="support-arrow">
                            ›
                        </span>
                    </button>

                    <button
                        type="button"
                        className="support-menu-card"
                        onClick={() =>
                            navigate("/support/inquiry")
                        }
                    >
                        <div className="support-menu-icon">
                            ✉
                        </div>

                        <div className="support-menu-text">
                            <h3>1:1 문의하기</h3>
                            <p>
                                무작정에 직접 문의해 보세요.
                            </p>
                        </div>

                        <span className="support-arrow">
                            ›
                        </span>
                    </button>
                </section>
            </div>
        </main>
    );
}

export default SupportPage;