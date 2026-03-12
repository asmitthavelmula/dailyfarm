import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ReviewPopUp({ isOpen, onClose, productName, orderId }) {
    const [rating, setRating] = useState(0);
    const [hover, setHover] = useState(0);
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const handleSubmit = async () => {
        if (rating === 0) return;
        setIsSubmitting(true);

        // Simulate API call
        setTimeout(() => {
            setIsSubmitting(false);
            setIsSuccess(true);
            setTimeout(() => {
                onClose();
                // Reset for next time
                setRating(0);
                setComment('');
                setIsSuccess(false);
            }, 2000);
        }, 1500);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="bg-white rounded-[32px] shadow-2xl w-full max-w-lg overflow-hidden relative"
                    >
                        {/* Background pattern */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-green-50 rounded-full -mr-16 -mt-16 opacity-50" />

                        <div className="p-8 relative">
                            <button
                                onClick={onClose}
                                className="absolute top-6 right-6 w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-colors"
                            >
                                ✕
                            </button>

                            {!isSuccess ? (
                                <>
                                    <div className="mb-8">
                                        <span className="text-[10px] font-bold text-green-600 uppercase tracking-widest bg-green-50 px-3 py-1.5 rounded-lg mb-4 inline-block">Heritage Feedback</span>
                                        <h2 className="text-3xl font-extrabold text-slate-900 leading-tight">Rate your experience with <br /><span className="text-green-600">{productName || 'this product'}</span></h2>
                                    </div>

                                    <div className="space-y-8">
                                        {/* Star Rating */}
                                        <div className="flex justify-center gap-3">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <button
                                                    key={star}
                                                    onMouseEnter={() => setHover(star)}
                                                    onMouseLeave={() => setHover(0)}
                                                    onClick={() => setRating(star)}
                                                    className="text-4xl transition-all duration-200 transform hover:scale-125"
                                                >
                                                    <span className={`${star <= (hover || rating) ? 'text-amber-400 shadow-amber-200' : 'text-slate-100'}`}>
                                                        ★
                                                    </span>
                                                </button>
                                            ))}
                                        </div>

                                        <div className="space-y-3">
                                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Share more details (Optional)</label>
                                            <textarea
                                                value={comment}
                                                onChange={(e) => setComment(e.target.value)}
                                                placeholder="Was the milk fresh? How was the delivery?"
                                                className="w-full h-32 bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-green-500 focus:bg-white outline-none transition-all resize-none font-medium"
                                            />
                                        </div>

                                        <button
                                            onClick={handleSubmit}
                                            disabled={rating === 0 || isSubmitting}
                                            className="w-full h-16 bg-slate-900 text-white rounded-2xl text-xs font-bold uppercase tracking-widest shadow-xl shadow-slate-200 hover:shadow-2xl transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3"
                                        >
                                            {isSubmitting ? (
                                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            ) : 'Submit Heritage Review'}
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <div className="py-12 text-center space-y-6">
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center text-4xl text-white mx-auto shadow-xl shadow-green-100"
                                    >
                                        ✓
                                    </motion.div>
                                    <div className="space-y-2">
                                        <h3 className="text-2xl font-bold text-slate-900">Review Recorded!</h3>
                                        <p className="text-sm text-slate-500 font-medium">Thank you for helping us maintain <br />heritage quality standards.</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
