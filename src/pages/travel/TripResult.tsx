import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Message } from "./AiChatSection";
import ItineraryMap from "./ItineraryMap";

type Days = NonNullable<NonNullable<Message["recommendation"]>["itinerary"]>;
type Stop = Days[number]["courses"][number];
type KakaoPlace = { id:string; x:string; y:string; place_name:string; address_name:string;
    road_address_name?:string; category_group_name?:string };
type TripResultProps = { msg:Message; busy:boolean; onRetry:()=>void };
const modes:Record<string,string> = {car:"자동차", transit:"대중교통", walk:"도보"};
// 기존 브라우저 찜 목록 형식과 키를 그대로 사용합니다.
const favoriteKey = (item: Stop) =>
    `${item.place}_${item.latitude}_${item.longitude}`;

function readFavorites(): string[] {
    const raw = localStorage.getItem("travelFavorites");
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((value): value is string => typeof value === "string");
}

function Favorite({stop}: {stop: Stop}) {
    const key = favoriteKey(stop);
    const [liked, setLiked] = useState(false);

    // 같은 장소가 여러 추천에 나와도 하트 표시를 함께 갱신합니다.
    useEffect(() => {
        const refresh = () => {
            try { setLiked(readFavorites().includes(key)); }
            catch { setLiked(false); }
        };
        refresh();
        window.addEventListener("mj-favorites", refresh);
        window.addEventListener("storage", refresh);
        return () => {
            window.removeEventListener("mj-favorites", refresh);
            window.removeEventListener("storage", refresh);
        };
    }, [key]);

    function toggleFavorite() {
        try {
            const saved = new Set(readFavorites());
            if (saved.has(key)) saved.delete(key);
            else saved.add(key);
            localStorage.setItem("travelFavorites", JSON.stringify([...saved]));
            window.dispatchEvent(new Event("mj-favorites"));
        } catch {
            alert("찜 목록을 저장할 수 없어요. 브라우저 저장 설정을 확인해 주세요.");
        }
    }

    return (
        <button type="button" className="mj-heart"
            aria-label={`${stop.place ?? "장소"} 찜`}
            aria-pressed={liked} onClick={toggleFavorite}>
            {liked ? "♥" : "♡"}
        </button>
    );
}

export default function TripResult({msg,busy,onRetry}:TripResultProps) {
    const navigate = useNavigate();
    const rec = msg.recommendation;
    // 일정은 복사본으로 수정하고 원본 추천은 다시 볼 수 있게 둡니다.
    const [days,setDays] = useState<Days>(() => rec?.itinerary ?? []);
    const [mapTab,setMapTab] = useState(false);
    const [active,setActive] = useState<{d:number;i:number;edit:boolean} | null>(null);
    // 상세보기와 검색 화면에서 하나의 dialog를 공유합니다.
    const [hits,setHits] = useState<KakaoPlace[]>([]);
    const [status,setStatus] = useState("");
    const dialog = useRef<HTMLDialogElement>(null);
    const seq = useRef(0);
    const stop = active && days[active.d]?.courses[active.i];
    const duration = msg.duration || days.length || 1;
    const changed = days !== rec?.itinerary;
    const summary = changed ? "장소를 변경했어요. 이동 경로와 방문 시간을 다시 확인해 주세요." : rec?.summary;
    const tags = [msg.companion,modes[msg.transport ?? ""] || msg.transport,msg.theme,
        msg.budget != null ? "예산 "+msg.budget.toLocaleString("ko-KR")+"원":""];
    // 선택한 날짜 d와 장소 순번 i를 기억하고 검색 상태를 비웁니다.
    function open(d:number,i:number,edit:boolean) {
        seq.current++;
        setActive({d,i,edit});
        setStatus("");
        setHits([]);
        dialog.current?.showModal();
    }
    // 새 검색을 시작한 뒤 도착한 이전 응답은 무시합니다.
    function search(query:string) {
        const current = ++seq.current;
        setHits([]);
        const services = (window as any).kakao?.maps?.services;
        if(!query.trim()) return setStatus("장소 이름을 입력해 주세요.");
        if(!services?.Places) return setStatus("카카오 지도 검색 서비스를 불러오지 못했어요.");
        setStatus("검색 중…");
        try {
            new services.Places().keywordSearch(query.trim(),(items:KakaoPlace[],code:string) => {
            if(current !== seq.current) return;
            if(code !== services.Status.OK) return setStatus(code===services.Status.ZERO_RESULT ?
                "검색 결과가 없어요." : "장소 검색에 실패했어요.");
            const valid = items.filter(h => h.x?.trim() && h.y?.trim() && Math.abs(+h.x) <= 180 && Math.abs(+h.y) <= 90);
            setHits(valid);
            setStatus(valid.length ? "선택하면 기존 방문 시간을 유지하고 장소만 바꿔요." : "좌표가 있는 장소가 없어요.");
            });
        } catch {
            setStatus("장소 검색을 시작하지 못했어요. 잠시 후 다시 시도해 주세요.");
        }
    }

    // 선택한 한 곳의 시간만 유지합니다. 이전 장소의 설명과 사진은 가져오지 않습니다.
    function replace(h:KakaoPlace) {
        if(!active || !stop) return;
        const next:Stop = {time:stop.time,place:h.place_name,address:h.road_address_name || h.address_name,
            category:h.category_group_name || "기타",longitude:+h.x,latitude:+h.y};
        setDays(days.map((day,d) => d!==active.d ? day : {...day,
            courses:day.courses.map((s,i) => i===active.i ? next : s)}));
        dialog.current?.close();
    }
    const title = changed ? "내가 수정한 여행 일정" : rec?.title || "맞춤 여행 일정";
    // 변경된 days를 지도와 TravelSave 양쪽에 전달합니다.
    function saveTrip() {
        navigate("/travel/TravelSave", {
            state: {
                travelData: {
                    ...rec, title, summary, itinerary: days,
                    transport: msg.transport, departure: msg.departure
                }
            }
        });
    }

    return( 
    <article className={"mj-trip"+(mapTab ? " show-map":"")}>
        <header className="mj-heading">
            <h3>{title} <small>{duration===1 ? "당일치기" : `${duration-1}박 ${duration}일`}</small></h3>
            <div>{[...new Set(tags.filter(Boolean))].map(t => <span key={t}>{t}</span>)}</div>
            {summary && <p>{summary}</p>}
        </header>
        <div className="mj-tabs" role="group" aria-label="보기 선택">
            <button type="button" aria-pressed={!mapTab} onClick={()=>setMapTab(false)}>일정</button>
            <button type="button" aria-pressed={mapTab} onClick={()=>setMapTab(true)}>지도</button>
        </div>
        <ItineraryMap itinerary={days} transport={msg.transport} departure={msg.departure}/>
        <div className="mj-days">
            {days.map((day,d) => <section key={d}>
                <h4>{day.day}일 차</h4>
                {!day.courses.length && <p>등록된 일정이 없어요.</p>}
                {day.courses.map((s,i) => <div className="mj-step" key={i}>
                    <b>{i+1}</b><time>{s.time}</time>
                    <div className="mj-card">
                        <div key={s.image_url || s.place} className="mj-photo">
                            {s.image_url && <img src={s.image_url} alt="" loading="lazy"
                                onError={e=>{e.currentTarget.hidden=true;}}/>}
                        </div>
                        <div className="mj-body">
                            <Favorite key={favoriteKey(s)} stop={s}/>
                            <time>{s.time}</time>
                            <h5>{s.place}</h5>
                            <p>{s.description || s.address || s.category}</p>
                            <div className="mj-card-actions"><button type="button" onClick={()=>open(d,i,false)}>상세보기</button>
                            <button type="button" onClick={()=>open(d,i,true)}>장소 변경</button></div>
                        </div>
                    </div>
                </div>)}
            </section>)}
        </div>
        <footer className="mj-actions">
            {changed && <button type="button" onClick={()=>setDays(rec?.itinerary ?? [])}>원래 일정</button>}
            <button type="button" disabled={busy} onClick={onRetry}>↻ 다시 추천</button>
            <button type="button" onClick={saveTrip}>일정 저장하기</button>
        </footer>
        <dialog className="mj-detail-dialog" ref={dialog} aria-label="여행 장소" onClose={()=>{seq.current++;setActive(null);}}>
            <button type="button" className="mj-close" onClick={()=>dialog.current?.close()}>닫기</button>
            {stop && active && <>
                <h3>{active.edit ? "장소 변경" : stop.place}</h3>
                {active.edit ? <>
                    <p>{stop.place} 대신 방문할 곳을 검색해 주세요.</p>
                    <form onSubmit={e=>{e.preventDefault();search(String(new FormData(e.currentTarget).get("q") || ""));}}>
                        <input onChange={()=>{seq.current++;setHits([]);setStatus("");}} name="q" aria-label="장소명" placeholder="지역과 장소 이름" required/>
                        <button>검색</button>
                    </form>
                    <p role="status">{status}</p>
                    {hits.map(h=><button type="button" className="mj-hit" key={h.id} onClick={()=>replace(h)}>
                        {h.place_name}<br/><small>{h.road_address_name || h.address_name}</small></button>)}
                </> : <>
                    {stop.image_url && (
                        <img className="ai-place-image" src={stop.image_url}
                            alt={stop.place ?? ""} onError={e=>{e.currentTarget.hidden=true;}}/>
                    )}
                    <p>{[stop.category,stop.time].filter(Boolean).join(" · ")}</p>
                    <p>{stop.address}</p><p>{stop.description}</p>
                    {stop.recommendation_reason && <div className="ai-place-reason"><strong>AI 추천 이유</strong><p>{stop.recommendation_reason}</p></div>}
                </>}
            </>}
        </dialog>
    </article>
    );
}
