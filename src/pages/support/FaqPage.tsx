import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FAQ_DATA } from "./faqData";
import { FAQ_KEYWORDS } from "./faqKeywords";
import "./Faq.css";
import "../../mobile/Faq.mobile.css";


function FaqPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    // 1. 검색어 상태
    const [keyword, setKeyword] = useState(
        searchParams.get("keyword") || ""
    );

    // 2. 대분류 선택 상태
    const [category, setCategory] =
        useState<string>("all");

    // 3. 세부 키워드 선택 상태
    const [selectedKeyword, setSelectedKeyword] =
        useState<string>("");

    // 4. FAQ 아코디언 상태
    const [openFaqId, setOpenFaqId] =
        useState<number | null>(null);

    // 5. 선택한 대분류 데이터 찾기
    const selectedCategory = FAQ_KEYWORDS.find(
        (item) => item.id === category
    );

    // 6. 선택한 대분류의 세부 키워드 추출
    const subKeywords = selectedCategory?.keywords || [];

    // 7. 대분류 선택 이벤트
    const handleCategory = (categoryId: string) => {
        setCategory(categoryId);
        setSelectedKeyword("");
        setKeyword("");
        setOpenFaqId(null);
    };

    // 8. 세부 키워드 선택 이벤트
    const handleKeyword = (value: string) => {
        setSelectedKeyword(value);
        setKeyword("");
        setOpenFaqId(null);
    };

    // 9. FAQ 검색 및 필터링
    const filteredFaqList = FAQ_DATA.filter((item) => {
        const search = keyword.trim().toLowerCase();

        // 대분류 일치 여부
        const matchesCategory =
            category === "all" ||
            item.categoryId === category;

        // 세부 키워드 일치 여부
        const matchesKeyword =
            selectedKeyword === "" ||
            item.keywords.includes(selectedKeyword);

        // 검색어 일치 여부
        const matchesSearch =
            item.q.toLowerCase().includes(search) ||
            item.a.toLowerCase().includes(search) ||
            item.keywords.some((value) =>
                value.toLowerCase().includes(search)
            );

        return (
            matchesCategory &&
            matchesKeyword &&
            matchesSearch
        );
    });

    // 10. FAQ 아코디언 열기 및 닫기
    const handleToggleFaq = (id: number) => {
        setOpenFaqId((prev) =>
            prev === id ? null : id
        );
    };

    return (
        <main className="faq-page">
            <div className="faq-container">

                {/* 11. 고객센터 돌아가기 */}
                <button
                    type="button"
                    className="faq-back"
                    onClick={() => navigate("/support")}
                >
                    ← 고객센터
                </button>

                {/* 12. FAQ 상단 제목 */}
                <section className="faq-heading">
                    <h1>자주 묻는 질문</h1>
                    <p>무엇이 궁금하신가요?</p>
                </section>

                {/* 13. 검색창 */}
                <div className="faq-search">
                    <input
                        type="text"
                        placeholder="궁금한 내용을 검색해 주세요."
                        value={keyword}
                        onChange={(e) => {
                            setKeyword(e.target.value);
                            setOpenFaqId(null);
                        }}
                    />
                </div>

                {/* 14. 대분류 버튼 */}
                <section className="faq-categories">
                    <button
                        type="button"
                        className={
                            category === "all" ? "active" : ""
                        }
                        onClick={() => handleCategory("all")}
                    >
                        전체
                    </button>

                    {FAQ_KEYWORDS.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            className={
                                category === item.id
                                    ? "active"
                                    : ""
                            }
                            onClick={() => handleCategory(item.id)}
                        >
                            {item.label}
                        </button>
                    ))}
                </section>

                {/* 15. 세부 키워드 버튼 */}
                {subKeywords.length > 0 && (
                    <section className="faq-keywords">
                        <h3>세부 키워드</h3>

                        <div className="faq-keyword-list">
                            {subKeywords.map((item) => (
                                <button
                                    key={item}
                                    type="button"
                                    className={
                                        selectedKeyword === item
                                            ? "active"
                                            : ""
                                    }
                                    onClick={() => handleKeyword(item)}
                                >
                                    {item}
                                </button>
                            ))}
                        </div>
                    </section>
                )}

                {/* 16. 질문 및 답변 목록 */}
                <section className="faq-list">
                    {filteredFaqList.map((item) => (
                        <div
                            className="faq-item"
                            key={item.id}
                        >
                            <button
                                type="button"
                                className="faq-question"
                                onClick={() => handleToggleFaq(item.id)}
                                aria-expanded={openFaqId === item.id}
                            >
                                <span>{item.q}</span>

                                <span>
                                    {openFaqId === item.id
                                        ? "−"
                                        : "+"}
                                </span>
                            </button>

                            {openFaqId === item.id && (
                                <div className="faq-answer">
                                    <p>{item.a}</p>
                                </div>
                            )}
                        </div>
                    ))}
                </section>
                {/* 17. 검색 결과 없음 안내 */}
                {filteredFaqList.length === 0 && (
                    <div className="faq-empty">
                        <h3>검색 결과없어요</h3>
                        <p>
                            다른 키워드로 걺색 하거나 
                            1:1 문의를 이용해 주세요.
                        </p>
                    </div>
                )}
                {/* 18. 1:1 문의 연결 */}
                <section className="faq-inquiry"> 
                    <h3>원하는 답변을 찾지 못하셨나요?</h3>
                    <p>무작정에 직접 문의 해주세요</p>
                    <button type="button" onClick={()=> navigate("/support/inquiry")}>
                        1:1  문의 하기
                    </button>
                </section>

            </div>
        </main>
    );
}

export default FaqPage;