import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const planTiers = [
  { value: 'monthly', label: '1 Month', duration: '30 Days', priceKey: 'monthly_price', description: 'Freshly harvested daily for a month.' },
  { value: 'quarterly', label: '3 Months', duration: '90 Days', priceKey: 'quarterly_price', description: 'The traditional household choice.', isPopular: true },
  { value: 'yearly', label: '1 Year', duration: '365 Days', priceKey: 'yearly_price', description: 'The complete heritage experience.', isBestValue: true },
];

export default function SubscriptionComponent({ product, selectedPlan, onPlanChange }) {
  if (!product) return null;

  // Only show for Cow Milk or Buffalo Milk
  const isEligible = product.category_name === 'Cow Milk' || product.category_name === 'Buffalo Milk' || 
                    product.category === 'milk';

  if (!isEligible) return null;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold tracking-[0.2em] uppercase text-deep-espresso/40">Subscription Journey</h3>
        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest bg-emerald-50 px-2 py-1 rounded-md">Save up to 15%</span>
      </div>
      
      <div className="relative pl-12 space-y-10">
        {/* Vertical Timeline Line */}
        <div className="absolute left-[15px] top-2 bottom-2 w-[2px] bg-deep-espresso/10">
          <motion.div 
            className="w-full bg-deep-espresso"
            initial={false}
            animate={{ 
              height: selectedPlan === 'monthly' ? '0%' : selectedPlan === 'quarterly' ? '50%' : '100%' 
            }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          />
        </div>

        {planTiers.map((tier, index) => {
          const isActive = selectedPlan === tier.value;
          
          return (
            <div 
              key={tier.value}
              className="relative cursor-pointer group"
              onClick={() => onPlanChange(tier.value)}
            >
              {/* Timeline Dot */}
              <div className="absolute -left-[45px] top-1 z-10">
                <motion.div 
                  className={`w-8 h-8 rounded-full border-4 flex items-center justify-center transition-colors duration-300 ${
                    isActive ? 'border-deep-espresso bg-white' : 'border-transparent bg-deep-espresso/10 group-hover:bg-deep-espresso/20'
                  }`}
                  animate={{ scale: isActive ? 1.2 : 1 }}
                >
                  {isActive && (
                    <motion.div 
                      layoutId="activeDot"
                      className="w-2 h-2 rounded-full bg-deep-espresso"
                    />
                  )}
                </motion.div>
              </div>

              <div className={`transition-all duration-500 ${isActive ? 'translate-x-2' : 'opacity-60 hover:opacity-100'}`}>
                <div className="flex items-center gap-4 mb-2">
                  <span className={`text-xl font-bold font-display ${isActive ? 'text-deep-espresso' : 'text-deep-espresso/60'}`}>
                    {tier.label}
                  </span>
                  {tier.isPopular && (
                    <span className="text-[8px] font-bold uppercase tracking-tighter px-2 py-0.5 rounded-full bg-deep-espresso text-cream">
                      Most Popular
                    </span>
                  )}
                  {tier.isBestValue && (
                    <span className="text-[8px] font-bold uppercase tracking-tighter px-2 py-0.5 rounded-full bg-amber-600 text-white">
                      Best Value
                    </span>
                  )}
                </div>
                
                <p className="text-sm text-deep-espresso/50 font-serif max-w-xs mb-4">
                  {tier.description}
                </p>

                <AnimatePresence mode="wait">
                  {isActive && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex items-baseline gap-2"
                    >
                      <span className="text-2xl font-bold text-deep-espresso">₹{Number(product[tier.priceKey])}</span>
                      <span className="text-xs text-deep-espresso/40 font-bold tracking-widest uppercase">/ {tier.duration}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
