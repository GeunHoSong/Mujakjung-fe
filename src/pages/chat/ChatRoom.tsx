interface ChatRoomProps {
  character: "mumu" | "mungi";
  onBack: () => void;
}

export default function ChatRoom({
  character,
  onBack,
}: ChatRoomProps) {
  return (
    <div>
      <button onClick={onBack}>뒤로가기</button>
      <h2>{character === "mumu" ? "무무" : "뭉이"}</h2>
    </div>
  );
}