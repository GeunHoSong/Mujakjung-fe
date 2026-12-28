import "./ComingSoon.css";
import { useState, useEffect, useRef } from "react";
import { X } from "lucide-react";
import mumuMungi from "../../assets/mumu_mungi.png";

function ComingSoon(){
    // 모달창 
    const dialogRef = useRef<HTMLDialogElement>(null);
    // 오늘 하루 보지 않기 체크 상태
    const [hideToday, setHideToday] = useState(false);
    useEffect(()=> {
        const today  = new Date().toDateString();
        const hiddenDate = localStorage.getItem("betaHideDate");
        if(hiddenDate !== today){
            dialogRef.current?.showModal();
        }
    }, []);
    function handleClose(){
        if(hideToday){
            const today= new Date().toDateString();
            localStorage.setItem("betaHideDate", today);
        }
        dialogRef.current?.close();
    }
    return (

         <dialog
        ref={dialogRef}
        className="beta-modal"
        aria-labelledby="beta-title"
    >
        {/* 모달 닫기 버튼 */}
        <button
            type="button"
            className="beta-close"
            onClick={handleClose}
            aria-label="닫기"
        >
            <X size={24} />
        </button>
        {/* 무무와 뭉이 캐릭터 */}
        <img src={mumuMungi} alt="무무와 뭉이" className="beta-character" width={180}/>

        {/* 베타 서비스 안내 */}
        <h2 id="beta-title">무료 베타 서비스 안내</h2>

        <p>안녕하세요! 여행 친구 무무예요.</p>

        <p>
            현재 무작정은 무료 베타 서비스로 운영 중이에요.
        </p>

        <ul>
            <li>현재 국내 여행만 추천받을 수 있어요.</li>
            <li>일부 기능의 이용이 제한될 수 있어요.</li>
            <li>더 나은 서비스를 위해 개선하고 있어요.</li>
        </ul>

        {/* 오늘 하루 보지 않기 */}
        <label className="beta-checkbox">
            <input
                type="checkbox"
                checked={hideToday}
                onChange={(e) => setHideToday(e.target.checked)}
            />
            오늘 하루 보지 않기
        </label>

        {/* 여행 시작 버튼 */}
        <button
            type="button"
            className="beta-start"
            onClick={handleClose}
        >
            여행 시작하기
        </button>
    </dialog>
    )
}

export default ComingSoon;