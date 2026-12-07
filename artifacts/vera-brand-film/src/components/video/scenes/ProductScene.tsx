import { motion } from 'framer-motion';

const image = (name: string) => `${import.meta.env.BASE_URL}images/${name}`;

export function ProductScene() {
  return (
    <motion.section
      className="vera-scene product-scene"
      initial={{ clipPath: 'circle(18% at 72% 50%)', opacity: 0.8 }}
      animate={{ clipPath: 'circle(120% at 72% 50%)', opacity: 1 }}
      exit={{ scale: 1.1, opacity: 0, transition: { duration: 0.3, ease: [0.7, 0, 0.84, 0] } }}
      transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="product-panel" />
      <motion.div
        className="product-orbit"
        initial={{ rotate: -24, scale: 0.74, opacity: 0 }}
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.18, 0.78, 0.25, 1] }}
      />
      <motion.img
        className="product-hero"
        src={image('vera-cognac-cutout.png')}
        alt="حقيبة يد نسائية بلون الكونياك"
        initial={{ scale: 0.8, y: '2vh', opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ duration: 0.72, delay: 0.04, ease: [0.18, 0.78, 0.25, 1] }}
      />
      <motion.img
        className="product-secondary"
        src={image('vera-product-2.jpg')}
        alt=""
        initial={{ opacity: 0, rotate: 3, x: '1vw' }}
        animate={{ opacity: 1, rotate: 0, x: 0 }}
        transition={{ delay: 0.42, duration: 0.42 }}
      />
      <div className="product-copy" dir="rtl">
        <motion.span
          className="product-number"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.35 }}
        >
          01 / حقيبة إليان
        </motion.span>
        <motion.h2
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          حقائب <span>VÉRA</span>
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.88, duration: 0.35 }}
        >
          مصمّمة ليومكِ
        </motion.p>
        <motion.div
          className="product-copy-rule"
          initial={{ scaleX: 0, transformOrigin: 'right' }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.48, duration: 0.48 }}
        />
      </div>
    </motion.section>
  );
}
