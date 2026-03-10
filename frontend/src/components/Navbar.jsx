import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { clearSession } from '../features/auth/authSlice'

export default function Navbar() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const user = useAppSelector((s) => s.auth.user)
  const serverTotal = useAppSelector((s) => s.cart.serverCart?.total_items)
  const guestTotal = useAppSelector((s) => s.cart.guestItems?.reduce((a, i) => a + (i.quantity || 0), 0))

  const cartCount = user ? (serverTotal || 0) : (guestTotal || 0)

  const onLogout = () => {
    dispatch(clearSession())
    navigate('/')
  }

  const linkClass = ({ isActive }) =>
    `w-full flex items-center group-hover:justify-start justify-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 ${isActive
      ? 'bg-deep-espresso text-cream shadow-xl backdrop-blur-md scale-[1.02]'
      : 'text-deep-espresso/60 hover:text-deep-espresso hover:bg-cream/20'
    }`

  return (
    <nav className="fixed left-0 top-0 h-full w-20 flex flex-col items-center py-10 bg-cream/70 backdrop-blur-xl border-r border-cream/20 z-[60] group transition-all duration-500 hover:w-64">
      {/* Logo */}
      <Link to="/" className="flex flex-col items-center gap-4 mb-16 px-4">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-deep-espresso text-cream text-2xl shadow-2xl transition-all duration-500 group-hover:scale-110">
          🐮
        </div>
        <div className="hidden group-hover:block transition-all duration-500 opacity-0 group-hover:opacity-100 text-center">
          <div className="text-xl font-bold tracking-[0.2em] text-deep-espresso font-display uppercase">DairyFarm</div>
          <div className="text-[8px] text-deep-espresso/40 uppercase tracking-widest mt-1">Heritage Since 1926</div>
        </div>
      </Link>

      {/* Nav Links */}
      <div className="flex flex-col items-center group-hover:items-start w-full px-4 gap-4">
        <NavLink to="/" className={linkClass} end>
          <div className="flex items-center gap-4">
            <span className="text-xl">🏠</span>
            <span className="hidden group-hover:block transition-all duration-300">Home</span>
          </div>
        </NavLink>

        <NavLink to="/cart" className={linkClass}>
          <div className="flex items-center gap-4 relative">
            <span className="text-xl">🧺</span>
            <span className="absolute -top-2 -right-2 rounded-full bg-deep-espresso px-1.5 py-0.5 text-[8px] font-bold text-cream shadow group-hover:hidden">
              {cartCount}
            </span>
            <span className="hidden group-hover:flex items-center gap-2 transition-all duration-300">
              Cart
              <span className="rounded-full bg-deep-espresso px-2 py-0.5 text-[10px] font-bold text-cream shadow ml-auto">
                {cartCount}
              </span>
            </span>
          </div>
        </NavLink>

        {user ? (
          <>
            <NavLink to="/dashboard/orders" className={linkClass}>
              <div className="flex items-center gap-4">
                <span className="text-xl">📜</span>
                <span className="hidden group-hover:block transition-all duration-300">My Orders</span>
              </div>
            </NavLink>
            <div className="pt-4 w-full border-t border-deep-espresso/5 mt-4">
              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center justify-center group-hover:justify-start gap-4 px-4 py-3 rounded-2xl text-deep-espresso/60 hover:text-deep-espresso hover:bg-cream/20 transition-all duration-300"
              >
                <span className="text-xl">🚪</span>
                <span className="hidden group-hover:block transition-all duration-300 font-bold uppercase tracking-widest text-[10px]">Logout</span>
              </button>
            </div>
          </>
        ) : (
          <div className="pt-4 w-full border-t border-deep-espresso/5 mt-4 flex flex-col gap-4">
            <NavLink to="/login" className={linkClass}>
              <div className="flex items-center gap-4">
                <span className="text-xl">👤</span>
                <span className="hidden group-hover:block transition-all duration-300">Login</span>
              </div>
            </NavLink>
            <NavLink
              to="/signup"
              className="w-full flex items-center justify-center group-hover:justify-start gap-4 px-4 py-3 rounded-2xl bg-deep-espresso text-cream shadow-xl transition-all duration-300 hover:scale-[1.05]"
            >
              <span className="text-xl">✨</span>
              <span className="hidden group-hover:block transition-all duration-300 font-bold uppercase tracking-widest text-[10px]">Join Farm</span>
            </NavLink>
          </div>
        )}
      </div>
    </nav>
  )
}
