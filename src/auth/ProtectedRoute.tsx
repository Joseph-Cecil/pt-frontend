import { useAuth } from "./AuthProvider"
import { Navigate, Outlet, useLocation } from "react-router-dom";

const ProtectedRoute = () => {
const {isAuthenticated, user} = useAuth();
const location = useLocation();

if(!isAuthenticated){
    return <Navigate to="/" replace />
}

// Role-based access control
const path = location.pathname;
const userRole = user?.role;

// Admin pages - only superadmin can access
if (path.includes('/super-admin')) {
    if (userRole !== 'superadmin') {
        return <Navigate to="/" replace />
    }
}

// Delivery dashboard - only delivery personnel can access
if (path.includes('/delivery-dashboard')) {
    if (userRole !== 'delivery') {
        return <Navigate to="/" replace />
    }
}

// Shop management - only shop_owner can access
if (path.includes('/manage-shop')) {
    if (userRole !== 'shop_owner') {
        return <Navigate to="/" replace />
    }
}

// Handler dashboard - only handlers can access
if (path.includes('/handler-dashboard')) {
    if (userRole !== 'handler') {
        return <Navigate to="/" replace />
    }
}

return (<Outlet/>);
}

export default ProtectedRoute;