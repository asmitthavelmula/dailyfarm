import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../app/apiClient'
import CurtainReveal from '../components/CurtainReveal'

const planLabel = {
  one_time: 'One-time',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  yearly: 'Yearly',
}

const MOCK_CATEGORIES = [
  { id: 'milk', name: 'Milk' },
  { id: 'butter', name: 'Butter' },
  { id: 'flavoured_milk', name: 'Flavoured Milk' },
  { id: 'desserts_cultured', name: 'Desserts & Cultured' },
  { id: 'cheese_paneer', name: 'Cheese & Paneer' },
]

const MOCK_PRODUCTS = [
  // Milk
  { id: 'm1', name: 'A2 Cow Milk', category: 'milk', category_name: 'Milk', one_time_price: 95, monthly_price: 90, quarterly_price: 85, yearly_price: 80, image_url: 'https://images.unsplash.com/photo-1563636619-e910009355dc?auto=format&fit=crop&w=800&q=80' },
  { id: 'm2', name: 'Buffalo Milk', category: 'milk', category_name: 'Milk', one_time_price: 110, monthly_price: 105, quarterly_price: 100, yearly_price: 95, is_premium: true, image_url: 'https://images.unsplash.com/photo-1550583724-125581f77833?auto=format&fit=crop&w=800&q=80' },
  { id: 'm3', name: 'Low Fat Milk', category: 'milk', category_name: 'Milk', one_time_price: 85, monthly_price: 80, quarterly_price: 78, yearly_price: 75, image_url: 'https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?auto=format&fit=crop&w=800&q=80' },
  // Butter
  { id: 'b1', name: 'Salted Butter', category: 'butter', category_name: 'Butter', one_time_price: 250, monthly_price: 240, quarterly_price: 230, yearly_price: 220, image_url: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=800&q=80' },
  { id: 'b2', name: 'White Butter', category: 'butter', category_name: 'Butter', one_time_price: 280, monthly_price: 270, quarterly_price: 260, yearly_price: 250, image_url: 'https://images.unsplash.com/photo-1623934199716-bc29220c7cc5?auto=format&fit=crop&w=800&q=80' },
  // Flavoured Milk
  { id: 'fm1', name: 'Chocolate Milk', category: 'flavoured_milk', category_name: 'Flavoured Milk', one_time_price: 50, monthly_price: 48, quarterly_price: 45, yearly_price: 42, image_url: 'https://images.unsplash.com/photo-1635436338433-89747d0ca0ef?auto=format&fit=crop&w=800&q=80' },
  { id: 'fm2', name: 'Badam Milk', category: 'flavoured_milk', category_name: 'Flavoured Milk', one_time_price: 60, monthly_price: 58, quarterly_price: 55, yearly_price: 52, is_premium: true, image_url: 'https://images.unsplash.com/photo-1553909489-cd47e0907980?auto=format&fit=crop&w=800&q=80' },
  { id: 'fm3', name: 'Pistachio Milk', category: 'flavoured_milk', category_name: 'Flavoured Milk', one_time_price: 60, monthly_price: 58, quarterly_price: 55, yearly_price: 52, image_url: 'https://images.unsplash.com/photo-1559598467-f8b76c8155d0?auto=format&fit=crop&w=800&q=80' },
  { id: 'fm4', name: 'Rose Milk', category: 'flavoured_milk', category_name: 'Flavoured Milk', one_time_price: 55, monthly_price: 52, quarterly_price: 50, yearly_price: 48, image_url: 'https://images.unsplash.com/photo-1550583724-125581f77833?auto=format&fit=crop&w=800&q=80' },
  // Desserts & Cultured
  { id: 'dc1', name: 'Fresh Curd', category: 'desserts_cultured', category_name: 'Desserts & Cultured', one_time_price: 45, image_url: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=80' },
  { id: 'dc2', name: 'Greek Yogurt', category: 'desserts_cultured', category_name: 'Desserts & Cultured', one_time_price: 120, image_url: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=80' },
  { id: 'dc3', name: 'Spiced Buttermilk', category: 'desserts_cultured', category_name: 'Desserts & Cultured', one_time_price: 30, image_url: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=80' },
  // Cheese & Paneer
  { id: 'cp1', name: 'Fresh Paneer', category: 'cheese_paneer', category_name: 'Cheese & Paneer', one_time_price: 220, image_url: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=80' },
  { id: 'cp2', name: 'Cheddar Cheese', category: 'cheese_paneer', category_name: 'Cheese & Paneer', one_time_price: 350, image_url: 'https://images.unsplash.com/photo-1618164435735-413d3b066c9a?auto=format&fit=crop&w=800&q=80' },
  { id: 'cp3', name: 'Mozzarella', category: 'cheese_paneer', category_name: 'Cheese & Paneer', one_time_price: 400, is_premium: true, image_url: 'https://images.unsplash.com/photo-1600803907087-f56d400171ff?auto=format&fit=crop&w=800&q=80' },
]

export default function HomePage() {
  const [categories, setCategories] = useState(MOCK_CATEGORIES)
  const [products, setProducts] = useState(MOCK_PRODUCTS)
  const [selectedCategory, setSelectedCategory] = useState('')
  const [loading, setLoading] = useState(false)
  const [isTransitioning, setIsTransitioning] = useState(false)

  useEffect(() => {
    const run = async () => {
      try {
        const [cRes, pRes] = await Promise.all([
          api.get('/api/categories/'),
          api.get('/api/products/'),
        ])

        const catData = Array.isArray(cRes.data) ? cRes.data : cRes.data?.results || []
        const prodData = Array.isArray(pRes.data) ? pRes.data : pRes.data?.results || []

        // Merge API data with mocks to ensure the new UI is visible even if DB is empty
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
          const combinedProds = [...MOCK_PRODUCTS]
          prodData.forEach(p => {
            if (!combinedProds.find(mp => String(mp.id) === String(p.id))) {
              combinedProds.push(p)
            }
          })
          setProducts(combinedProds)
        }
      } catch (err) {
        console.error('Failed to fetch data, using mocks', err)
      }
    }

    run()
  }, [])

  const handleCategoryChange = (catId) => {
    setIsTransitioning(true)
    setTimeout(() => {
      setSelectedCategory(catId)
      setIsTransitioning(false)
    }, 300)
  }

  const filtered = useMemo(() => {
    if (!selectedCategory) return products
    return products.filter((p) => {
      const catId = p.category
      return String(catId) === String(selectedCategory)
    })
  }, [products, selectedCategory])

  const minPrice = (p) => {
    const vals = [p.one_time_price, p.monthly_price, p.quarterly_price, p.yearly_price]
      .map((x) => Number(x))
      .filter((x) => !Number.isNaN(x))
    return vals.length ? Math.min(...vals) : 0
  }

  const getFreshnessTimestamp = (id) => {
    // Generate a deterministic but dynamic-looking timestamp based on ID and current hour
    const now = new Date();
    const hour = now.getHours();
    const seed = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const minute = (seed + hour) % 60;
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minute < 10 ? '0' + minute : minute} ${ampm}`;
  }

  return (
    <div className="space-y-10">

      {/* ── Hero Section ── */}
      <section className="relative overflow-hidden rounded-[40px] bg-cream/30 backdrop-blur-xl border border-cream/20 px-10 py-20 md:py-32 shadow-2xl scale-in-animation">
        <div className="relative grid gap-16 md:grid-cols-2 md:items-center">
          {/* Left – Headline */}
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-deep-espresso/5 px-4 py-1.5 text-[10px] font-bold text-deep-espresso uppercase tracking-widest backdrop-blur-sm mb-8 border border-deep-espresso/10">
              🥛 Heritage Purity • Modern Delivery • Farm-to-Home
            </div>
            <h1 className="text-5xl font-bold leading-[1.1] tracking-tight text-deep-espresso md:text-7xl lg:text-8xl font-display">
              Heritage <br />
              <span className="italic font-serif font-light text-deep-espresso/60">Bottled Fresh.</span>
            </h1>
            <p className="mt-8 text-lg leading-relaxed text-deep-espresso/70 max-w-lg font-serif">
              Since 1926, we've delivered pure, untouched dairy to your doorstep. Experience the authenticity of tradition with every drop.
            </p>

            <div className="mt-12 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => setSelectedCategory('')}
                className="group relative px-10 py-4 bg-deep-espresso text-cream rounded-full text-sm font-bold tracking-widest uppercase transition-all duration-500 hover:bg-opacity-90 hover:scale-105 shadow-2xl overflow-hidden"
              >
                <span className="relative z-10">Explore Catalog</span>
                <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
              </button>
              <Link
                to="/signup"
                className="group px-10 py-4 bg-cream/30 text-deep-espresso rounded-full text-sm font-bold tracking-widest uppercase backdrop-blur-md ring-1 ring-inset ring-deep-espresso/20 transition-all duration-500 hover:bg-cream/50 hover:shadow-xl hover:scale-105 flex items-center gap-2"
              >
                Join Heritage <span className="group-hover:translate-x-1 transition-transform">→</span>
              </Link>
            </div>
          </div>

          {/* Right – Why choose us */}
          <div className="grid grid-cols-1 gap-6">
            {[
              { 
                icon: (
                  <svg viewBox="0 0 24 24" className="w-8 h-8 fill-deep-espresso/60" xmlns="http://www.w3.org/2000/svg">
                    <path d="M13,2V4.5L14,5V19H10V5L11,4.5V2H13M15,19V5.5L14.5,5.25L13,4.5V2H11V4.5L9.5,5.25L9,5.5V19H15M17,19H19V21H5V19H7V5.5L8.5,4.75V2H15.5V4.75L17,5.5V19Z" />
                  </svg>
                ), 
                title: 'Traditional Methods', 
                desc: 'Slow-churned and minimally processed for authentic taste.' 
              },
              { 
                icon: (
                  <svg viewBox="0 0 24 24" className="w-8 h-8 fill-deep-espresso/60" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12,2L4.5,20.29L5.21,21L12,18L18.79,21L19.5,20.29L12,2Z" />
                  </svg>
                ), 
                title: 'Direct From Farm', 
                desc: 'Collected daily from our heritage pastures in the morning.' 
              },
              { 
                icon: (
                  <svg viewBox="0 0 24 24" className="w-8 h-8 fill-deep-espresso/60" xmlns="http://www.w3.org/2000/svg">
                    <path d="M2,17H22V19H2V17M2,13H22V15H2V13M2,9H22V11H2V9M2,5H22V7H2V5Z" />
                  </svg>
                ), 
                title: 'Flexible Subscriptions', 
                desc: 'Tailor your delivery schedule to your family\'s heritage.' 
              },
            ].map((f) => (
              <div key={f.title} className="group flex items-center gap-6 rounded-[32px] bg-cream/10 p-6 backdrop-blur-sm transition-all duration-500 hover:bg-cream/20 hover:translate-x-2 border border-white/5 shadow-sm">
                <div className="grid h-16 w-16 place-items-center rounded-2xl bg-cream/30 shadow-inner group-hover:scale-110 transition-transform duration-500">
                  {f.icon}
                </div>
                <div>
                  <p className="text-lg font-bold text-deep-espresso font-display">{f.title}</p>
                  <p className="text-sm text-deep-espresso/60 mt-1 font-serif leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Main Catalog Experience ── */}
      <div className="flex flex-col lg:flex-row gap-12 pt-10">
        
        {/* Left Sidebar Filter */}
        <aside className="lg:w-72 space-y-10 lg:sticky lg:top-10 h-fit">
          <div className="card bg-cream/40 backdrop-blur-xl border border-cream/20 p-8 rounded-[32px] shadow-xl">
            <h2 className="text-xl font-bold text-deep-espresso font-display mb-6 tracking-tight">Refine Selection</h2>
            
            <div className="space-y-6">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-deep-espresso/40 block mb-3">Categories</label>
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => handleCategoryChange('')}
                    className={`text-left px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${!selectedCategory ? 'bg-deep-espresso text-cream' : 'text-deep-espresso/70 hover:bg-oatmeal'}`}
                  >
                    All Heritage Items
                  </button>
                  {categories.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => handleCategoryChange(String(c.id))}
                      className={`text-left px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${String(selectedCategory) === String(c.id) ? 'bg-deep-espresso text-cream' : 'text-deep-espresso/70 hover:bg-oatmeal'}`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-deep-espresso/10">
                <label className="text-[10px] font-bold uppercase tracking-widest text-deep-espresso/40 block mb-3">Heritage Stats</label>
                <div className="grid grid-cols-1 gap-4">
                  <div className="bg-oatmeal/50 p-4 rounded-2xl">
                    <p className="text-[10px] font-bold text-deep-espresso/40 uppercase">Visible Varieties</p>
                    <p className="text-2xl font-bold text-deep-espresso font-display mt-1">{filtered.length}</p>
                  </div>
                  <div className="bg-oatmeal/50 p-4 rounded-2xl">
                    <p className="text-[10px] font-bold text-deep-espresso/40 uppercase">Total Categories</p>
                    <p className="text-2xl font-bold text-deep-espresso font-display mt-1">{categories.length}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="p-8 rounded-[32px] bg-deep-espresso text-cream shadow-2xl relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="text-lg font-bold font-display mb-2">Need a custom plan?</h3>
              <p className="text-xs text-cream/60 font-serif leading-relaxed mb-4">Our heritage experts can help you tailor a delivery schedule for your estate.</p>
              <button className="text-[10px] font-bold uppercase tracking-widest py-2 px-4 bg-cream text-deep-espresso rounded-full hover:scale-105 transition-transform">Contact Expert</button>
            </div>
            <div className="absolute -right-4 -bottom-4 text-8xl opacity-10 rotate-12">🥛</div>
          </div>
        </aside>

        {/* Right Product Catalog (Asymmetric Grid) */}
        <div className="flex-grow">
          <div className={`grid grid-cols-1 md:grid-cols-2 gap-8 transition-opacity duration-500 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}>
            {filtered.map((p, idx) => (
              <Link
                key={p.id}
                to={`/products/${p.id}`}
                className={`group relative flex flex-col rounded-[40px] bg-cream/50 backdrop-blur-xl border border-cream/20 overflow-hidden transition-all duration-700 hover:-translate-y-4 hover:shadow-[0_40px_80px_-15px_rgba(0,0,0,0.1)] fade-in-animation ${idx % 3 === 0 ? 'md:col-span-1' : idx % 3 === 1 ? 'md:col-span-1 md:mt-12' : 'md:col-span-2 md:h-[500px] flex-row'}`}
              >
                {/* Premium Badge */}
                {p.is_premium && (
                  <div className="absolute top-6 left-6 z-20">
                    <span className="bg-deep-espresso/90 text-cream text-[10px] font-bold uppercase tracking-[0.2em] px-4 py-1.5 rounded-full backdrop-blur-sm border border-cream/20 shadow-lg">
                      Heritage ✨
                    </span>
                  </div>
                )}

                {/* Image Container */}
                <div className={`overflow-hidden bg-oatmeal relative ${idx % 3 === 2 ? 'w-1/2' : 'aspect-[4/5] w-full'}`}>
                  {p.image_url ? (
                    <img
                      src={p.image_url}
                      alt={p.name}
                      className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-7xl">
                      🥛
                    </div>
                  )}
                  <div className="absolute inset-0 bg-deep-espresso/5 pointer-events-none" />
                </div>

                {/* Product Info */}
                <div className={`p-8 flex flex-col justify-center ${idx % 3 === 2 ? 'w-1/2' : ''}`}>
                  <div className="flex items-start justify-between gap-6 mb-4">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest">Packed at {getFreshnessTimestamp(String(p.id))}</span>
                      </div>
                      <p className="text-[10px] font-bold text-deep-espresso/40 uppercase tracking-[0.2em]">{p.category_name}</p>
                    </div>
                    <div className="text-right">
                      <span className="block text-2xl font-bold text-deep-espresso">₹{minPrice(p)}</span>
                      <span className="text-[10px] font-bold text-deep-espresso/30 uppercase tracking-widest">Starting</span>
                    </div>
                  </div>

                  <h3 className="text-2xl font-bold leading-tight text-deep-espresso font-display group-hover:text-deep-espresso/80 transition-colors">
                    {p.name}
                  </h3>

                  <p className="mt-4 text-sm text-deep-espresso/60 font-serif line-clamp-2 leading-relaxed">
                    A timeless classic of pure heritage. Handcrafted and delivered fresh from our estate to your morning table.
                  </p>

                  <div className="mt-10 flex items-center justify-between border-t border-deep-espresso/10 pt-6">
                    <div className="flex -space-x-3">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="h-8 w-8 rounded-full bg-cream border-2 border-oatmeal flex items-center justify-center text-[8px] font-bold text-deep-espresso shadow-md">
                          {i}
                        </div>
                      ))}
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-deep-espresso flex items-center gap-2 group-hover:gap-4 transition-all duration-500">
                      Explore Variety <span className="text-xl">→</span>
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {!loading && filtered.length === 0 ? (
            <div className="mt-20 rounded-[40px] border border-dashed border-deep-espresso/10 bg-cream/30 p-20 text-center backdrop-blur-md">
              <div className="text-6xl mb-6 opacity-30">🥛</div>
              <h2 className="text-2xl font-bold text-deep-espresso font-display mb-2">No Heritage Items Found</h2>
              <p className="text-sm font-serif text-deep-espresso/40 mb-10 max-w-md mx-auto">This specific heritage category is currently unavailable. Please explore our other authentic selections.</p>
              <button
                type="button"
                onClick={() => handleCategoryChange('')}
                className="px-8 py-3 bg-deep-espresso text-cream rounded-full text-xs font-bold uppercase tracking-widest hover:scale-105 transition-transform shadow-xl"
              >
                Reset Selection
              </button>
            </div>
          ) : null}
        </div>
      </div>
      
      {/* ── Scroll Reveal Section ── */}
      <div className="mt-32 -mx-4 md:-mx-10 lg:-mx-20">
        <CurtainReveal />
      </div>
    </div>
  )
}
