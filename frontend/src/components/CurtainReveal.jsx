import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

export default function CurtainReveal() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end end"]
  });

  // Transform for the curtains (left and right)
  const leftCurtainX = useTransform(scrollYProgress, [0.5, 1], ["0%", "-100%"]);
  const rightCurtainX = useTransform(scrollYProgress, [0.5, 1], ["0%", "100%"]);
  
  // Transform for the text scaling and opacity
  const textScale = useTransform(scrollYProgress, [0.6, 1], [0.8, 1.2]);
  const textOpacity = useTransform(scrollYProgress, [0.6, 1], [0, 1]);

  return (
    <div 
      ref={containerRef} 
      className="relative h-[100vh] w-full bg-deep-espresso overflow-hidden flex items-center justify-center"
    >
      {/* The Revealed Content */}
      <motion.div 
        style={{ scale: textScale, opacity: textOpacity }}
        className="relative z-10 text-center"
      >
        <h2 className="text-[15vw] font-black text-emerald-400 font-display leading-none tracking-tighter uppercase">
          Dairy Farm
        </h2>
        <p className="text-cream/40 font-serif italic text-2xl mt-4 tracking-widest">
          EST. 1926 • HERITAGE PURITY
        </p>
      </motion.div>

      {/* Left Curtain */}
      <motion.div 
        style={{ x: leftCurtainX }}
        className="absolute top-0 left-0 h-full w-1/2 bg-deep-espresso z-20 border-r border-cream/10 flex items-center justify-end"
      >
        <div className="mr-[-5vw] text-[15vw] font-black text-cream/5 uppercase pointer-events-none select-none">
          DAIRY
        </div>
      </motion.div>

      {/* Right Curtain */}
      <motion.div 
        style={{ x: rightCurtainX }}
        className="absolute top-0 right-0 h-full w-1/2 bg-deep-espresso z-20 border-l border-cream/10 flex items-center justify-start"
      >
        <div className="ml-[-5vw] text-[15vw] font-black text-cream/5 uppercase pointer-events-none select-none">
          FARM
        </div>
      </motion.div>

      {/* Subtle Grain Overlay for Curtains */}
      <div className="absolute inset-0 z-30 pointer-events-none opacity-10 texture-grain" />
    </div>
  );
}
