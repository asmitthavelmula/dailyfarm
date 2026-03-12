import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const planTiers = [
  { value: 'one_time', label: 'One Time', duration: '1 Day', priceKey: 'one_time_price', description: 'Just a single delivery, no strings attached.' },
  { value: 'monthly', label: '1 Month', duration: '30 Days', priceKey: 'monthly_price', description: 'Freshly harvested daily for a month.' },
  { value: 'quarterly', label: '3 Months', duration: '90 Days', priceKey: 'quarterly_price', description: 'The traditional household choice.', isPopular: true },
  { value: 'yearly', label: '1 Year', duration: '365 Days', priceKey: 'yearly_price', description: 'The complete farm experience.', isBestValue: true },
];

export default function SubscriptionComponent({ product, selectedPlan, onPlanChange }) {
  if (!product) return null;

  // Only show for Milk categories
  const cat = (product.category_name || '').toLowerCase();
  const isEligible = cat.includes('milk') && (cat.includes('cow') || cat.includes('buffalo')) ||
    product.category === 'cow_milk' || product.category === 'buffalo_milk';

  if (!isEligible) return null;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h3 className="text-[10px] font-bold tracking-[0.2em] uppercase text-slate-400">Subscription Journey</h3>
        <span className="text-[10px] font-bold text-green-600 uppercase tracking-widest bg-green-50 px-2 py-1 rounded-lg">Save up to 15%</span>
      </div>

      <div className="relative pl-12 space-y-10">
        {/* Vertical Timeline Line */}
        <div className="absolute left-[15px] top-2 bottom-2 w-[2px] bg-slate-100">
          <motion.div
            className="w-full bg-green-500"
            initial={false}
            animate={{
              height: selectedPlan === 'one_time' ? '0%' : selectedPlan === 'monthly' ? '33%' : selectedPlan === 'quarterly' ? '66%' : '100%'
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
              {/* Timeline Dot (Bubble) */}
              <div className="absolute -left-[45px] top-1 z-10">
                <motion.div
                  className={`w-8 h-8 rounded-full border-4 flex items-center justify-center transition-colors duration-300 ${isActive ? 'border-slate-900 bg-white shadow-lg' : 'border-transparent bg-slate-100 group-hover:bg-slate-200'
                    }`}
                  animate={{ scale: isActive ? 1.2 : 1 }}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeDot"
                      className="w-2.5 h-2.5 rounded-full bg-green-500"
                    />
                  )}
                </motion.div>
              </div>

              <div className={`transition-all duration-500 ${isActive ? 'translate-x-2' : 'opacity-60 hover:opacity-100'}`}>
                <div className="flex items-center gap-4 mb-2">
                  <span className={`text-xl font-extrabold ${isActive ? 'text-slate-900' : 'text-slate-400'}`}>
                    {tier.label}
                  </span>
                  {tier.isPopular && (
                    <span className="text-[8px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-slate-900 text-white">
                      Popular
                    </span>
                  )}
                  {tier.isBestValue && (
                    <span className="text-[8px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-green-500 text-white">
                      Best Value
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-500 font-medium max-w-xs mb-3">
                  {tier.description}
                </p>

                <AnimatePresence mode="wait">
                  {isActive && (
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      className="flex flex-wrap items-baseline gap-4 mt-2"
                    >
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-extrabold text-slate-900">₹{Number(product[tier.priceKey])}</span>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                          {tier.value === 'one_time' ? '/ Delivery' : '/ Day'}
                        </span>
                      </div>

                      {tier.value !== 'one_time' && (
                        <>
                          <span className="hidden sm:inline text-slate-300">|</span>
                          <div className="flex items-baseline gap-1">
                            <span className="text-xl font-bold text-green-600">₹{Number(product[tier.priceKey]) * parseInt(tier.duration, 10)}</span>
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Total</span>
                          </div>
                        </>
                      )}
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
