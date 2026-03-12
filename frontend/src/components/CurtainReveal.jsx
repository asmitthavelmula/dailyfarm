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
      className="relative h-[100vh] w-full bg-slate-900 overflow-hidden flex items-center justify-center"
    >
      {/* The Revealed Content */}
      <motion.div
        style={{ scale: textScale, opacity: textOpacity }}
        className="relative z-10 text-center"
      >
        <h2 className="text-[15vw] font-black text-green-400 font-sans leading-none tracking-tighter uppercase">
          Fresh Farm
        </h2>
        <p className="text-white/40 font-bold uppercase text-2xl mt-4 tracking-[0.5em]">
          PURE • LOCAL • DAILY
        </p>
      </motion.div>

      {/* Left Curtain */}
      <motion.div
        style={{ x: leftCurtainX }}
        className="absolute top-0 left-0 h-full w-1/2 bg-slate-900 z-20 border-r border-white/5 flex items-center justify-end"
      >
        <div className="mr-[-5vw] text-[15vw] font-black text-white/5 uppercase pointer-events-none select-none">
          FRESH
        </div>
      </motion.div>

      {/* Right Curtain */}
      <motion.div
        style={{ x: rightCurtainX }}
        className="absolute top-0 right-0 h-full w-1/2 bg-slate-900 z-20 border-l border-white/5 flex items-center justify-start"
      >
        <div className="ml-[-5vw] text-[15vw] font-black text-white/5 uppercase pointer-events-none select-none">
          FARM
        </div>
      </motion.div>

      {/* Subtle Grain Overlay for Curtains */}
      <div className="absolute inset-0 z-30 pointer-events-none opacity-5 texture-grain" />
    </div>
  );
}
