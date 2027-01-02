import { Flag } from "lucide-react";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Inquiry.css";
import "../../mobile/Inquiry.mobile.css";

function InquiryPage() {
    const navigate = useNavigate();
    // 1. API 서버 주소
    const API_URL = import.meta.env.VITE_API_URL;
    // 2. 문의 입력 상태
    const [inquiry , setInquiry] = useState({
        title :"",
        content: "",
        email: ""
    });
    // 3. 문의 전송 상태
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    // 4. 문의 입력값 변경 이벤트
    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const {name , value} = e.target;
        setInquiry((prev)=> ({
            ...prev, [name]: value,
        }))
    }
    // 5. 문의 전송 이벤트
    const handleSubmit = async(e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if(isSubmitting) return;

        setIsSubmitting(true);
        try{
            const response = await fetch(
                `${API_URL}/api/inquiry`,{
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(inquiry),
                }
            );
            if(response.ok){
                alert("문의가 정상적으로 접수되었습니다.");
                setInquiry({
                    title: "",
                    content: "",
                    email: ""
                })
            }else {
                alert("문의 접수에 실패 했습니다")
            }
        }catch(error){
            console.error("문의 전송 오류",error);
            alert("서버 연결에 실패했습니다");
        }finally{
            setIsSubmitting(false);
        }
    }
    return (
        <main className="inquiry-page">
            <div className="inquiry-container">
                {/* 6. 문의 페이지 상단 */}
                <button type="button" className="inquiry-back" onClick={()=> navigate("/support")}>
                    ← 고객센터
                </button>
                <section className="inquiry-heading">
                    <span className="inquiry-label">
                        고객지원
                    </span>
                    <h1>1:1 문의 하기</h1>
                    <p>
                        무작정 이용 중 궁금한 점이나
                        불편한 사항을 알려주세요.
                    </p>
                </section>
                {/* 7. 문의 폼 및 제목 입력 */}
                <form className="inquiry-form" onSubmit={handleSubmit}>
                    <div className="inquiry-field">
                        <label htmlFor="title">문의하기</label>
                        <input type="text" id="title" name="title" placeholder="문의 제목을 입력해 주세요." value={inquiry.title} onChange={handleChange} required/>
                    </div>
                    {/* 8. 답변받을 이메일 */}
                    <div className="inquiry-field">
                        <label htmlFor="email">답장받을 이메일</label>
                        <input type="email" id="email" name="email" placeholder="이메일 주소를 입력해 주세요" value={inquiry.email} onChange={handleChange} required/>
                        <p className="inquiry-help">입력하신 이메일로 답변을 보내드립니다.</p>
                    </div>
                    {/* 9. 문의 내용 입력 */}
                    <div className="inquiry-field">
                        <label htmlFor="content">문의 내용</label>
                        <textarea name="content" id="content" placeholder="궁금한 점이나 불편한 사항을 자세히 입력해 주세요." value={inquiry.content} onChange={handleChange} rows={8} maxLength={2000} required/>
                        <span className="inquiry-count">
                            {inquiry.content.length}/ 2000
                        </span>
                    </div>
                    <button type="button" className="inquiry-submit" disabled={isSubmitting}>
                        {isSubmitting ? "문의 접수 중... " : "문의 하기"}

                    </button>
                </form>

            </div>
        </main>
    );
}

export default InquiryPage;