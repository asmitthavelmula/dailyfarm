import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'

export default function LandingPage({ onEnter }) {
  const [isExiting, setIsExiting] = useState(false)
  const { scrollY } = useScroll()
  
  // Parallax effect: background moves slower than content
  const backgroundY = useTransform(scrollY, [0, 500], [0, 150])
  const contentY = useTransform(scrollY, [0, 500], [0, -50])

  const handleEnter = () => {
    setIsExiting(true)
    setTimeout(() => {
      onEnter()
    }, 800) // Duration of fade-out
  }

  return (
    <div className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden transition-opacity duration-1000 ${isExiting ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
      {/* High-quality background image with Parallax */}
      <motion.div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-110"
        style={{ 
          backgroundImage: "url('https://images.unsplash.com/photo-1500595046743-cd271d694d30?q=80&w=2074&auto=format&fit=crop')",
          y: backgroundY
        }}
      />
      
      {/* Dark overlay for readability */}
      <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" />

      {/* Liquid Wave Animation at Bottom */}
      <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-[0] z-0">
        <svg 
          className="relative block w-[calc(150%+1.3px)] h-[100px] md:h-[180px]" 
          viewBox="0 0 1200 120" 
          preserveAspectRatio="none"
        >
          <motion.path 
            d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V95.8C58.05,115.8,125.69,126,193,120,242.43,115.62,285.66,80,321.39,56.44Z" 
            fill="#FDFBF7"
            animate={{
              d: [
                "M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V95.8C58.05,115.8,125.69,126,193,120,242.43,115.62,285.66,80,321.39,56.44Z",
                "M321.39,76.44c58,10.79,114.16,10.13,172,21.86,82.39,16.72,168.19,37.73,250.45,20.39C823.78,101,906.67,62,985.66,42.83c70.05-18.48,146.53-26.09,214.34-3V120H0V75.8C58.05,55.8,125.69,46,193,52,242.43,56.62,285.66,92,321.39,76.44Z",
                "M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V95.8C58.05,115.8,125.69,126,193,120,242.43,115.62,285.66,80,321.39,56.44Z"
              ]
            }}
            transition={{
              duration: 10,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        </svg>
      </div>

      {/* Content Box with Parallax */}
      <motion.div 
        className="relative z-10 max-w-2xl px-8 py-12 text-center"
        style={{ y: contentY }}
      >
        <div className="card bg-cream/15 backdrop-blur-xl border border-white/20 p-10 md:p-16 rounded-[40px] shadow-2xl scale-in-animation">
          {/* Logo in Landing */}
          <div className="mb-8 flex flex-col items-center gap-3">
            <div className="grid h-16 w-16 place-items-center rounded-2xl bg-cream/20 text-3xl shadow-inner border border-white/30 backdrop-blur-md">
              <span className="float-animation">🐮</span>
            </div>
            <h2 className="text-3xl font-bold tracking-widest text-cream font-display uppercase">DairyFarm</h2>
          </div>

          <h1 className="text-4xl md:text-6xl font-bold text-cream font-display leading-tight mb-6">
            Pure Heritage, <br />
            <span className="italic font-serif font-light text-cream/90">Modern Delivery.</span>
          </h1>
          
          <p className="text-lg md:text-xl text-cream/80 font-serif mb-10 max-w-lg mx-auto leading-relaxed">
            Experience the finest farm-fresh dairy, directly from our pastures to your doorstep.
          </p>

          <button
            onClick={handleEnter}
            className="group relative inline-flex items-center gap-3 px-10 py-4 bg-cream text-deep-espresso rounded-full text-lg font-bold tracking-widest uppercase transition-all duration-500 hover:bg-deep-espresso hover:text-cream hover:scale-105 active:scale-95 shadow-xl overflow-hidden"
          >
            <span className="relative z-10">Enter Farm</span>
            <div className="absolute inset-0 bg-deep-espresso translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
            <span className="relative z-10 group-hover:translate-x-1 transition-transform">→</span>
          </button>
        </div>
      </motion.div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes slowZoom {
          from { transform: scale(1.1); }
          to { transform: scale(1.2); }
        }
        .scale-in-animation {
          animation: scaleIn 1.2s cubic-bezier(0.16, 1, 0.3, 1);
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.9) translateY(20px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}} />
    </div>
  )
}
