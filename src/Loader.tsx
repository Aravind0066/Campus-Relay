import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

export default function Loader({ onComplete }: { onComplete: () => void }) {
  const [isReady, setIsReady] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  // Always show loader for debugging / visual verification
  useEffect(() => {
    setIsReady(true);
  }, []);

  if (!isReady) return null;

  // Reduced‑motion fallback – just fade in logo
  if (shouldReduceMotion) {
    return (
      <motion.div
        className="loader-overlay"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ delay: 1.2, duration: 0.4 }}
        onAnimationComplete={() => {
          onComplete();
        }}
      >
        <div className="loader-content">
          <motion.div
            className="loader-brand"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.6 }}
          >
            <span className="logo-mark">↗</span><span>relay</span>
          </motion.div>
        </div>
      </motion.div>
    );
  }

  // Custom easing for the diagonal travel – smooth acceleration then gentle decel
  const travelEase = [0.4, 0, 0.2, 1] as const;

  // Timeline constants (seconds)
  const fadeInDelay = 0.0;
  const travelDelay = 0.25; // after paths appear
  const signalDelayA = 0.40;
  const signalDelayB = 0.45;
  const meetDelay = 1.75; // when signals converge
  const pulseDelay = 1.80;
  const logoDelay = 1.95;
  const logoHold = 0.3; // how long logo stays before transition starts
  const exitDelay = 2.4; // start fade‑out of overlay

  return (
    <motion.div
      className="loader-overlay"
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ delay: exitDelay, duration: 0.4, ease: "easeInOut" }}
      onAnimationComplete={() => {
        onComplete();
      }}
    >
      <div className="loader-content">
        {/* Ambient subtle glow – appears shortly after start */}
        <motion.div
          className="ambient-glow"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.6 }}
        />

        <svg viewBox="0 0 100 100" className="loader-svg" preserveAspectRatio="xMidYMid slice">
          {/* Diagonal Path from Bottom‑Left */}
          <motion.path
            d="M 15 85 L 50 50"
            className="loader-path"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.25, ease: "easeOut", delay: fadeInDelay }}
          />
          {/* Diagonal Path from Top‑Right */}
          <motion.path
            d="M 85 15 L 50 50"
            className="loader-path"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.25, ease: "easeOut", delay: fadeInDelay + 0.05 }}
          />

          {/* Signal travelling from Bottom‑Left */}
          <motion.circle
            r="1.2"
            className="loader-node"
            initial={{ cx: 15, cy: 85, opacity: 0 }}
            animate={{ cx: 50, cy: 50, opacity: [0, 1, 1, 0] }}
            transition={{
              duration: 1.45,
              ease: travelEase,
              delay: signalDelayA,
            }}
          />

          {/* Signal travelling from Top‑Right */}
          <motion.circle
            r="1.2"
            className="loader-node"
            initial={{ cx: 85, cy: 15, opacity: 0 }}
            animate={{ cx: 50, cy: 50, opacity: [0, 1, 1, 0] }}
            transition={{
              duration: 1.40,
              ease: travelEase,
              delay: signalDelayB,
            }}
          />

          {/* Central connection pulse */}
          <motion.circle
            cx="50"
            cy="50"
            r="0"
            className="loader-pulse"
            initial={{ r: 0, opacity: 0 }}
            animate={{ r: [0, 4, 8], opacity: [0, 1, 0] }}
            transition={{ duration: 0.3, ease: "easeOut", delay: pulseDelay }}
          />

          {/* Energy pulse travelling outward after logo appears */}
          <motion.path
            d="M 50 50 L 15 85"
            className="energy-pulse"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: [0, 0.6, 0] }}
            transition={{ duration: 0.4, ease: "easeOut", delay: logoDelay + logoHold }}
          />
          <motion.path
            d="M 50 50 L 85 15"
            className="energy-pulse"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: [0, 0.6, 0] }}
            transition={{ duration: 0.4, ease: "easeOut", delay: logoDelay + logoHold }}
          />
        </svg>

        {/* Relay logo reveal */}
        <motion.div
          className="loader-brand"
          style={{ filter: "blur(4px)" }}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          transition={{
            opacity: { duration: 0.15, delay: logoDelay },
            scale: { type: "spring", stiffness: 200, damping: 20, delay: logoDelay },
            filter: { duration: 0.2, delay: logoDelay, ease: "easeOut" },
          }}
        >
          <span className="logo-mark">↗</span><span>relay</span>
        </motion.div>
      </div>
    </motion.div>
  );
}
