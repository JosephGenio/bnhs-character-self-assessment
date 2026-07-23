import { NavLink } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';

export function NavBar() {
  const { token, logout } = useAuth();
  if (!token) return null;

  return (
    <nav className="navbar">
      <strong>BNHS Assessment Admin</strong>
      <NavLink to="/" end>
        Dashboard
      </NavLink>
      <NavLink to="/submissions">Submissions</NavLink>
      <span className="spacer" />
      <button className="btn btn-secondary" onClick={logout}>
        Log out
      </button>
    </nav>
  );
}
