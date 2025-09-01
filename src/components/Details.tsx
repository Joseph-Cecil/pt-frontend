import { useNavigate } from "react-router-dom";

export default function Details() {
  const navigate = useNavigate();
  return (
    <>
     
     <span className="header-left"> <div className="mt-3 ml-3 mb-3">
        <svg onClick={() => navigate(-1)} xmlns="http://www.w3.org/2000/svg" style={{cursor: "pointer"}} fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" className="w-6 h-6">
  <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
</svg>

        </div> </span>
     <br/>
      
    </>
  )
}
