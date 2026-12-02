import axios from "axios";
import React, {useEffect, useState} from "react";
import { useNavigate } from "react-router-dom";
const API_URL = import.meta.env.VITE_API_URL;


interface TravelData {
    id: number;
    title: string;
    context: string;
    location: string;
    price: string;
}

function AdminList(){
    const  [places, setPlaces] = useState<TravelData[]>([]);
    const navigate= useNavigate();


    // 서버에 데이터 불러 오기
    const fetchPlaces =()=> {
       axios.get(`${API_URL}/api/travels`).then((res)=> setPlaces(res.data)).catch((err)=> console.error("데이터 로딩 실패", err));
    }    

    useEffect(()=>{
        fetchPlaces()
    }, []);

    const handleDelete = (id: number)=> {
        if(!confirm("정말 삭제 하겠습니까??")) return;

        axios.delete(`${API_URL}/api/admin/delete/${id}`).then(()=> {
            fetchPlaces()// 삭제 후 목록 새로 고침 

        })
        .catch(()=> alert("삭제 실패"));
    };

    return (
        <div style={{padding: "20px"}}>
            <table>
                <tr style={{borderBottom: "12px solid #ddd"}}>
                    <th>번호</th>
                    <th>제목</th>
                    <th>내용</th>
                    <th>위치</th>
                    <th>가격</th>
                    <th>관리</th>
                </tr>
            </table>
            <tbody>
                {places.map((place)=>(
                    <tr key={place.id} style={{borderBottom: "1px solid #ddd"}}>
                        <td>{place.id}</td>
                        <td>{place.title}</td>
                        <td>{place.context}</td>
                        <td>{place.location}</td>
                        <td>{place.price}</td>
                        <td>
                            <button onClick={() => navigate(`/admin/update/${place.id}`)}>수정</button>
                            <button onClick={()=> handleDelete(place.id)}>삭제</button>
                        </td>z
                    </tr>
                ))}
            </tbody>
        </div>
    )

}

export default AdminList;