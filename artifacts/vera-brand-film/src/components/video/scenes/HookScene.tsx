import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';

const image = (name: string) => `${import.meta.env.BASE_URL}images/${name}`;

export function HookScene() {
  const [aperture, setAperture] = useState(false);
  useSceneTimer([{ time: 1300, callback: () => setAperture(true) }]);

  return (
    <motion.section
      className="vera-scene hook-scene"
      initial={{ opacity: 1, scale: 1.04 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.07, transition: { duration: 0.28, ease: [0.7, 0, 0.84, 0] } }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <img className="hook-macro" src={image('vera-leather-macro.jpg')} alt="" />
      <div className="hook-wash" />
      <motion.img
        className="hook-bag"
        src={image('vera-cognac-cutout.png')}
        alt="حقيبة VÉRA بلون الكونياك"
        initial={{ scale: 1.14, x: '2vw', opacity: 0.22 }}
        animate={{ scale: 1, x: 0, opacity: 1 }}
        transition={{ duration: 0.85, ease: [0.18, 0.78, 0.25, 1] }}
      />
      <div className="hook-copy" dir="rtl">
        <motion.h1>
          <motion.span
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          >
            ما الذي يجعل
          </motion.span>
          <motion.span
            className="hook-emphasis"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.48, duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          >
            الأناقة تُرى؟
          </motion.span>
        </motion.h1>
        <motion.div
          className="hook-rule"
          initial={{ scaleX: 0, transformOrigin: 'right' }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.48, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <motion.div
        className="hook-stitch"
        initial={{ scaleX: 0, transformOrigin: 'left' }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.25, duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.div
        className="hook-aperture"
        initial={{ scale: 0.12, opacity: 0 }}
        animate={aperture ? { scale: 3.45, opacity: 0 } : { scale: 0.12, opacity: 0 }}
        transition={{ duration: 0.32, ease: [0.18, 0.78, 0.25, 1] }}
      />
      <div className="hook-index">01 <span>—</span> 05</div>
    </motion.section>
  );
}
