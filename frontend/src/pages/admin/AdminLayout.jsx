import { NavLink, Outlet } from 'react-router-dom'

export default function AdminLayout() {
  const linkClass = ({ isActive }) =>
    `px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${isActive
      ? 'bg-cream/25 text-deep-espresso shadow-md backdrop-blur-md'
      : 'text-deep-espresso/70 hover:bg-cream/15 hover:text-deep-espresso'
    }`

  return (
    <div className="content-wrapper min-h-screen flex flex-col">
      <header className="bg-cream/70 backdrop-filter backdrop-blur-lg border-b border-cream/20 shadow-lg">
        <div className="container-app flex items-center justify-between py-3.5">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-cream/20 text-base font-extrabold text-deep-espresso backdrop-blur-md shadow-inner border border-deep-espresso/10">
              ⚙️
            </div>
            <div>
              <div className="text-base font-bold tracking-widest text-deep-espresso font-display uppercase">Admin Panel</div>
              <div className="text-[10px] text-deep-espresso/60 uppercase tracking-tighter">DairyFarm Management</div>
            </div>
          </div>
          <nav className="flex items-center gap-1.5">
            <NavLink to="/admin/products" className={linkClass}>Products</NavLink>
            <NavLink to="/admin/categories" className={linkClass}>Categories</NavLink>
            <NavLink to="/admin/orders" className={linkClass}>Orders</NavLink>
            <NavLink to="/admin/payments" className={linkClass}>Payments</NavLink>
            <NavLink to="/admin/customers" className={linkClass}>Customers</NavLink>
          </nav>
        </div>
      </header>

      <main className="flex-grow container-app py-8">
        <Outlet />
      </main>
    </div>
  )
}
