import React from 'react';
import { motion } from 'framer-motion';

export default function OrderSuccessAnimation({ onComplete }) {
  return (
    <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-deep-espresso overflow-hidden px-8">
      {/* Background Animated Elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-4xl opacity-10"
            initial={{
              x: Math.random() * window.innerWidth,
              y: window.innerHeight + 100
            }}
            animate={{
              y: -100,
              rotate: 360
            }}
            transition={{
              duration: Math.random() * 5 + 5,
              repeat: Infinity,
              delay: Math.random() * 5,
              ease: "linear"
            }}
          >
            {i % 2 === 0 ? '🥛' : '🌿'}
          </motion.div>
        ))}
      </div>

      <div className="relative z-10 text-center max-w-lg">
        {/* Success Circle */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.2 }}
          className="w-32 h-32 rounded-full bg-emerald-500 flex items-center justify-center mx-auto mb-10 shadow-[0_0_50px_rgba(16,185,129,0.3)]"
        >
          <motion.svg
            className="w-16 h-16 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.5, delay: 0.8 }}
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </motion.svg>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
          className="text-5xl font-bold text-cream font-display mb-6 tracking-tight"
        >
          The Harvest is Yours
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4 }}
          className="text-xl text-cream/60 font-serif italic mb-10 leading-relaxed"
        >
          "Your order has been recorded in our heritage ledger. Fresh dairy will be at your doorstep by tomorrow morning."
        </motion.p>

        {/* E-Bill Notification Toast */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 2.0 }}
          className="bg-white/10 border border-white/20 backdrop-blur-md text-white rounded-2xl py-4 px-6 mb-12 inline-flex items-center gap-4 shadow-2xl"
        >
          <div className="text-3xl bg-white/20 p-2 rounded-xl">📱</div>
          <div className="text-left">
            <p className="text-sm font-extrabold tracking-wide uppercase">E-Bill Dispatched</p>
            <p className="text-xs text-white/80 mt-0.5">You will receive your detailed bill on your registered mobile number shortly.</p>
          </div>
        </motion.div>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.5 }}
          onClick={onComplete}
          className="group relative px-12 py-5 bg-emerald-500 text-white rounded-2xl text-xs font-bold tracking-[0.3em] uppercase transition-all duration-500 hover:shadow-[0_20px_40px_rgba(16,185,129,0.4)] hover:scale-105 active:scale-95"
        >
          View Your Ledger
        </motion.button>
      </div>

      <div className="absolute inset-0 z-0 pointer-events-none opacity-5 texture-grain" />
    </div>
  );
}
