import { Link, NavLink } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

const linkStyle = 'cursor-pointer rounded-md px-3 py-1.5 font-medium no-underline';
const navLink = ({ isActive }) => `${linkStyle} ${isActive ? 'bg-teal-tint text-teal-dark' : 'text-ink hover:bg-paper'}`;

export default function Header() {
  const { user, logout } = useAuth();
  const { count } = useCart();

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface">
      <div className="wrap flex min-h-16 items-center justify-between gap-4 max-sm:flex-wrap max-sm:py-2">
        <Link
          to="/"
          className="font-display text-[1.6rem] font-bold tracking-[-0.02em] text-ink no-underline after:ml-[3px] after:inline-block after:size-2 after:rounded-[2px] after:bg-teal after:content-['']"
        >
          Parcel
        </Link>
        <nav className="flex flex-wrap items-center gap-1" aria-label="Main">
          <NavLink to="/" className={navLink}>Shop</NavLink>
          {user && <NavLink to="/orders" className={navLink}>My orders</NavLink>}
          <NavLink to="/cart" className={navLink}>
            Cart
            {count > 0 && (
              <span className="ml-1 inline-grid h-5.5 min-w-5.5 place-items-center rounded-full bg-teal px-1.5 text-xs font-bold text-white">
                {count}
              </span>
            )}
          </NavLink>
          {user ? (
            <>
              <span className="px-2 text-[0.9rem] text-muted">Hi, {user.name.split(' ')[0]}</span>
              <button type="button" onClick={logout} className={`${linkStyle} text-ink hover:bg-paper`}>Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navLink}>Log in</NavLink>
              <NavLink to="/register" className={navLink}>Create account</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
