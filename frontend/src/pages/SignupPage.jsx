import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../app/apiClient'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { setSession } from '../features/auth/authSlice'
import { clearGuestCart } from '../features/cart/cartSlice'

export default function SignupPage() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const guestItems = useAppSelector((s) => s.cart.guestItems)

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [password, setPassword] = useState('')
  const [password_confirm, setPasswordConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showWelcome, setShowWelcome] = useState(false)

  const syncGuestCart = async () => {
    try {
      for (const item of guestItems) {
        // Only sync if product_id is a valid integer (real DB ID)
        const pid = parseInt(item.product_id, 10)
        if (!isNaN(pid) && pid > 0) {
          await api.post('/api/cart/add/', {
            product_id: pid,
            quantity: item.quantity,
            plan_type: item.plan_type,
          })
        }
      }
    } catch (err) {
      console.error('Failed to sync some guest cart items:', err)
    } finally {
      dispatch(clearGuestCart())
    }
  }


  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await api.post('/api/auth/register/', {
        username,
        email,
        phone_number: phoneNumber,
        password,
        password_confirm,
      })
      dispatch(setSession(res.data))

      if (guestItems?.length) {
        await syncGuestCart()
      }

      setShowWelcome(true)
      setTimeout(() => {
        navigate('/', { replace: true })
      }, 2000)
    } catch (err) {
      const data = err?.response?.data
      let msg = 'Signup failed. Please try again.'

      if (!err?.response) {
        // No response = network error / backend is down
        msg = 'Cannot connect to server. Make sure the backend is running on port 8000.'
      } else if (typeof data === 'object' && data !== null) {
        const firstKey = Object.keys(data)[0]
        const firstVal = data[firstKey]
        if (firstKey === 'non_field_errors' || firstKey === 'detail') {
          msg = Array.isArray(firstVal) ? firstVal[0] : String(firstVal)
        } else {
          const valMsg = Array.isArray(firstVal) ? firstVal[0] : String(firstVal)
          msg = `${firstKey}: ${valMsg}`
        }
      } else if (typeof data === 'string') {
        msg = data
      }

      setError(msg)
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-[90vh] items-center justify-center py-10 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-[40px] overflow-hidden shadow-2xl shadow-green-100 border border-slate-100 relative">
          <div className="absolute top-0 right-0 w-40 h-40 bg-blue-50 rounded-full blur-3xl -z-10 -mr-20 -mt-20" />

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
                Starting your fresh journey...
              </p>
            </div>
          ) : (
            <div className="p-10">
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-green-50 rounded-2xl mb-6 shadow-sm border border-green-100">
                  <span className="text-3xl">🌱</span>
                </div>
                <h1 className="text-3xl font-extrabold text-slate-900 leading-tight">Join Our Farm</h1>
                <p className="mt-2 text-sm text-slate-500">Pure Heritage, Freshly Delivered Daily</p>
              </div>

              <form onSubmit={onSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Username</label>
                    <input value={username} onChange={(e) => setUsername(e.target.value)} required placeholder="milkman123" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:border-green-500 focus:outline-none transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Phone</label>
                    <input value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} type="tel" required placeholder="1234567890" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:border-green-500 focus:outline-none transition-all" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Email address</label>
                  <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required placeholder="you@farm.com" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:border-green-500 focus:outline-none transition-all" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Password</label>
                    <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required placeholder="••••••••" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:border-green-500 focus:outline-none transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Confirm</label>
                    <input value={password_confirm} onChange={(e) => setPasswordConfirm(e.target.value)} type="password" required placeholder="••••••••" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:border-green-500 focus:outline-none transition-all" />
                  </div>
                </div>

                {error && (
                  <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl">
                    <p className="text-[10px] font-bold text-rose-600 uppercase tracking-widest">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-green-500 text-white rounded-xl text-sm font-extrabold tracking-wide transition-all duration-300 hover:bg-green-600 shadow-lg shadow-green-100 active:scale-95 disabled:opacity-50 mt-2"
                >
                  {loading ? 'Sowing Seeds...' : 'REGISTER FOR FRESHNESS'}
                </button>
              </form>

              <div className="mt-8 pt-8 border-t border-slate-50 text-center">
                <p className="text-xs text-slate-500 font-medium">
                  Already have an account?{' '}
                  <Link to="/login" className="font-extrabold text-slate-900 hover:underline">
                    Sign In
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
