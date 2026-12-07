import { motion } from 'framer-motion';
import { useState } from 'react';
import { useSceneTimer } from '@/lib/video';

export function BrandScene() {
  const [closing, setClosing] = useState(false);
  useSceneTimer([{ time: 2700, callback: () => setClosing(true) }]);

  return (
    <motion.section
      className="vera-scene brand-scene"
      initial={{ clipPath: 'inset(0 0 100% 0)', opacity: 0.6 }}
      animate={{ clipPath: 'inset(0 0 0% 0)', opacity: 1 }}
      exit={{ clipPath: 'inset(0 0 0 100%)', opacity: 0, transition: { duration: 0.34, ease: [0.7, 0, 0.84, 0] } }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="brand-grain" />
      <motion.div
        className="brand-arc"
        initial={{ rotate: -30, scale: 0.7, opacity: 0.25 }}
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        transition={{ duration: 1.2, ease: [0.18, 0.78, 0.25, 1] }}
      />
      <motion.div
        className="brand-lockup"
        initial={{ scale: 0.88, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.12, duration: 0.62, ease: [0.18, 0.78, 0.25, 1] }}
      >
        <div className="brand-wordmark">VÉRA</div>
        <div className="brand-tagline" dir="rtl">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.83, duration: 0.4 }}
          >
            أناقة
          </motion.span>
          <motion.span
            className="tagline-rest"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.27, duration: 0.4 }}
          >
            في كل تفصيل
          </motion.span>
        </div>
      </motion.div>
      <motion.div
        className="brand-stroke"
        initial={{ scaleX: 0, transformOrigin: 'center' }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.55, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.div
        className="brand-fold"
        initial={{ y: '100%', opacity: 0 }}
        animate={closing ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      />
    </motion.section>
  );
}
