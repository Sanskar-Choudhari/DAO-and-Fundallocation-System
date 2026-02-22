import { Navigate, Outlet } from "react-router-dom";

export const AuthGuard = ({ children }: { children: React.ReactNode }) => {
    const token = localStorage.getItem("cp_token");

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    return <>{children}</>;
};
