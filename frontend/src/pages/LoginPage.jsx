import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../app/apiClient'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { setSession } from '../features/auth/authSlice'
import { clearGuestCart } from '../features/cart/cartSlice'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useAppDispatch()
  const guestItems = useAppSelector((s) => s.cart.guestItems)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showWelcome, setShowWelcome] = useState(false)

  const syncGuestCart = async () => {
    for (const item of guestItems) {
      await api.post('/api/cart/add/', {
        product_id: item.product_id,
        quantity: item.quantity,
        plan_type: item.plan_type,
      })
    }
    dispatch(clearGuestCart())
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await api.post('/api/auth/login/', { email, password })
      dispatch(setSession(res.data))

      if (guestItems?.length) {
        await syncGuestCart()
      }

      setShowWelcome(true)
      setTimeout(() => {
        const from = location.state?.from?.pathname
        navigate(from || '/', { replace: true })
      }, 2000)
    } catch (err) {
      setError(err?.response?.data?.error || 'Login failed')
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-[85vh] items-center justify-center py-10 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-[32px] overflow-hidden shadow-2xl shadow-green-100 border border-slate-100 relative">
          {/* Decorative background element */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-50 rounded-full blur-3xl -z-10 -mr-16 -mt-16" />

          {showWelcome ? (
            <div className="p-12 flex flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-700">
              <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mb-8 relative">
                <span className="text-6xl">👨‍🌾</span>
                <div className="absolute inset-0 bg-green-500/10 rounded-full animate-ping" />
              </div>
              <h1 className="text-3xl font-extrabold text-slate-900 leading-tight">
                Officially Welcome <br /> to the Farm!
              </h1>
              <p className="mt-4 text-xs font-bold text-green-600 uppercase tracking-widest">
                Glad to have you back, Milkman!
              </p>
            </div>
          ) : (
            <div className="p-10">
              <div className="text-center mb-10">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-50 rounded-2xl mb-6 shadow-sm border border-blue-100">
                  <span className="text-3xl">🥛</span>
                </div>
                <h1 className="text-3xl font-extrabold text-slate-900">Welcome Back</h1>
                <p className="mt-2 text-sm text-slate-500">Sign in to handle your fresh morning orders</p>
              </div>

              <form onSubmit={onSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">
                    Email address
                  </label>
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    type="email"
                    required
                    placeholder="milkman@farm.com"
                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">
                    Password
                  </label>
                  <input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    type="password"
                    required
                    placeholder="••••••••"
                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all"
                  />
                </div>

                {error && (
                  <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl">
                    <p className="text-xs font-bold text-rose-600 uppercase tracking-wide">
                      {error}
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-slate-900 text-white rounded-xl text-sm font-bold tracking-wide transition-all duration-300 hover:bg-slate-800 shadow-lg active:scale-95 disabled:opacity-50"
                >
                  {loading ? 'Verifying...' : 'Sign In To Farm'}
                </button>
              </form>

              <div className="mt-10 pt-8 border-t border-slate-100 text-center">
                <p className="text-xs text-slate-500">
                  New to our farm?{' '}
                  <Link to="/signup" className="font-bold text-green-600 hover:underline">
                    Join the Family
                  </Link>
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
