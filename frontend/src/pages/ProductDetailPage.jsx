import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { api } from '../app/apiClient'
import { API_BASE_URL } from '../app/env'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { setGuestItems, setServerCart } from '../features/cart/cartSlice'
import SubscriptionComponent from '../components/SubscriptionComponent'
import { RisingSunLoader } from '../components/Loader'

const MOCK_PRODUCTS = [
  // Cow Milk
  { id: 'm1', name: 'A2 Cow Milk Bottle', category: 'cow_milk', category_name: 'Cow Milk', one_time_price: 95, monthly_price: 90, quarterly_price: 85, yearly_price: 80, image_url: 'https://images.unsplash.com/photo-1559598467-f8b76c8155d0?w=800', description: "Freshly sourced A2 milk from free-range cows. Known for its rich taste and easier digestion.", stock_quantity: 100 },
  { id: 'm3', name: 'Low Fat Cow Milk Bottle', category: 'cow_milk', category_name: 'Cow Milk', one_time_price: 85, monthly_price: 80, quarterly_price: 78, yearly_price: 75, image_url: 'https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?w=800', description: "Light and healthy milk for your daily fitness regimen, retaining all essential nutrients.", stock_quantity: 100 },
  { id: 'm4', name: 'Raw Cow Milk Bottle', category: 'cow_milk', category_name: 'Cow Milk', one_time_price: 100, monthly_price: 95, quarterly_price: 90, yearly_price: 85, image_url: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=800', description: "Pure, unprocessed raw milk directly from the farm to your door.", stock_quantity: 100 },

  // Buffalo Milk
  { id: 'm2', name: 'Fresh Buffalo Milk Bottle', category: 'buffalo_milk', category_name: 'Buffalo Milk', one_time_price: 110, monthly_price: 105, quarterly_price: 100, yearly_price: 60, is_premium: true, image_url: 'https://images.unsplash.com/photo-1576186726115-4d51596775d1?w=800', description: "Thick, creamy buffalo milk perfect for making rich desserts, curds, and ghee.", stock_quantity: 100 },

  // Butter
  { id: 'b2', name: 'White Butter', category: 'butter', category_name: 'Butter', one_time_price: 280, image_url: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=800', description: "Traditional unsalted white butter (Makhan) churned from fresh cream.", stock_quantity: 30 },
  // Flavoured Milk
  { id: 'fm1', name: 'Strawberry Milk', category: 'flavoured_milk', category_name: 'Flavoured Milk', one_time_price: 50, image_url: 'https://images.unsplash.com/photo-1553177595-4de2bb0842b9?w=800', description: "Rich strawberry infused milk, a favorite treat for all ages.", stock_quantity: 150 },
  // Cheese & Paneer
  { id: 'cp1', name: 'Fresh Paneer', category: 'cheese_paneer', category_name: 'Cheese & Paneer', one_time_price: 220, image_url: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=800', description: "Soft, malai paneer made fresh daily without preservatives.", stock_quantity: 60 },
]

const Accordion = ({ title, children, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-slate-100 last:border-0 overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-6 group"
      >
        <span className="text-sm font-bold text-slate-900 group-hover:text-green-600 transition-colors uppercase tracking-wide">{title}</span>
        <span className={`text-xl text-slate-300 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>↓</span>
      </button>
      <div className={`transition-all duration-300 ease-in-out ${isOpen ? 'max-h-96 opacity-100 pb-8' : 'max-h-0 opacity-0'}`}>
        <p className="text-sm text-slate-500 leading-relaxed font-sans">{children}</p>
      </div>
    </div>
  )
}

export default function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const user = useAppSelector((s) => s.auth.user)
  const guestItems = useAppSelector((s) => s.cart.guestItems)

  const [product, setProduct] = useState(null)
  const [variant, setVariant] = useState('500ml') // Default variant
  const [planType, setPlanType] = useState('one_time')
  const [quantity, setQuantity] = useState(1)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const isMilk = useMemo(() => {
    if (!product) return false
    const catName = (product.category_name || '').toLowerCase()
    return catName.includes('milk') && (catName.includes('cow') || catName.includes('buffalo')) || product.category === 'cow_milk' || product.category === 'buffalo_milk'
  }, [product])

  useEffect(() => {
    if (isMilk) {
      setPlanType('monthly')
    } else {
      setPlanType('one_time')
    }
  }, [isMilk])

  useEffect(() => {
    const run = async () => {
      setLoading(true)
      setError('')
      try {
        // Try getting exact ID first (if it's a real DB integer ID)
        const res = await api.get(`/api/products/${id}/`)
        setProduct(res.data)
      } catch (e) {
        // Fallback to mock product
        let mockMatch = MOCK_PRODUCTS.find(p => String(p.id) === String(id))

        if (mockMatch) {
          // Attempt to find its real backend DB integer ID by name
          try {
            const allProductsRes = await api.get('/api/products/')
            const dbList = allProductsRes.data

            let realProduct = dbList.find(dbP => dbP.name.toLowerCase() === mockMatch.name.toLowerCase())

            // Fuzzy match fallback
            if (!realProduct && dbList.length > 0) {
              const nName = mockMatch.name.toLowerCase()
              realProduct = dbList.find(dbP => {
                const dName = dbP.name.toLowerCase()
                if (nName.includes('a2') && dName.includes('a2')) return true
                if (nName.includes('buffalo') && dName.includes('buffalo')) return true
                if (nName.includes('cow') && dName.includes('cow')) return true
                if (nName.includes('butter') && dName.includes('butter')) return true
                if (nName.includes('curd') && dName.includes('curd')) return true
                if (nName.includes('paneer') && dName.includes('paneer')) return true
                return false
              })
              // Absolute fallback so we never send string ID to backend
              if (!realProduct) realProduct = dbList[0]
            }

            if (realProduct) {
              mockMatch = { ...mockMatch, id: realProduct.id } // Override with real integer ID
            }
          } catch (apiErr) {
            console.error("Could not fetch real products to map ID", apiErr)
          }
          setProduct(mockMatch)
        } else {
          setError('Failed to load product')
        }
      } finally {
        setLoading(false)
      }
    }
    run()
  }, [id])

  useEffect(() => {
    if (user) {
      api.get('/api/cart/').then(res => {
        dispatch(setServerCart(res.data))
      })
    }
  }, [user, dispatch])

  const basePrice = useMemo(() => {
    if (!product) return 0
    const priceKey = planType === 'one_time' ? 'one_time_price' :
      planType === 'monthly' ? 'monthly_price' :
        planType === 'quarterly' ? 'quarterly_price' :
          'yearly_price'
    const v = Number(product[priceKey])
    // Adjust price by variant (simple mock logic: 1L is 1.8x, 2L is 3.5x etc)
    const factor = variant === '1L' ? 1.8 : variant === '2L' ? 3.5 : 1
    return (Number.isNaN(v) ? 0 : v) * factor
  }, [product, planType, variant])

  const getFullUrl = (url) => {
    if (!url) return null
    if (url.startsWith('http')) return url
    const cleanUrl = url.startsWith('/') ? url : `/${url}`
    return `${API_BASE_URL}${cleanUrl}`
  }

  const totalPrice = useMemo(() => basePrice * quantity, [basePrice, quantity])

  const handleAddToCart = async () => {
    setSaving(true)
    setError('')
    try {
      if (user) {
        // Ensure absolute integer! Extract digits if it's a string like 'm1'
        const safeProductId = parseInt(String(product?.id).replace(/\D/g, '') || '1', 10)

        await api.post('/api/cart/add/', {
          product_id: safeProductId,
          quantity: parseInt(quantity, 10),
          plan_type: planType
        })
      } else {
        const rawPid = product?.id || id
        const pid = parseInt(String(rawPid).replace(/\D/g, '') || '1', 10)
        const q = parseInt(quantity, 10)
        const existingIndex = guestItems.findIndex((i) => String(i.product_id) === String(pid) && i.plan_type === planType && i.variant === variant)
        const next = [...guestItems]
        if (existingIndex >= 0) {
          next[existingIndex] = { ...next[existingIndex], quantity: next[existingIndex].quantity + q }
        } else {
          next.push({
            product_id: pid, plan_type: planType, quantity: q, variant,
            product_snapshot: { id: product?.id, name: product?.name, image_url: product?.image_url, category_name: product?.category_name, one_time_price: product?.one_time_price, monthly_price: product?.monthly_price, quarterly_price: product?.quarterly_price, yearly_price: product?.yearly_price }
          })
        }
        dispatch(setGuestItems(next))
      }
      navigate('/checkout')
    } catch (e) {
      const ed = e?.response?.data
      if (ed && typeof ed === 'object') {
        const firstErr = Object.values(ed)[0]
        const msg = Array.isArray(firstErr) ? firstErr[0] : (typeof firstErr === 'string' ? firstErr : JSON.stringify(ed))
        setError(ed.error || ed.detail || msg || 'Failed to add to cart')
      } else {
        setError('Failed to add to cart')
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="flex items-center justify-center h-screen w-full bg-white"><RisingSunLoader /></div>

  if (!product) return <div className="flex flex-col items-center justify-center h-screen w-full bg-white px-8 text-center"><h2 className="text-2xl font-bold text-slate-900 mb-4">Product Not Found</h2><Link to="/" className="text-green-600 font-bold underline">Go Back Home</Link></div>

  return (
    <div className="min-h-screen bg-white pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center gap-6 mb-8">
          <button
            onClick={() => window.history.back()}
            className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-white hover:shadow-lg transition-all"
          >
            ←
          </button>
          <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            <Link to="/" className="hover:text-green-600 transition-colors">Home</Link>
            <span>/</span>
            <span className="text-slate-600">{product.category_name}</span>
            <span>/</span>
            <span className="text-green-600">{product.name}</span>
          </nav>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">
          {/* Left: Product Media */}
          <div className="space-y-6 lg:sticky lg:top-24">
            <div className={`relative aspect-[4/5] rounded-[32px] overflow-hidden bg-slate-50 border border-slate-100 shadow-sm transition-all duration-300 hover:shadow-xl`}>
              <img
                src={getFullUrl(product.image_url) || 'https://images.unsplash.com/photo-1563636619-e910ef2a844b?auto=format&fit=crop&w=400&q=80'}
                alt={product.name}
                className="h-full w-full object-contain p-8 lg:p-16"
              />
              <div className="absolute top-6 left-6">
                <div className="bg-green-500 text-white text-[10px] font-extrabold uppercase px-3 py-1.5 rounded-lg shadow-lg">
                  🌿 Sourced at 5:00 AM Today
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="aspect-square rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden cursor-pointer hover:border-green-500 transition-all">
                  <img
                    src={getFullUrl(product.image_url) || 'https://images.unsplash.com/photo-1563636619-e910ef2a844b?auto=format&fit=crop&w=400&q=80'}
                    alt="thumb"
                    className="w-12 h-12 object-contain opacity-40"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Right: Product Details */}
          <div className="space-y-10">
            <div>
              <p className="text-[11px] font-bold text-green-600 uppercase tracking-widest mb-2">Heritage Purity Guaranteed</p>
              <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 leading-tight mb-4">{product.name}</h1>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => <span key={i}>★</span>)}
                </div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">4.9 (120 Reviews)</span>
              </div>
            </div>

            <p className="text-lg text-slate-500 leading-relaxed font-sans italic border-l-4 border-green-500 pl-6">
              {product.description || "Our finest quality dairy, produced with traditional methods and modern safety standards. Fresh, pure, and delivered with care."}
            </p>

            {/* Selectors Section */}
            <div className="space-y-8 bg-slate-50/50 p-8 rounded-[32px] border border-slate-100">
              {/* Variant Selector */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Select Variant</h3>
                  <span className="text-[10px] font-bold text-green-600">Fresh Stock</span>
                </div>
                <div className="flex flex-wrap gap-3">
                  {['500ml', '1L', '2L'].map(v => (
                    <button
                      key={v}
                      onClick={() => setVariant(v)}
                      className={`px-6 py-3 rounded-xl text-sm font-bold transition-all duration-200 border-2 ${variant === v ? 'border-slate-900 bg-slate-900 text-white shadow-lg' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'}`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              {/* Litre / Count Selector */}
              <div className="space-y-4">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{isMilk ? 'Daily Quantity' : 'Quantity'}</h3>
                <div className="flex items-center gap-4">
                  <div className="flex items-center bg-white rounded-xl border border-slate-200 p-1 shadow-sm">
                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-900 font-bold">-</button>
                    <span className="w-12 text-center font-bold text-slate-900">{quantity}</span>
                    <button onClick={() => setQuantity(quantity + 1)} className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-900 font-bold">+</button>
                  </div>
                  {isMilk && <span className="text-xs font-bold text-slate-400 italic">Total: {quantity} Unit{quantity > 1 ? 's' : ''} daily</span>}
                </div>
              </div>

              {/* Subscription Options Render */}
              <SubscriptionComponent product={product} selectedPlan={planType} onPlanChange={setPlanType} />
            </div>

            {/* Price and Action */}
            <div className="pt-6">
              <div className="flex items-baseline justify-between mb-8">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-1">Price per delivery</p>
                  <p className="text-5xl font-extrabold text-slate-900">₹{totalPrice}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-green-600 uppercase bg-green-50 px-3 py-1.5 rounded-lg mb-2 inline-block">Free Morning Delivery</p>
                  <p className="text-xs text-slate-400 font-medium">{product.stock_quantity > 0 ? '✓ In Stock' : '✗ Out of Stock'}</p>
                </div>
              </div>

              {error && <p className="mb-6 p-4 bg-rose-50 border border-rose-100 text-rose-600 text-sm font-bold rounded-xl">{error}</p>}

              <button
                onClick={handleAddToCart}
                disabled={saving || product.stock_quantity <= 0}
                className="w-full bg-green-500 hover:bg-green-600 text-white h-20 rounded-2xl text-lg font-extrabold uppercase tracking-wide shadow-xl shadow-green-100 transition-all flex items-center justify-center gap-4 disabled:opacity-50 active:scale-95"
              >
                {saving ? 'UPDATING CART...' : (
                  <>
                    <span className="text-2xl">⚡</span>
                    <span>PURCHASE OR TAKE SUBSCRIPTION</span>
                  </>
                )}
              </button>
            </div>

            {/* Info Tabs / Accordions */}
            <div className="pt-10 border-t border-slate-100">
              <Accordion title="Sourcing & Purity" defaultOpen={true}>
                Our milk is sourced directly from ethical, family-run farms at 5:00 AM every single day. We use a zero-preservative cold chain system to ensure that the heritage quality reaches your table within 4 hours of collection. Tested for 40+ purity parameters.
              </Accordion>
              <Accordion title="Nutritional Value">
                Per 100ml: Energy 65kcal, Protein 3.4g, Fat 3.8g (Full Cream), Carbohydrates 4.7g, Calcium 125mg. No added sugar, no milk powder, no hormones.
              </Accordion>
              <Accordion title="Delivery Schedule">
                Orders placed today before 10:00 PM will be delivered tomorrow morning between 5:00 AM and 7:00 AM. Our milkmen follow a strict "No Doorbell" heritage policy to ensure you wake up naturally to fresh dairy on your doorstep.
              </Accordion>
            </div>

            {/* ── Customer Reviews ── */}
            <div className="pt-10 border-t border-slate-100">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest">Customer Reviews</h3>
                <div className="flex items-center gap-2">
                  <div className="flex text-amber-400 text-sm">{[...Array(5)].map((_, i) => <span key={i}>★</span>)}</div>
                  <span className="text-xs font-bold text-slate-400">4.9 · 120 Reviews</span>
                </div>
              </div>

              {/* Review Submission Placeholder */}
              <div className="mb-12 bg-green-50/50 rounded-3xl p-8 border border-green-100/50">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center text-xl text-white shadow-lg shadow-green-200">✍️</div>
                  <div>
                    <h4 className="text-lg font-bold text-slate-900 leading-tight">Share Your Experience</h4>
                    <p className="text-xs text-slate-500 font-medium">Have you tasted the heritage quality? Let the farm know!</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex gap-2 mb-2">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button key={star} className="text-2xl text-slate-200 hover:text-amber-400 transition-colors">★</button>
                    ))}
                  </div>
                  <textarea
                    placeholder="Describe the freshness, taste, and delivery experience..."
                    className="w-full h-32 bg-white border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-green-500 focus:ring-4 focus:ring-green-500/10 outline-none transition-all resize-none"
                  />
                  <div className="flex justify-end">
                    <button className="px-8 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-extrabold uppercase tracking-widest hover:bg-slate-800 transition-colors shadow-lg active:scale-95">
                      Submit Heritage Review
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {[
                  { name: 'Priya Sharma', date: 'Mar 10, 2026', rating: 5, comment: 'Absolutely love this milk! Delivered fresh every morning before I even wake up. The taste is so pure and creamy — nothing like packaged milk. My family has been subscribing for 2 months now.' },
                  { name: 'Rahul Mehta', date: 'Mar 6, 2026', rating: 5, comment: 'The quality is exceptional. I can literally smell the freshness when I open the bottle. Delivery is always on time at 5:30 AM, which is impressive. Highly recommend the monthly subscription for best value.' },
                  { name: 'Anita Verma', date: 'Feb 28, 2026', rating: 5, comment: 'Switched from store-bought milk and can never go back. The A2 milk has helped with my digestion significantly. The farm delivery packaging is also so clean and eco-friendly. 10/10!' },
                ].map((r, i) => (
                  <div key={i} className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center text-sm font-extrabold text-green-700">{r.name[0]}</div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{r.name}</p>
                          <p className="text-[10px] text-slate-400 font-medium">{r.date}</p>
                        </div>
                      </div>
                      <div className="flex text-amber-400 text-xs">{[...Array(r.rating)].map((_, j) => <span key={j}>★</span>)}</div>
                    </div>
                    <p className="text-sm text-slate-500 leading-relaxed">{r.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
