import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';

export function DetailScene() {
  const [showDailyLine, setShowDailyLine] = useState(false);
  const [closing, setClosing] = useState(false);
  useSceneTimer([
    { time: 1260, callback: () => setShowDailyLine(true) },
    { time: 2550, callback: () => setClosing(true) },
  ]);

  return (
    <motion.section
      className="vera-scene detail-scene"
      initial={{ opacity: 0.65, scale: 1.12 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.08, transition: { duration: 0.3, ease: [0.7, 0, 0.84, 0] } }}
      transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="detail-photo">
        <img src={`${import.meta.env.BASE_URL}images/vera-leather-macro.jpg`} alt="" />
        <div className="detail-photo-edge" />
      </div>
      <div className="detail-warm-panel" />
      <div className="detail-side-image">
        <img src={`${import.meta.env.BASE_URL}images/vera-hero.jpg`} alt="حقيبة VÉRA في أجواء الدار" />
      </div>
      <motion.div
        className="detail-light"
        initial={{ x: '-70%', opacity: 0 }}
        animate={{ x: '70%', opacity: [0, 0.85, 0] }}
        transition={{ duration: 1.15, delay: 0.18, ease: 'easeInOut' }}
      />
      <div className="detail-copy" dir="rtl">
        <motion.h2
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.32, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          تفاصيل تستحق
          <br />
          التوقف.
        </motion.h2>
        <motion.p
          key={showDailyLine ? 'daily' : 'initial'}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          {showDailyLine ? 'جمال يرافق يومكِ.' : ''}
        </motion.p>
        <motion.div
          className="detail-rule"
          initial={{ scaleX: 0, transformOrigin: 'right' }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.5, duration: 0.6 }}
        />
      </div>
      <svg className="detail-trace" viewBox="0 0 1000 600" aria-hidden="true">
        <motion.path
          d="M 785 520 C 760 390, 660 320, 565 306 C 445 288, 345 355, 230 340"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 0.85 }}
          transition={{ delay: 0.45, duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <motion.div
        className="detail-aperture"
        initial={{ scale: 0.28, opacity: 0 }}
        animate={closing ? { scale: 2.7, opacity: 0 } : { scale: 0.28, opacity: 0 }}
        transition={{ duration: 0.6, ease: [0.18, 0.78, 0.25, 1] }}
      />
    </motion.section>
  );
}
