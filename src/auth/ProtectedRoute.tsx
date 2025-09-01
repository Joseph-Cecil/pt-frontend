import { useAuth } from "./AuthProvider"
import { Navigate, Outlet } from "react-router-dom";

const ProtectedRoute = () => {
const {isAuthenticated} = useAuth();

if(isAuthenticated){
    return (<Outlet/>);
}

return <Navigate to="/" replace />
}

export default ProtectedRoute;