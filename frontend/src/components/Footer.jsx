import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-slate-50 border-t border-slate-100 text-slate-600 mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-4 lg:grid-cols-5">

          {/* Brand Section */}
          <div className="md:col-span-2 space-y-6">
            <Link to="/" className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-green-500 text-white shadow-lg">
                🥛
              </div>
              <div className="leading-tight">
                <div className="text-xl font-extrabold tracking-tight text-slate-900 uppercase">DairyFarm</div>
                <div className="text-[10px] text-green-600 font-bold uppercase tracking-widest mt-0.5">Fresh Farm-to-Home</div>
              </div>
            </Link>
            <p className="text-sm leading-relaxed max-w-sm">
              Pure heritage, modern delivery. We bring the freshness of the farm directly to your doorstep with zero compromise on quality.
            </p>
            <div className="flex items-center gap-4">
              <span className="text-xs font-bold text-slate-400">FOLLOW US</span>
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center cursor-pointer hover:bg-green-50 hover:border-green-100 transition-colors">f</div>
                <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center cursor-pointer hover:bg-green-50 hover:border-green-100 transition-colors">ig</div>
                <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center cursor-pointer hover:bg-green-50 hover:border-green-100 transition-colors">tw</div>
              </div>
            </div>
          </div>

          {/* Shop */}
          <div className="space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-900">Shop</h3>
            <ul className="space-y-3 text-sm">
              <li><Link to="/" className="hover:text-green-600 transition-colors">Milk Bottles</Link></li>
              <li><Link to="/" className="hover:text-green-600 transition-colors">Fresh Paneer</Link></li>
              <li><Link to="/" className="hover:text-green-600 transition-colors">Pure Ghee</Link></li>
              <li><Link to="/" className="hover:text-green-600 transition-colors">Dairy Desserts</Link></li>
            </ul>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-900">Experience</h3>
            <ul className="space-y-3 text-sm">
              <li><Link to="/login" className="hover:text-green-600 transition-colors">Member Login</Link></li>
              <li><Link to="/signup" className="hover:text-green-600 transition-colors">Join the Farm</Link></li>
              <li><Link to="/cart" className="hover:text-green-600 transition-colors">Quick Cart</Link></li>
              <li><Link to="/dashboard/orders" className="hover:text-green-600 transition-colors">Order History</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div className="space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-900">Help</h3>
            <ul className="space-y-3 text-sm">
              <li><a href="#" className="hover:text-green-600 transition-colors">Farm Visit</a></li>
              <li><a href="#" className="hover:text-green-600 transition-colors">Support Center</a></li>
              <li><a href="#" className="hover:text-green-600 transition-colors">Contact Us</a></li>
              <li><a href="#" className="hover:text-green-600 transition-colors">Privacy</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-xs font-medium text-slate-400">
            © 2026 DairyFarm. Officially Fresh 👨‍🌾
          </p>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">All Systems Fresh</span>
            </div>
            <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">v2.0.0 Stable</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
