import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';

const image = (name: string) => `${import.meta.env.BASE_URL}images/${name}`;

export function CtaScene() {
  const [closingPush, setClosingPush] = useState(false);
  useSceneTimer([{ time: 2100, callback: () => setClosingPush(true) }]);

  return (
    <motion.section
      className="vera-scene cta-scene"
      initial={{ clipPath: 'inset(0 0 0 100%)', opacity: 0.8 }}
      animate={{ clipPath: 'inset(0 0 0 0%)', opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.28, ease: [0.7, 0, 0.84, 0] } }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="cta-chocolate-block" />
      <div className="cta-image-frame">
        <motion.img
          src={image('vera-product-1.jpg')}
          alt="حقيبة إليان من VÉRA"
          initial={{ scale: 1.12, opacity: 0 }}
          animate={closingPush ? { scale: 2.65, opacity: 0.18, x: '3%' } : { scale: 1, opacity: 1 }}
          transition={{
            duration: closingPush ? 0.38 : 0.82,
            ease: closingPush ? [0.18, 0.78, 0.25, 1] : [0.18, 0.78, 0.25, 1],
          }}
        />
      </div>
      <motion.img
        className="cta-cutout"
        src={image('vera-cognac-cutout.png')}
        alt=""
        initial={{ scale: 0.82, y: '2vh', opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ delay: 0.08, duration: 0.72, ease: [0.18, 0.78, 0.25, 1] }}
      />
      <div className="cta-copy" dir="rtl">
        <motion.div
          className="cta-wordmark"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.24, duration: 0.44 }}
        >
          VÉRA
        </motion.div>
        <motion.div
          className="cta-rule"
          initial={{ scaleX: 0, transformOrigin: 'right' }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.45, duration: 0.55 }}
        />
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.42, duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
        >
          اكتشفي مجموعة
          <br />
          VÉRA
        </motion.h2>
      </div>
      <motion.div
        className="cta-gold-line"
        initial={{ scaleX: 0, transformOrigin: 'right' }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.38, duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
      />
    </motion.section>
  );
}
