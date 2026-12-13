import { Link, NavLink, Outlet } from 'react-router';
import { useAuth } from '../auth.tsx';

export default function Layout() {
  const { user, signOut } = useAuth();
  return (
    <>
      <a className="skip-link" href="#contenu">Aller au contenu</a>
      <header className="site-header">
        <Link to="/" className="logo">Campus<strong>Prêt</strong></Link>
        <nav aria-label="Navigation principale">
          <ul>
            <li><NavLink to="/" end>Objets</NavLink></li>
            <li><NavLink to="/loans">Mes prêts</NavLink></li>
            <li>
              {user ? (
                <button type="button" className="link" onClick={signOut}>
                  Déconnexion ({user.name})
                </button>
              ) : (
                <NavLink to="/login">Connexion</NavLink>
              )}
            </li>
          </ul>
        </nav>
      </header>
      <main id="contenu" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="site-footer">CampusPrêt : bibliothèque universitaire</footer>
    </>
  );
}
