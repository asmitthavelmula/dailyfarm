import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'

export default function Layout() {
  return (
    <div className="content-wrapper min-h-screen flex flex-row">
      <Navbar />
      <div className="flex-grow flex flex-col ml-20 transition-all duration-500">
        <main className="flex-grow container-app py-12 px-6">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  )
}
