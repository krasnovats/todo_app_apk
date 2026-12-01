import { Routes, Route, Navigate } from "react-router-dom";
import { getRouteHome } from "@/shared/const/router";
import { Home } from "@/pages/Home";

const AppRoutes = () => (
  <Routes>
    {/* Редирект с корня */}
    <Route path="/" element={<Navigate to={getRouteHome()} replace />} />

    <Route path={getRouteHome()} element={<Home />} />
  </Routes>
);

export default AppRoutes;