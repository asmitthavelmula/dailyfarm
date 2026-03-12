import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../app/apiClient'
import OrderSuccessAnimation from '../components/OrderSuccessAnimation'

export default function CheckoutPage() {
  const navigate = useNavigate()

  const [cart, setCart] = useState(null)
  const [addresses, setAddresses] = useState([])
  const [selectedAddressId, setSelectedAddressId] = useState('')

  const [form, setForm] = useState({
    full_name: '',
    phone_number: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    pincode: '',
  })

  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [loading, setLoading] = useState(true)
  const [paying, setPaying] = useState(false)
  const [error, setError] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('online')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const [cartRes, addrRes] = await Promise.all([api.get('/api/cart/'), api.get('/api/addresses/')])
      setCart(cartRes.data)
      const addrData = Array.isArray(addrRes.data) ? addrRes.data : addrRes.data?.results || []
      setAddresses(addrData)
      if (addrData.length) setSelectedAddressId(String(addrData[0].id))
    } catch (e) {
      setError('Failed to load checkout')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const createAddress = async () => {
    const res = await api.post('/api/addresses/create/', {
      address_line: `${form.address_line1}${form.address_line2 ? `, ${form.address_line2}` : ''}`,
      city: form.city,
      state: form.state,
      pincode: form.pincode,
      is_default: true,
    })
    const created = res.data
    const next = [created, ...addresses]
    setAddresses(next)
    setSelectedAddressId(String(created.id))
    return created
  }

  const formatAddress = (a) => {
    if (!a) return ''
    const line = a.address_line || ''
    const city = a.city || ''
    const state = a.state || ''
    const pin = a.pincode || ''
    return `${line}, ${city}, ${state} - ${pin}`.trim()
  }

  const startPayment = async () => {
    setError('')
    try {
      const cartRes = await api.get('/api/cart/')
      setCart(cartRes.data)
      if (!cartRes.data?.items?.length) {
        setError('Cart is empty')
        return
      }
    } catch (e) {
      setError('Failed to load cart')
      return
    }

    if (!selectedAddressId && (!form.address_line1 || !form.city || !form.pincode)) {
      setError('Select an address or add a new one')
      return
    }

    if (paymentMethod === 'cod') {
      doPayment(true, 'cash_on_delivery')
    } else {
      setShowPaymentModal(true)
    }
  }

  const doPayment = async (success, method = 'online') => {
    setPaying(true)
    setError('')

    try {
      let addrId = selectedAddressId
      if (!addrId) {
        const created = await createAddress()
        addrId = String(created.id)
      }

      const selectedAddress = addresses.find((a) => String(a.id) === String(addrId))
      const shippingAddressText = selectedAddress
        ? formatAddress(selectedAddress)
        : `${form.address_line1}${form.address_line2 ? `, ${form.address_line2}` : ''}, ${form.city}, ${form.state} - ${form.pincode}`

      const orderRes = await api.post('/api/orders/create/', {
        shipping_address: shippingAddressText,
      })
      const order = orderRes.data

      const paymentRes = await api.post('/api/payments/create/', {
        order_id: order?.id,
        payment_method: method,
      })

      if (method === 'online') {
        await api.post('/api/payments/verify/', {
          payment_id: paymentRes.data?.id,
          transaction_id: paymentRes.data?.transaction_id,
          status: success ? 'completed' : 'failed',
        })
      }

      setShowPaymentModal(false)
      if (success || method === 'cod') {
        setShowSuccess(true)
      } else {
        navigate('/dashboard/orders')
      }
    } catch (e) {
      setError('Payment flow failed (backend may require different payload).')
    } finally {
      setShowPaymentModal(false)
      setPaying(false)
    }
  }

  if (showSuccess) {
    return <OrderSuccessAnimation onComplete={() => navigate('/dashboard/orders')} />
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-green-200 border-t-green-600" />
      </div>
    )
  }

  return (
    <div className="space-y-8 py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex items-center gap-6">
        <button
          onClick={() => window.history.back()}
          className="w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:shadow-lg transition-all"
        >
          ←
        </button>
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Checkout</h1>
          <p className="mt-0.5 text-sm text-slate-500">Secure your heritage delivery</p>
        </div>
      </div>

      <div className="card overflow-hidden mt-8">
        {/* Previous Header was partially redundant, cleaning up */}
        <div className="card-header border-none pb-0">
          {error ? (
            <p className="rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-600">{error}</p>
          ) : null}
        </div>

        <div className="card-body">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">

            {/* ── Address ── */}
            <div>
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 mb-3">
                📍 Delivery Address
              </h2>

              {addresses.length ? (
                <div className="space-y-2">
                  {addresses.map((a) => (
                    <label
                      key={a.id}
                      className={`flex cursor-pointer gap-3 rounded-2xl border-2 p-4 text-sm transition-all duration-200 ${String(selectedAddressId) === String(a.id)
                        ? 'border-green-400 bg-green-50'
                        : 'border-slate-200 bg-white hover:border-green-200 hover:bg-green-50/40'
                        }`}
                    >
                      <input
                        type="radio"
                        name="addr"
                        value={a.id}
                        checked={String(selectedAddressId) === String(a.id)}
                        onChange={(e) => setSelectedAddressId(e.target.value)}
                        className="mt-0.5 accent-green-600"
                      />
                      <div>
                        <div className="font-bold text-slate-900">{a.full_name || 'Address'}</div>
                        <div className="text-slate-600 mt-0.5">
                          {a.address_line1} {a.address_line2}
                        </div>
                        <div className="text-slate-600">
                          {a.city}, {a.state} — {a.pincode}
                        </div>
                      </div>
                    </label>
                  ))}

                  <button
                    type="button"
                    onClick={() => setSelectedAddressId('')}
                    className="btn-secondary mt-2"
                  >
                    + Add a new address
                  </button>
                </div>
              ) : (
                <p className="text-sm text-slate-500 mb-3">No saved addresses. Add one below.</p>
              )}

              {!selectedAddressId ? (
                <div className="mt-4 grid grid-cols-1 gap-3">
                  <input placeholder="Full name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="input" />
                  <input placeholder="Phone number" value={form.phone_number} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} className="input" />
                  <input placeholder="Address line 1" value={form.address_line1} onChange={(e) => setForm({ ...form, address_line1: e.target.value })} className="input" />
                  <input placeholder="Address line 2 (optional)" value={form.address_line2} onChange={(e) => setForm({ ...form, address_line2: e.target.value })} className="input" />
                  <div className="grid grid-cols-2 gap-3">
                    <input placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="input" />
                    <input placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="input" />
                  </div>
                  <input placeholder="Pincode" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} className="input" />
                </div>
              ) : null}
            </div>

            {/* ── Order Summary ── */}
            <div>
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 mb-3">
                📋 Order Summary
              </h2>
              <div className="rounded-2xl border border-green-100 bg-green-50 p-6">
                <div className="mb-6 space-y-4 max-h-[300px] overflow-y-auto no-scrollbar pr-2">
                  {cart?.items?.map((it) => (
                    <div key={it.id} className="flex items-start gap-4 pb-4 border-b border-green-100/50 last:border-0 last:pb-0">
                      <div className="h-16 w-16 rounded-xl bg-white overflow-hidden flex-shrink-0 shadow-sm">
                        <img
                          src={it.product?.image_url || it.product?.image}
                          alt={it.product?.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="flex-grow">
                        <p className="font-bold text-slate-900 text-sm leading-tight">{it.product?.name}</p>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">
                          {it.plan_type === 'one_time' ? 'Single' : it.plan_type} • {it.quantity} {it.product?.name?.toLowerCase()?.includes('milk') ? 'Litre' : 'Unit'}{it.quantity > 1 ? 's' : ''}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-slate-900 text-sm">₹{it.total_price}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3 text-sm border-t border-green-200 pt-6">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Subtotal</span>
                    <span className="font-bold text-slate-900">₹{cart?.total_price || 0}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-600">Handling Charges</span>
                      {Number(cart?.total_price) >= 100 && (
                        <span className="text-[8px] font-bold uppercase tracking-widest bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-md">Free</span>
                      )}
                    </div>
                    <span className={`font-bold ${Number(cart?.total_price) >= 100 ? 'text-emerald-600' : 'text-slate-900'}`}>
                      {Number(cart?.total_price) >= 100 ? '₹0' : '₹50'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-green-200 pt-4 mt-2">
                    <span className="text-base font-extrabold text-slate-900">Grand Total</span>
                    <span className="text-2xl font-extrabold text-green-700">
                      ₹{(Number(cart?.total_price) || 0) + (Number(cart?.total_price) < 100 ? 50 : 0)}
                    </span>
                  </div>
                </div>

                <div className="mt-8 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Payment Method</h3>
                  <label className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 p-4 transition-all duration-200 ${paymentMethod === 'online' ? 'border-green-400 bg-green-50' : 'border-slate-200 bg-white hover:border-green-200'}`}>
                    <div className="flex items-center gap-3">
                      <input type="radio" value="online" checked={paymentMethod === 'online'} onChange={() => setPaymentMethod('online')} className="accent-green-600 w-4 h-4" />
                      <div>
                        <div className="font-bold text-slate-900">Pay Online</div>
                        <div className="text-xs text-slate-500">UPI, Credit/Debit Card, Netbanking</div>
                      </div>
                    </div>
                    <span className="text-2xl">📱</span>
                  </label>
                  <label className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 p-4 transition-all duration-200 ${paymentMethod === 'cod' ? 'border-green-400 bg-green-50' : 'border-slate-200 bg-white hover:border-green-200'}`}>
                    <div className="flex items-center gap-3">
                      <input type="radio" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="accent-green-600 w-4 h-4" />
                      <div>
                        <div className="font-bold text-slate-900">Cash on Delivery</div>
                        <div className="text-xs text-slate-500">Pay when your farm-fresh milk arrives</div>
                      </div>
                    </div>
                    <span className="text-2xl">💵</span>
                  </label>
                </div>

                <button
                  type="button"
                  onClick={startPayment}
                  className="btn-primary mt-8 w-full py-4 text-base shadow-xl hover:shadow-2xl active:scale-95 transition-all"
                >
                  💳 Pay Now
                </button>
                <p className="mt-4 text-center text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                  Secure Farm-to-Table Checkout
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Payment Modal ── */}
      {showPaymentModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-7 shadow-2xl">
            <div className="text-center mb-5">
              <span className="text-4xl">💳</span>
              <h3 className="mt-3 text-lg font-extrabold tracking-tight text-slate-900">Confirm Payment</h3>
              <p className="mt-2 text-sm text-slate-500">
                This is a demo payment popup. Confirm to mark payment as successful.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={paying}
                onClick={() => doPayment(false)}
                className="btn-secondary flex-1 py-3"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={paying}
                onClick={() => doPayment(true)}
                className="btn-primary flex-1 py-3"
              >
                {paying ? '⏳ Processing...' : '✅ Confirm'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
