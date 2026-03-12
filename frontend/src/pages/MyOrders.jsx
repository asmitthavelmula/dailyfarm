import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../app/apiClient'
import { MilkGlassLoader } from '../components/Loader'
import { motion, AnimatePresence } from 'framer-motion'
import ReviewPopUp from '../components/ReviewPopUp'

const statusConfig = {
  pending: { label: 'Pending', cls: 'badge-yellow' },
  processing: { label: 'Processing', cls: 'badge-slate' },
  delivered: { label: 'Delivered', cls: 'badge-cream' },
  cancelled: { label: 'Cancelled', cls: 'badge-red' },
  completed: { label: 'Completed', cls: 'badge-cream' },
}

export default function MyOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reorderingId, setReorderingId] = useState(null)
  const [tracingOrder, setTracingOrder] = useState(null)
  const [reviewingOrder, setReviewingOrder] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const run = async () => {
      setLoading(true)
      setError('')
      try {
        const res = await api.get('/api/orders/')
        const data = Array.isArray(res.data) ? res.data : res.data?.results || []
        setOrders(data)
      } catch (e) {
        setError('Failed to load your heritage history.')
      } finally {
        setLoading(false)
      }
    }

    run()
  }, [])

  const handleReorder = async (orderId) => {
    setReorderingId(orderId)
    try {
      // 1. Fetch full order details to get items
      const res = await api.get(`/api/orders/${orderId}/`)
      const items = res.data.items || []

      // 2. Add each item to cart
      // Note: We do this sequentially to ensure the backend handles them correctly
      for (const item of items) {
        await api.post('/api/cart/add/', {
          product_id: item.product.id,
          quantity: item.quantity,
          plan_type: item.plan_type,
        })
      }

      // 3. Redirect to checkout
      navigate('/checkout')
    } catch (err) {
      console.error('Reorder failed', err)
      alert('Could not complete reorder. Please try again.')
    } finally {
      setReorderingId(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <MilkGlassLoader />
      </div>
    )
  }

  return (
    <div className="space-y-12 py-12 parchment-bg texture-grain min-h-screen">
      <div className="text-center max-w-2xl mx-auto mb-16 relative">
        <button
          onClick={() => window.history.back()}
          className="absolute -left-12 top-0 w-12 h-12 rounded-2xl bg-white border border-deep-espresso/10 flex items-center justify-center text-deep-espresso/40 hover:text-deep-espresso hover:shadow-lg transition-all"
        >
          ←
        </button>
        <h1 className="text-5xl font-bold text-deep-espresso font-display mb-4">The Ledger</h1>
        <p className="text-deep-espresso/50 font-serif italic text-lg">A permanent record of your farm-to-table journey.</p>
        <div className="mt-6 flex justify-center">
          <div className="h-[1px] w-24 bg-deep-espresso/20" />
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6">
        {error ? (
          <div className="card p-6 bg-rose-50 border-rose-100 text-rose-600 text-center rounded-2xl">
            {error}
          </div>
        ) : null}

        {orders.length === 0 && !error ? (
          <div className="text-center py-24 opacity-40">
            <div className="text-7xl mb-6">📜</div>
            <h2 className="text-2xl font-bold text-deep-espresso font-display mb-2">No Entries Found</h2>
            <p className="text-deep-espresso/50 font-serif mb-8">Your ledger is currently blank.</p>
            <Link to="/" className="inline-block border-b-2 border-deep-espresso text-deep-espresso font-bold pb-1 tracking-widest uppercase text-xs">
              Begin Your Journey
            </Link>
          </div>
        ) : (
          <div className="space-y-16">
            {orders.map((o) => {
              const sc = statusConfig[o.status] || { label: o.status, cls: 'badge-oatmeal' }
              const date = new Date(o.created_at).toLocaleDateString('en-US', {
                year: 'numeric', month: 'long', day: 'numeric'
              })

              return (
                <motion.div
                  key={o.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="relative group"
                >
                  {/* Digital Receipt Styling */}
                  <div className="bg-white p-10 shadow-[0_10px_30px_rgba(0,0,0,0.05)] rounded-sm border-t-8 border-deep-espresso relative overflow-hidden">
                    {/* Decorative Heritage Stamp for Completed Orders */}
                    {(o.status === 'completed' || o.status === 'delivered') && (
                      <div className="absolute top-12 right-12 w-24 h-24 border-4 border-emerald-600/20 rounded-full flex items-center justify-center rotate-12 pointer-events-none">
                        <div className="text-[10px] font-bold text-emerald-600/40 uppercase tracking-widest text-center leading-tight">
                          Verified<br />Heritage<br />Quality
                        </div>
                      </div>
                    )}

                    {/* Decorative Serrated Edge (Bottom) */}
                    <div className="absolute bottom-0 left-0 right-0 h-2 bg-repeat-x"
                      style={{ backgroundImage: 'radial-gradient(circle at 4px 8px, transparent 4px, white 4px)', backgroundSize: '8px 8px' }} />

                    {/* Receipt Header */}
                    <div className="flex justify-between items-start mb-12 pb-8 border-b border-dashed border-deep-espresso/10">
                      <div>
                        <h3 className="text-xs font-bold text-deep-espresso/40 uppercase tracking-[0.3em] mb-2">Order Identification</h3>
                        <p className="text-2xl font-bold text-deep-espresso font-display">Ref. #{o.id}</p>
                        <p className="text-xs font-serif text-deep-espresso/40 mt-1 italic">Recorded on {date}</p>
                      </div>
                      <div className="flex flex-col items-end gap-3 z-10">
                        <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${sc.cls} border border-deep-espresso/10 shadow-sm`}>
                          {sc.label}
                        </span>
                        {(o.status === 'completed' || o.status === 'delivered') && (
                          <button
                            onClick={() => {
                              const firstItem = o.items?.[0]?.product?.name || 'Order #' + o.id;
                              setReviewingOrder({ id: o.id, name: firstItem });
                            }}
                            className="text-[10px] font-bold text-green-600 uppercase tracking-widest bg-green-50 px-3 py-1.5 rounded-lg border border-green-100 hover:bg-green-100 transition-colors"
                          >
                            Leave Review
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Receipt Body */}
                    <div className="space-y-4 mb-12">
                      {o.items?.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-start border-b border-deep-espresso/5 pb-3">
                          <div>
                            <p className="text-sm font-bold text-deep-espresso leading-tight">{item.product?.name}</p>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-deep-espresso/50 mt-1">
                              {item.plan_type === 'one_time' ? 'Single' : item.plan_type} • Qty: {item.quantity}
                            </p>
                          </div>
                          <p className="text-sm font-bold text-deep-espresso">₹{item.total_price}</p>
                        </div>
                      ))}

                      <div className="flex justify-between items-end pt-4">
                        <div className="flex-grow border-b border-dotted border-deep-espresso/20 mr-4 h-6" />
                        <div className="text-right">
                          <p className="text-[10px] font-bold text-deep-espresso/30 uppercase tracking-widest mb-1">Settlement Amount</p>
                          <p className="text-4xl font-bold text-deep-espresso font-display">₹{o.total_amount}</p>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-4 pt-8 border-t border-dashed border-deep-espresso/10">
                      <button
                        onClick={() => setTracingOrder(tracingOrder === o.id ? null : o.id)}
                        className="flex-grow md:flex-none inline-flex items-center justify-center gap-2 px-6 py-3 bg-cream text-deep-espresso rounded-xl text-[10px] font-bold uppercase tracking-widest border border-deep-espresso/10 hover:bg-deep-espresso hover:text-cream transition-all duration-300"
                      >
                        <span className="text-base">{tracingOrder === o.id ? '📍' : '🗺️'}</span>
                        <span>{tracingOrder === o.id ? 'Hide Journey' : 'Trace Your Milk'}</span>
                      </button>

                      <Link
                        to={`/dashboard/orders/${o.id}`}
                        className="flex-grow md:flex-none text-center px-6 py-3 border border-deep-espresso/10 text-deep-espresso/60 text-[10px] font-bold uppercase tracking-widest hover:text-deep-espresso transition-colors rounded-xl"
                      >
                        Examine Details
                      </Link>

                      <button
                        onClick={() => handleReorder(o.id)}
                        disabled={reorderingId === o.id}
                        className="flex-grow md:flex-none px-8 py-3 bg-deep-espresso text-cream rounded-xl text-[10px] font-bold uppercase tracking-widest shadow-xl hover:shadow-2xl transition-all active:scale-95 disabled:opacity-50"
                      >
                        {reorderingId === o.id ? 'Processing...' : 'Duplicate Entry'}
                      </button>
                    </div>

                    {/* Stylized Journey Map (Conditional) */}
                    <AnimatePresence>
                      {tracingOrder === o.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-12 p-8 bg-oatmeal/30 rounded-3xl border border-deep-espresso/5 relative overflow-hidden">
                            {/* Animated Background Pulse */}
                            <motion.div
                              className="absolute inset-0 bg-emerald-500/5"
                              animate={{ opacity: [0, 1, 0] }}
                              transition={{ duration: 2, repeat: Infinity }}
                            />

                            <h4 className="relative z-10 text-[10px] font-bold uppercase tracking-[0.2em] text-deep-espresso/40 mb-8 text-center">The Journey Map</h4>

                            <div className="relative z-10 flex justify-between items-center max-w-md mx-auto h-32">
                              {/* Journey Line with Animated Progress */}
                              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-dashed border-t-2 border-dashed border-deep-espresso/10 z-0" />
                              <motion.div
                                className="absolute left-0 top-1/2 -translate-y-1/2 h-[2px] bg-emerald-500 z-0"
                                initial={{ width: "0%" }}
                                animate={{ width: "100%" }}
                                transition={{ duration: 3, ease: "easeInOut" }}
                              />

                              {/* Points */}
                              {[
                                { label: 'The Estate', icon: '🚜', sub: 'Harvested 4:00 AM' },
                                { label: 'The Hub', icon: '🥛', sub: 'Processed 5:30 AM' },
                                { label: 'Your Home', icon: '🏡', sub: 'Arrived 6:45 AM' }
                              ].map((point, idx) => (
                                <motion.div
                                  key={idx}
                                  className="relative z-10 flex flex-col items-center"
                                  initial={{ scale: 0, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  transition={{ delay: idx * 1 }}
                                >
                                  <div className="w-12 h-12 rounded-full bg-white shadow-lg flex items-center justify-center text-xl mb-3 border border-deep-espresso/5">
                                    {point.icon}
                                  </div>
                                  <p className="text-[10px] font-bold text-deep-espresso uppercase tracking-widest">{point.label}</p>
                                  <p className="text-[8px] font-serif text-deep-espresso/40 mt-1 italic whitespace-nowrap">{point.sub}</p>
                                </motion.div>
                              ))}
                            </div>

                            <p className="relative z-10 mt-10 text-[10px] text-center text-deep-espresso/30 font-serif italic">
                              "Verified and recorded on the heritage blockchain."
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Aesthetic Shadow/Layer */}
                  <div className="absolute -bottom-2 left-4 right-4 h-4 bg-black/5 blur-xl -z-10" />
                </motion.div>
              )
            })}
          </div>
        )}
      </div>

      <ReviewPopUp
        isOpen={!!reviewingOrder}
        onClose={() => setReviewingOrder(null)}
        productName={reviewingOrder?.name}
        orderId={reviewingOrder?.id}
      />
    </div>
  )
}
