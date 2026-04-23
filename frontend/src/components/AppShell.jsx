import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const AppShell = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const isAuthPage = ["/login", "/register"].includes(location.pathname);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/">
          Student Grievance System
        </Link>
        {!isAuthPage && user ? (
          <nav className="nav">
            <Link to="/dashboard">Dashboard</Link>
            <button className="nav-button" type="button" onClick={handleLogout}>
              Logout
            </button>
          </nav>
        ) : null}
      </header>

      <main className="page">
        <Outlet />
      </main>
    </div>
  );
};

export default AppShell;
