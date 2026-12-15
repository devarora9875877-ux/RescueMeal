import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar/Navbar";
import Footer from "../components/Footer/Footer";
import "./MainLayout.css";

function MainLayout() {
  const { pathname } = useLocation();

  return (
    <>
      <div className="main-layout">
        <header className="layout-header">
          <Navbar key={pathname} />
        </header>
        <Outlet />
      </div>
      <Footer />
    </>
  );
}

export default MainLayout;
