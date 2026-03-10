import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { api } from '../app/apiClient'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { setGuestItems } from '../features/cart/cartSlice'
import SubscriptionComponent from '../components/SubscriptionComponent'
import { RisingSunLoader } from '../components/Loader'

export default function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const user = useAppSelector((s) => s.auth.user)
  const guestItems = useAppSelector((s) => s.cart.guestItems)

  const [product, setProduct] = useState(null)
  const [planType, setPlanType] = useState('one_time')
  const [quantity, setQuantity] = useState(1)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const isMilk = useMemo(() => {
    if (!product) return false
    const name = product.name.toLowerCase()
    const cat = product.category_name.toLowerCase()
    return name.includes('milk') || cat.includes('milk')
  }, [product])

  useEffect(() => {
    const run = async () => {
      setLoading(true)
      setError('')
      try {
        const res = await api.get(`/api/products/${id}/`)
        setProduct(res.data)
      } catch (e) {
        setError('Failed to load product')
      } finally {
        setLoading(false)
      }
    }

    run()
  }, [id])

  const basePrice = useMemo(() => {
    if (!product) return 0
    const priceKey = planType === 'one_time' ? 'one_time_price' :
                    planType === 'monthly' ? 'monthly_price' :
                    planType === 'quarterly' ? 'quarterly_price' :
                    'yearly_price'
    const v = Number(product[priceKey])
    return Number.isNaN(v) ? 0 : v
  }, [product, planType])

  const totalPrice = useMemo(() => basePrice * quantity, [basePrice, quantity])

  const addToGuestCart = () => {
    const pid = Number(id)
    const q = quantity

    const existingIndex = guestItems.findIndex(
      (i) => String(i.product_id) === String(pid) && i.plan_type === planType,
    )

    const next = [...guestItems]
    if (existingIndex >= 0) {
      next[existingIndex] = {
        ...next[existingIndex],
        quantity: next[existingIndex].quantity + q,
      }
    } else {
      next.push({
        product_id: pid,
        plan_type: planType,
        quantity: q,
        product_snapshot: {
          id: product?.id,
          name: product?.name,
          image_url: product?.image_url,
          category_name: product?.category_name,
          one_time_price: product?.one_time_price,
          monthly_price: product?.monthly_price,
          quarterly_price: product?.quarterly_price,
          yearly_price: product?.yearly_price,
        },
      })
    }

    dispatch(setGuestItems(next))
    navigate('/cart')
  }

  const addToServerCart = async () => {
    setSaving(true)
    setError('')
    try {
      await api.post('/api/cart/add/', {
        product_id: Number(id),
        quantity: quantity,
        plan_type: planType,
      })
      navigate('/cart')
    } catch (e) {
      setError(e?.response?.data?.error || 'Failed to add to cart')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen w-full parchment-bg">
        <RisingSunLoader />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center h-screen w-full parchment-bg px-8 text-center">
        <div className="mb-8">
          <div className="relative w-32 h-32 flex items-center justify-center">
            <div className="absolute inset-0 bg-deep-espresso/5 rounded-full animate-pulse" />
            <span className="text-6xl relative z-10">🥛</span>
          </div>
        </div>
        <h2 className="text-4xl font-bold text-deep-espresso font-display mb-4">A Missing Harvest</h2>
        <p className="text-lg font-serif text-deep-espresso/60 mb-12 max-w-md">
          It seems this product is not currently in our collection. Let's find you something else from the farm.
        </p>
        <Link 
          to="/" 
          className="inline-flex items-center gap-3 bg-deep-espresso text-cream px-10 py-5 rounded-2xl text-xs font-bold tracking-[0.2em] uppercase transition-all duration-300 hover:shadow-2xl hover:scale-[1.05]"
        >
          <span>Explore Collection</span>
          <span>→</span>
        </Link>
      </div>
    )
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-cream">
      {/* Left Side: Fixed High-Res Image */}
      <div className="hidden h-full w-1/2 md:block relative overflow-hidden group">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-9xl bg-oatmeal/20">
            🥛
          </div>
        )}
        {/* Overlay gradient for depth */}
        <div className="absolute inset-0 bg-gradient-to-r from-deep-espresso/20 to-transparent pointer-events-none" />
        
        {/* Farm Direct Badge on Image */}
        <div className="absolute bottom-10 left-10 z-10">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 px-6 py-4 rounded-2xl shadow-2xl">
            <span className="text-white text-xs font-bold tracking-[0.2em] uppercase block mb-1">Source</span>
            <span className="text-white text-2xl font-serif">Verified Farm Direct</span>
          </div>
        </div>
      </div>

      {/* Right Side: Scrollable Information Pane */}
      <div className="h-full w-full md:w-1/2 overflow-y-auto no-scrollbar parchment-bg texture-grain relative">
        <div className="relative z-10 min-h-full flex flex-col px-8 md:px-16 py-12 md:py-24">
          <Link to="/" className="inline-flex items-center text-deep-espresso/60 hover:text-deep-espresso mb-12 transition-colors group">
            <span className="mr-2 group-hover:-translate-x-1 transition-transform">←</span>
            <span className="text-xs font-bold tracking-widest uppercase">Back to Collection</span>
          </Link>

          <div className="max-w-xl mx-auto md:mx-0 w-full">
            <div className="mb-6">
              <span className="inline-block border border-deep-espresso/20 px-3 py-1 rounded-full text-[10px] font-bold tracking-[0.2em] uppercase text-deep-espresso/60">
                {product.category_name}
              </span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold text-deep-espresso font-display leading-[0.9] mb-8">
              {product.name}
            </h1>
            
            <div className="flex items-center gap-6 mb-12">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <span key={s} className="text-amber-600 text-sm">★</span>
                ))}
              </div>
              <span className="h-4 w-[1px] bg-deep-espresso/10" />
              <span className="text-xs font-bold tracking-widest uppercase text-deep-espresso/40">Heritage Quality</span>
            </div>

            <p className="text-xl font-serif leading-relaxed text-deep-espresso/80 mb-16 italic">
              "{product.description || "Our finest quality dairy, produced with traditional methods and modern safety standards. Fresh, pure, and delivered with care."}"
            </p>

            <div className="space-y-12">
              {/* One-Time Option */}
              <div className="space-y-6">
                <h3 className="text-xs font-bold tracking-[0.2em] uppercase text-deep-espresso/40">Purchase Options</h3>
                <button
                  type="button"
                  onClick={() => setPlanType('one_time')}
                  className={`w-full flex items-center justify-between p-8 rounded-3xl border-2 transition-all duration-500 group ${
                    planType === 'one_time'
                      ? 'border-deep-espresso bg-white shadow-2xl scale-[1.02]'
                      : 'border-deep-espresso/10 bg-white/40 hover:border-deep-espresso/30 hover:bg-white/60'
                  }`}
                >
                  <div className="flex flex-col items-start">
                    <span className={`text-xl font-bold ${planType === 'one_time' ? 'text-deep-espresso' : 'text-deep-espresso/60'}`}>
                      Single Delivery
                    </span>
                    <span className="text-xs text-deep-espresso/40 mt-1 font-serif">Fresh morning harvest</span>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-bold text-deep-espresso">₹{product.one_time_price}</span>
                  </div>
                </button>
              </div>

              {/* Subscription Section */}
              <SubscriptionComponent 
                product={product} 
                selectedPlan={planType} 
                onPlanChange={setPlanType} 
              />

              {/* Quantity / Litre Selection */}
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold tracking-[0.2em] uppercase text-deep-espresso/40">
                    {isMilk ? 'Daily Quantity' : 'Quantity'}
                  </h3>
                  {isMilk && (
                    <span className="text-[10px] font-bold text-deep-espresso/40 uppercase tracking-widest">
                      Selected: {quantity} Litre{quantity > 1 ? 's' : ''}
                    </span>
                  )}
                </div>
                
                <div className="flex gap-4">
                  {(isMilk ? [1, 2, 3, 5] : [1, 2, 3, 4, 5, 10]).map((q) => (
                    <button
                      key={q}
                      onClick={() => setQuantity(q)}
                      className={`h-14 w-14 rounded-2xl border-2 flex items-center justify-center font-bold transition-all duration-300 ${
                        quantity === q
                          ? 'border-deep-espresso bg-deep-espresso text-cream shadow-lg scale-110'
                          : 'border-deep-espresso/10 text-deep-espresso/60 hover:border-deep-espresso/30'
                      }`}
                    >
                      {q}{isMilk && <span className="text-[8px] ml-0.5 mt-1">L</span>}
                    </button>
                  ))}
                  {isMilk && (
                    <div className="flex-grow">
                      <input 
                        type="number" 
                        min="1"
                        value={quantity}
                        onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                        placeholder="Custom L"
                        className="h-14 w-full rounded-2xl border-2 border-deep-espresso/10 px-4 font-bold text-deep-espresso focus:border-deep-espresso/30 focus:outline-none transition-all"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Action Bar */}
              <div className="pt-12 border-t border-deep-espresso/10">
                <div className="flex items-end justify-between mb-10">
                  <div>
                    <p className="text-xs font-bold text-deep-espresso/30 uppercase tracking-[0.2em] mb-2">Selected Price</p>
                    <p className="text-5xl font-bold text-deep-espresso">₹{totalPrice}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-deep-espresso/30 uppercase tracking-[0.2em] mb-2">Availability</p>
                    <p className={`text-sm font-bold ${product.stock_quantity > 0 ? 'text-emerald-700' : 'text-rose-500'}`}>
                      {product.stock_quantity > 0 ? `${product.stock_quantity} in stock` : 'Out of Stock'}
                    </p>
                  </div>
                </div>

                {error && (
                  <p className="mb-6 rounded-2xl bg-rose-50 px-6 py-4 text-sm font-medium text-rose-600 border border-rose-100">
                    {error}
                  </p>
                )}

                <button
                  type="button"
                  onClick={user ? addToServerCart : addToGuestCart}
                  disabled={saving || product.stock_quantity <= 0}
                  className="group relative w-full h-20 inline-flex items-center justify-center bg-deep-espresso text-cream rounded-2xl text-lg font-bold tracking-[0.2em] uppercase transition-all duration-500 hover:shadow-2xl hover:scale-[1.02] disabled:opacity-50 disabled:scale-100 overflow-hidden"
                >
                  <span className="relative z-10 flex items-center gap-3">
                    {saving ? 'Adding to collection...' : (
                      <>
                        <span className="text-2xl">🛒</span>
                        <span>Add to Collection</span>
                      </>
                    )}
                  </span>
                  <div className="absolute inset-0 bg-white/5 translate-y-full group-hover:translate-y-0 transition-transform duration-700 ease-out" />
                </button>
                
                <p className="mt-8 text-center text-[10px] text-deep-espresso/40 font-bold tracking-widest uppercase leading-loose">
                  Complimentary doorstep delivery<br/>Every morning between 5:00 AM - 7:00 AM
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

