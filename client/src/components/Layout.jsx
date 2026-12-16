import { Link, Outlet, useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext.jsx";

// Header shown on every logged-in page.
const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <>
      <header className="header">
        <div className="container header-inner">
          <Link to="/tickets" className="brand">
            Support Desk
          </Link>
          <nav className="row">
            <Link to="/tickets">Tickets</Link>
            {user.role === "admin" && <Link to="/users">Users</Link>}
          </nav>
          <div className="row header-user">
            <span>
              {user.fullName} <span className="badge">{user.role}</span>
            </span>
            <button className="secondary" onClick={handleLogout}>
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
};

export { Layout };
