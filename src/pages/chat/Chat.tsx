import { useState } from "react";
import ChatRoom from "./ChatRoom";
import "./Chat.css";
import mumu from "../../assets/mumu (2).png";
import mungi from "../../assets/mungi.png";

function Chat(){
  const[character, setCharacter] = useState<"mumu"| "mungi"| null> (null);
  if(character){
    return (
      <ChatRoom character={character} onBack={()=> setCharacter(null)}/>
    )
  }
  return (
    <div className="chat-select-container">
      <h1>무무와 뭉이</h1>
      <p>오늘 누구와 이야기를 할까요?</p>
      <div className="character-list">
        <button className="character-card mumu" onClick={()=> setCharacter("mumu")}>
          <h2>무무</h2>
          <img src={mumu} alt="무무" className="character-image" />
          <p>오늘 하루 어땠나요</p>
          <span>마음 이야기하기</span>
        </button>
        <button className="character-card mungi" onClick={()=> setCharacter("mungi")}>
          <h2>뭉이</h2>
          <img src={mungi} alt="뭉이" className="character-image" />
          <p>어디로 떠나고 싶으세요</p>
          <span>여행 이야기하기</span>
        </button>

      </div>
    </div>
  )
}

export default Chat;