import React from 'react';
import { motion } from 'framer-motion';

export const MilkGlassLoader = () => {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="relative w-20 h-32 border-x-4 border-b-4 border-deep-espresso/20 rounded-b-xl overflow-hidden">
        {/* Milk Filling Animation */}
        <motion.div 
          className="absolute bottom-0 left-0 right-0 bg-white"
          initial={{ height: "0%" }}
          animate={{ height: "90%" }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
            repeatType: "reverse"
          }}
        />
        
        {/* Bubbles */}
        {[1, 2, 3].map((i) => (
          <motion.div
            key={i}
            className="absolute bottom-2 w-2 h-2 bg-white/40 rounded-full"
            style={{ left: `${20 * i}%` }}
            animate={{
              y: [-10, -80],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              delay: i * 0.4,
              ease: "easeOut"
            }}
          />
        ))}
      </div>
      <motion.p 
        className="mt-8 text-xs font-bold tracking-[0.3em] uppercase text-deep-espresso/40"
        animate={{ opacity: [0.3, 1, 0.3] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        Harvesting Freshness
      </motion.p>
    </div>
  );
};

export const RisingSunLoader = () => {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="relative w-40 h-20 overflow-hidden border-b-2 border-deep-espresso/10">
        {/* Sun */}
        <motion.div 
          className="absolute bottom-[-20px] left-1/2 -translate-x-1/2 w-16 h-16 bg-amber-400 rounded-full shadow-[0_0_40px_rgba(251,191,36,0.4)]"
          animate={{
            y: [20, -40, 20],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        
        {/* Rolling Hills (Simplified SVG) */}
        <div className="absolute bottom-0 w-full h-8 bg-emerald-800/20 rounded-t-[100%] z-10" />
        <div className="absolute bottom-0 w-3/4 left-[-10%] h-6 bg-emerald-900/10 rounded-t-[100%] z-20" />
      </div>
      <motion.p 
        className="mt-8 text-xs font-bold tracking-[0.3em] uppercase text-deep-espresso/40"
        animate={{ opacity: [0.3, 1, 0.3] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        A New Morning
      </motion.p>
    </div>
  );
};
