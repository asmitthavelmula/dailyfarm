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
      ? 'bg-green-500 text-white shadow-lg shadow-green-100 scale-[1.02]'
      : 'text-slate-400 hover:text-slate-900 hover:bg-slate-50'
    }`

  return (
    <nav className="fixed left-0 top-0 h-full w-20 flex flex-col items-center py-10 bg-white/90 backdrop-blur-xl border-r border-slate-100 z-[60] group transition-all duration-500 hover:w-64">
      {/* Logo */}
      <Link to="/" className="flex flex-col items-center gap-4 mb-16 px-4">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-green-500 text-white text-2xl shadow-lg transition-all duration-500 group-hover:scale-110">
          🥛
        </div>
        <div className="hidden group-hover:block transition-all duration-500 opacity-0 group-hover:opacity-100 text-center">
          <div className="text-xl font-extrabold tracking-tight text-slate-900 uppercase">DairyFarm</div>
          <div className="text-[8px] text-green-600 font-bold uppercase tracking-widest mt-1">Fresh Farm-to-Home</div>
        </div>
      </Link>

      {/* Nav Links */}
      <div className="flex flex-col items-center group-hover:items-start w-full px-4 gap-4">
        <NavLink to="/" className={linkClass} end>
          <div className="flex items-center gap-4">
            <span className="text-xl">🏠</span>
            <span className="hidden group-hover:block transition-all duration-300 font-bold text-sm">Home</span>
          </div>
        </NavLink>

        <NavLink to="/cart" className={linkClass}>
          <div className="flex items-center gap-4 relative">
            <span className="text-xl">🧺</span>
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 rounded-full bg-blue-600 px-1.5 py-0.5 text-[8px] font-bold text-white shadow group-hover:hidden">
                {cartCount}
              </span>
            )}
            <span className="hidden group-hover:flex items-center gap-2 transition-all duration-300 font-bold text-sm leading-none">
              Cart
              <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white shadow ml-auto">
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
                <span className="hidden group-hover:block transition-all duration-300 font-bold text-sm">My Orders</span>
              </div>
            </NavLink>
            <div className="pt-4 w-full border-t border-slate-50 mt-4">
              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center justify-center group-hover:justify-start gap-4 px-4 py-3 rounded-2xl text-slate-400 hover:text-slate-900 transition-all duration-300"
              >
                <span className="text-xl">🚪</span>
                <span className="hidden group-hover:block transition-all duration-300 font-bold uppercase tracking-widest text-[10px]">Logout</span>
              </button>
            </div>
          </>
        ) : (
          <div className="pt-4 w-full border-t border-slate-50 mt-4 flex flex-col gap-4">
            <NavLink to="/login" className={linkClass}>
              <div className="flex items-center gap-4">
                <span className="text-xl">👤</span>
                <span className="hidden group-hover:block transition-all duration-300 font-bold text-sm">Login</span>
              </div>
            </NavLink>
            <NavLink
              to="/signup"
              className="w-full flex items-center justify-center group-hover:justify-start gap-4 px-4 py-3 rounded-2xl bg-slate-900 text-white shadow-xl transition-all duration-300 hover:scale-[1.02]"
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
