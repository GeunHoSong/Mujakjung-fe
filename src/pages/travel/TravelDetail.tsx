import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
const API_URL = import.meta.env.VITE_API_URL;

function TravelDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [travel, setTravel] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // 로컬 스토리지에서 정보 가져오기
  const role = localStorage.getItem("role");
  const isAdmin = role === "ADMIN";

  const handleDelete = async () => {
    if (!window.confirm("정말 삭제 하시겠습니까?")) return;

    const token = localStorage.getItem("token");
    try {
      await axios.delete(`${API_URL}/api/admin/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("삭제 완료");
      navigate("/travel/list");
    } catch (err: any) {
      handleAuthError(err);
    }
  };
  

  // [수정 포인트] 인증 에러(401) 공통 처리 함수
  const handleAuthError = (err: any) => {
    if (err.response?.status === 401) {
      alert("로그인이 만료되었습니다. 다시 로그인해 주세요.");
      localStorage.clear();
      navigate("/login");
    } else {
      console.error("요청 실패:", err);
      alert("작업 중 오류가 발생했습니다.");
    }
  };
  // 장바구니 
  const handleAddToCart = async ()=> {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]")
    // 이미 담겨져 있는지 확인 
    const isAlreadyInCart=  cart.find((item: any)=> item.id === travel.id)
      if(isAlreadyInCart) {
        alert("이미 장바구니에 있는 상품입니다");
        return ;
      }
    // 새 상품 추가 
    const newItem = {
      id: travel.id,
      title: travel.title,
      price: travel.price || 0,
      imageUrl : travel.imageUrl,
    };
    cart.push(newItem);
    //다시 로컬 스토리지에 저장 
    localStorage.setItem("cart", JSON.stringify(cart));
    alert("장바구니에 담겼습니다");
  }
  const handleAddToWishlist = () => {
    const wishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");
    // 이미 짬했는지 확인 
    const isAlreadyWished = wishlist.find((item: any) => item.id === travel.id);
    if(isAlreadyWished){
      alert("이미 찜 한 상품 입니다 ");
      return ;
    }
  }

  useEffect(() => {
  const fetchDetail = async () => {
    // ID가 없거나 숫자가 아니면 요청하지 않기
    if (!id || !/^\d+$/.test(id)) {
      console.error("잘못된 여행 ID:", id);
      setTravel(null);
      setLoading(false);
      return;
    }

    const token = localStorage.getItem("accessToken");

    try {
      const response = await axios.get(
       `${API_URL}/api/travels/${id}`,
        {
          headers: token
            ? { Authorization: `Bearer ${token}` }
            : {}
        }
      );

      setTravel(response.data);
    } catch (error: any) {
      handleAuthError(error);
    } finally {
      setLoading(false);
    }
  };

  fetchDetail();
}, [id, navigate]);

  if (loading) return <div>힐링 정보를 불러오는 중...</div>;
  if (!travel) return <div>정보가 없습니다.</div>;

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <button onClick={() => navigate(-1)} style={{ marginBottom: '20px' }}>뒤로가기</button>

      <header>
        <h1>{travel.title}</h1>
        <p style={{ color: '#666' }}>📍 {travel.location}</p>
      </header>

      <div style={{ marginTop: '30px' }}>
        <img 
          // 서버에서 오는 전체 URL 경로일 확률이 높으니 확인해봐
          src={travel.imageUrl || "https://via.placeholder.com/800x400"} 
          alt={travel.title} 
          style={{ width: '100%', borderRadius: '15px' }} 
        />
      </div>

      <div style={{ marginTop: '20px', lineHeight: '1.6' }}>
        {travel.description}
      </div>

      <footer style={{ marginTop: '50px', borderTop: '1px solid #eee', paddingTop: '20px' }}>
        <h3>쉼 포인트</h3>
        <p>{travel.healingPoint}</p>
        {/*장바 구니 */}
        <div>
          <button onClick={handleAddToCart} style={{ padding: "10px 20px", cursor: "pointer"}}>장바구니 담기</button>
        </div>
        {/*찜하기  */}
        <div>
          <button onClick={handleAddToWishlist} style={{ padding: "10px 20px", cursor: "pointer"}}>찜하기</button>
        </div>

        {isAdmin && (
          <div style={{ marginTop: "30px", display: "flex", gap: "10px" }}>
            <button onClick={() => navigate(`/admin/update/${id}`)}>수정</button>
            <button 
              onClick={handleDelete} 
              style={{ backgroundColor: "#ff4d4f", color: "white", padding: "8px 16px", border: "none", borderRadius: "5px", cursor: "pointer" }}
            >
              삭제
            </button>
          </div>

        )}
      </footer>
    </div>
  );
}

export default TravelDetail;