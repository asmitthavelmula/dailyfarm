import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../app/apiClient'
import { API_BASE_URL } from '../app/env'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { setGuestItems, setServerCart } from '../features/cart/cartSlice'
import CurtainReveal from '../components/CurtainReveal'

const MOCK_CATEGORIES = [
  { id: 'cow_milk', name: 'Cow Milk' },
  { id: 'buffalo_milk', name: 'Buffalo Milk' },
  { id: 'butter', name: 'Butter' },
  { id: 'flavoured_milk', name: 'Flavoured Milk' },
  { id: 'cheese_paneer', name: 'Cheese & Paneer' },
]

const MOCK_PRODUCTS = [
  // Cow Milk
  { id: 'm1', name: 'A2 Cow Milk Bottle', category: 'cow_milk', category_name: 'Cow Milk', one_time_price: 95, monthly_price: 90, quarterly_price: 85, yearly_price: 80, image_url: 'https://images.unsplash.com/photo-1559598467-f8b76c8155d0?w=800' },
  { id: 'm3', name: 'Low Fat Cow Milk Bottle', category: 'cow_milk', category_name: 'Cow Milk', one_time_price: 85, monthly_price: 80, quarterly_price: 78, yearly_price: 75, image_url: 'https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?w=800' },
  { id: 'm4', name: 'Raw Cow Milk Bottle', category: 'cow_milk', category_name: 'Cow Milk', one_time_price: 100, monthly_price: 95, quarterly_price: 90, yearly_price: 85, image_url: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=800' },

  // Buffalo Milk
  { id: 'm2', name: 'Fresh Buffalo Milk Bottle', category: 'buffalo_milk', category_name: 'Buffalo Milk', one_time_price: 110, monthly_price: 105, quarterly_price: 100, yearly_price: 95, is_premium: true, image_url: 'https://images.unsplash.com/photo-1576186726115-4d51596775d1?w=800' },

  // Butter
  { id: 'b2', name: 'White Butter', category: 'butter', category_name: 'Butter', one_time_price: 280, image_url: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=800' },
  // Flavoured Milk
  { id: 'fm1', name: 'Strawberry Milk', category: 'flavoured_milk', category_name: 'Flavoured Milk', one_time_price: 50, image_url: 'https://images.unsplash.com/photo-1553177595-4de2bb0842b9?w=800' },
  // Cheese & Paneer
  { id: 'cp1', name: 'Fresh Paneer', category: 'cheese_paneer', category_name: 'Cheese & Paneer', one_time_price: 220, image_url: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=800' },
]

export default function HomePage() {
  const [categories, setCategories] = useState(MOCK_CATEGORIES)
  const [products, setProducts] = useState(MOCK_PRODUCTS)
  const [selectedCategory, setSelectedCategory] = useState('')
  const [loading, setLoading] = useState(false)
  const [isTransitioning, setIsTransitioning] = useState(false)

  const dispatch = useAppDispatch()
  const guestItems = useAppSelector((s) => s.cart.guestItems)
  const user = useAppSelector((s) => s.auth.user)
  const serverCart = useAppSelector((s) => s.cart.serverCart)

  const cartItemsCount = user ? (serverCart?.total_items || 0) : guestItems.length

  useEffect(() => {
    const run = async () => {
      try {
        const [cRes, pRes] = await Promise.all([
          api.get('/api/categories/'),
          api.get('/api/products/'),
        ])

        const catData = Array.isArray(cRes.data) ? cRes.data : cRes.data?.results || []
        const prodData = Array.isArray(pRes.data) ? pRes.data : pRes.data?.results || []

        if (catData.length > 0) {
          const combinedCats = [...MOCK_CATEGORIES]
          catData.forEach(c => {
            if (!combinedCats.find(mc => String(mc.id) === String(c.id))) {
              combinedCats.push(c)
            }
          })
          setCategories(combinedCats)
        }

        if (prodData.length > 0) {
          // Priority: API Products first
          const apiProducts = prodData.map(p => ({
            ...p,
            id: Number.isInteger(p.id) ? p.id : p.id, // Keep original ID
            is_from_api: true
          }))

          const finalProducts = [...apiProducts]

          // Only add mocks that don't have a name overlap with API
          MOCK_PRODUCTS.forEach(m => {
            const mName = (m.name || '').toLowerCase().trim()
            const exists = apiProducts.some(p =>
              (p.name || '').toLowerCase().trim() === mName ||
              String(p.id) === String(m.id)
            )
            if (!exists) {
              finalProducts.push(m)
            }
          })

          setProducts(finalProducts)
        }
      } catch (err) {
        console.error('Failed to fetch data, using mocks', err)
      }
    }

    run()
  }, [])

  useEffect(() => {
    if (user) {
      api.get('/api/cart/').then(res => {
        dispatch(setServerCart(res.data))
      })
    }
  }, [user, dispatch])

  const handleCategoryChange = (catId) => {
    setIsTransitioning(true)
    setTimeout(() => {
      setSelectedCategory(catId)
      setIsTransitioning(false)
    }, 300)
  }

  const handleAddToCart = (e, p) => {
    e.preventDefault()
    e.stopPropagation()

    // For guests, we add to Redux guestItems
    if (!user) {
      const pid = parseInt(String(p.id).replace(/\D/g, '') || '1', 10)
      const existingIndex = guestItems.findIndex(i => String(i.product_id) === String(pid) && i.plan_type === 'one_time')
      const next = [...guestItems]

      if (existingIndex >= 0) {
        next[existingIndex] = { ...next[existingIndex], quantity: next[existingIndex].quantity + 1 }
      } else {
        next.push({
          product_id: pid,
          plan_type: 'one_time',
          quantity: 1,
          variant: '500ml',
          product_snapshot: {
            id: p.id,
            name: p.name,
            image_url: p.image_url,
            category_name: p.category_name,
            one_time_price: p.one_time_price,
            monthly_price: p.monthly_price,
            quarterly_price: p.quarterly_price,
            yearly_price: p.yearly_price
          }
        })
      }
      dispatch(setGuestItems(next))
    } else {
      // If user is logged in, we should ideally call the API, 
      // but for immediate UI feedback we can show a message or just redirect
      const safeProductId = parseInt(String(p.id).replace(/\D/g, '') || '1', 10)
      api.post('/api/cart/add/', {
        product_id: safeProductId,
        quantity: 1,
        plan_type: 'one_time'
      }).then(() => {
        // Refresh server cart if needed or just let the user go to cart
        window.location.reload() // Simple way to sync
      })
    }
  }

  const filtered = useMemo(() => {
    let list = products;
    if (selectedCategory) {
      list = list.filter((p) => String(p.category) === String(selectedCategory))
    }
    return list.filter((p) => {
      const name = p.name.toLowerCase()
      const cat = (p.category_name || '').toLowerCase()
      if (name.includes('pouch')) return false
      const isMilkCat = cat.includes('milk') && (cat.includes('cow') || cat.includes('buffalo'))
      if (isMilkCat && !name.includes('bottle')) return false
      return true
    })
  }, [products, selectedCategory])

  const getFullUrl = (url) => {
    if (!url) return null
    if (url.startsWith('http')) return url
    const cleanUrl = url.startsWith('/') ? url : `/${url}`
    return `${API_BASE_URL}${cleanUrl}`
  }

  const minPrice = (p) => {
    const vals = [p.one_time_price, p.monthly_price, p.quarterly_price, p.yearly_price]
      .map((x) => Number(x))
      .filter((x) => !Number.isNaN(x))
    return vals.length ? Math.min(...vals) : 0
  }

  const cartTotal = useMemo(() => {
    if (user) return Number(serverCart?.total_price || 0)
    return guestItems.reduce((acc, it) => {
      const p = it.product_snapshot
      const price = Number(p.one_time_price || 0)
      return acc + (price * it.quantity)
    }, 0)
  }, [user, serverCart, guestItems])

  const freeShipThreshold = 500
  const shipProgress = Math.min((cartTotal / freeShipThreshold) * 100, 100)

  return (
    <div className="space-y-12 pb-32">
      {/* ── Hero Section ── */}
      <section className="relative overflow-hidden rounded-[32px] px-8 py-16 md:py-24 bg-white shadow-sm border border-slate-100 fade-in-animation">
        <div className="relative grid gap-12 md:grid-cols-2 md:items-center">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-1.5 text-[10px] font-bold text-green-600 uppercase tracking-widest mb-6 border border-green-100">
              🌿 Pure Heritage • Freshly Sourced • 5 AM Delivery
            </div>
            <h1 className="text-4xl font-extrabold leading-tight text-slate-900 md:text-6xl lg:text-7xl">
              Farm Fresh <br />
              <span className="text-green-500">Every Morning.</span>
            </h1>
            <p className="mt-6 text-base leading-relaxed text-slate-500 max-w-lg">
              Experience the purest dairy. Sourced at 5 AM, delivered to your doorstep. No preservatives, just nature's best.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setSelectedCategory('')}
                className="group px-8 py-3.5 bg-green-500 text-white rounded-xl text-sm font-bold tracking-wide transition-all duration-300 hover:bg-green-600 shadow-lg shadow-green-200 w-full sm:w-auto"
              >
                BROWSE FRESH ITEMS
              </button>
              <Link
                to="/signup"
                className="group px-8 py-3.5 bg-white text-slate-700 rounded-xl text-sm font-bold tracking-wide ring-1 ring-inset ring-slate-200 transition-all duration-300 hover:bg-slate-50 w-full sm:w-auto text-center"
              >
                START SUBSCRIPTION →
              </Link>
            </div>
          </div>

          <div className="relative hidden md:block">
            <div className="absolute inset-0 bg-green-50/50 rounded-full blur-3xl -z-10 animate-pulse" />
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4 pt-12">
                <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white rotate-[-2deg]">
                  <img src="https://images.unsplash.com/photo-1559598467-f8b76c8155d0?w=400" alt="A2 Cow Milk" className="w-full h-48 object-cover" />
                </div>
                <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white rotate-[1deg]">
                  <img src="https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400" alt="Fresh Paneer" className="w-full h-40 object-cover" />
                </div>
              </div>
              <div className="space-y-4">
                <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white rotate-[2deg] bg-slate-100 flex items-center justify-center h-40">
                  <span className="text-4xl">🍯</span>
                </div>
                <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white rotate-[-1deg]">
                  <img src="https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400" alt="Raw Cow Milk" className="w-full h-48 object-cover" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Main Catalog Experience ── */}
      <div className="flex flex-col lg:flex-row gap-12">
        {/* Left Sidebar Filter */}
        <aside className="lg:w-64 space-y-6 lg:sticky lg:top-10 h-fit">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h2 className="text-base font-bold text-slate-900 mb-6">Categories</h2>
            <div className="space-y-1.5">
              <button
                onClick={() => handleCategoryChange('')}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${!selectedCategory ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                All Items
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => handleCategoryChange(String(c.id))}
                  className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${String(selectedCategory) === String(c.id) ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-green-500 text-white shadow-lg relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="text-base font-bold mb-1">Weekly Freshness</h3>
              <p className="text-[11px] text-green-50/80 leading-relaxed mb-4">Subscribe and save up to 20% on daily essentials.</p>
              <button className="text-[10px] font-bold uppercase tracking-wider py-1.5 px-3 bg-white text-green-600 rounded-lg hover:shadow-md transition-all">Enable Weekly</button>
            </div>
            <div className="absolute right-[-10px] bottom-[-10px] text-6xl opacity-20 rotate-12">🥦</div>
          </div>
        </aside>

        {/* Product Catalog Grid */}
        <div className="flex-grow">
          <div className={`grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 transition-opacity duration-300 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}>
            {filtered.map((p) => (
              <div key={p.id} className="group relative flex flex-col bg-white rounded-2xl border border-slate-100 overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-slate-200/50">
                <Link to={`/products/${p.id}`} className="block relative aspect-square overflow-hidden bg-slate-50">
                  <img
                    src={getFullUrl(p.image_url) || (p.is_premium ? 'https://images.unsplash.com/photo-1559598467-f8b76c8155d0?auto=format&fit=crop&w=400&q=80' : 'https://images.unsplash.com/photo-1563636619-e910ef2a844b?auto=format&fit=crop&w=400&q=80')}
                    alt={p.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 flex flex-col gap-2">
                    {p.is_premium && <span className="bg-slate-900/90 text-white text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded backdrop-blur-sm">Premium</span>}
                    <span className="bg-green-500 text-white text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded">20% OFF</span>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                    <p className="text-[10px] font-bold text-white flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                      Sourced at 5:00 AM Today
                    </p>
                  </div>
                </Link>

                <div className="p-4 flex flex-col flex-grow">
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">{p.category_name}</p>
                  <Link to={`/products/${p.id}`}>
                    <h3 className="text-sm font-bold text-slate-800 line-clamp-1 group-hover:text-green-600 transition-colors uppercase">{p.name}</h3>
                  </Link>
                  <Link to={`/products/${p.id}`} className="mt-2 text-[10px] font-bold text-green-600 hover:text-green-700 transition-colors uppercase tracking-widest">
                    Purchase or Take Subscription →
                  </Link>
                  <div className="mt-4 flex items-center justify-between">
                    <div>
                      <span className="text-lg font-bold text-slate-900">₹{minPrice(p)}</span>
                      <span className="text-[10px] text-slate-400 ml-1">/ unit</span>
                    </div>
                    <button
                      onClick={(e) => handleAddToCart(e, p)}
                      className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50 text-blue-600 border border-blue-100 font-bold hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="mt-12 text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
              <p className="text-slate-400 font-medium italic">No fresh items found in this category.</p>
            </div>
          )}
        </div>
      </div>

      <CurtainReveal />

      {/* Floating Cart Bar */}
      {cartItemsCount > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-2xl z-[100] animate-bounce-in">
          <div className="bg-blue-600 rounded-2xl p-4 shadow-2xl shadow-blue-200 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-white">
                <div className="bg-white/20 p-2 rounded-xl">🛒</div>
                <div>
                  <p className="text-xs font-bold opacity-80 uppercase tracking-wider">{cartItemsCount} ITEMS IN CART</p>
                  <p className="text-lg font-extrabold">₹{cartTotal}</p>
                </div>
              </div>
              <Link
                to="/cart"
                className="bg-white text-blue-600 px-6 py-2 rounded-xl font-bold text-sm shadow-lg hover:scale-105 active:scale-95 transition-all uppercase tracking-wide"
              >
                View Cart →
              </Link>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[10px] font-bold text-white/80 uppercase">
                <span>Add ₹{freeShipThreshold - cartTotal > 0 ? freeShipThreshold - cartTotal : 0} for Free Delivery</span>
                <span>MaxxSaver</span>
              </div>
              <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-400 transition-all duration-500 ease-out"
                  style={{ width: `${shipProgress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
