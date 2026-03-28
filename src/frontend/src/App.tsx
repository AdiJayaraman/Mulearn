import { useEffect, useRef, useState } from "react";
import BootSequence from "./components/nexus/BootSequence";
import CustomCursor from "./components/nexus/CustomCursor";
import FISATLedger from "./components/nexus/FISATLedger";
import Footer from "./components/nexus/Footer";
import HeroSection from "./components/nexus/HeroSection";
import InterestMatrix from "./components/nexus/InterestMatrix";
import NeuralBackground from "./components/nexus/NeuralBackground";
import ProofOfWorkTerminal from "./components/nexus/ProofOfWorkTerminal";
import { stats as defaultStats } from "./data/data";
import { useChapterStats, useSeedData } from "./hooks/useQueries";

/**
 * Global magnetic pull for all [data-magnetic] elements.
 * Returns a re-attach function so it can be called after boot completes.
 */
function useMagneticAll(ready: boolean) {
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!ready) return;

    // Clean up any previous listeners before reattaching
    cleanupRef.current?.();

    const RADIUS = 50;
    const elements = document.querySelectorAll<HTMLElement>("[data-magnetic]");
    const perElementCleanups: (() => void)[] = [];

    for (const el of elements) {
      let rafId = 0;

      const onMouseMove = (e: MouseEvent) => {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          const rect = el.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dx = e.clientX - cx;
          const dy = e.clientY - cy;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < RADIUS) {
            const strength = (RADIUS - dist) / RADIUS;
            el.style.transform = `translate(${dx * 0.35 * strength}px, ${dy * 0.35 * strength}px)`;
          }
        });
      };

      const onMouseLeave = () => {
        cancelAnimationFrame(rafId);
        el.style.transform = "translate(0, 0)";
      };

      document.addEventListener("mousemove", onMouseMove, { passive: true });
      el.addEventListener("mouseleave", onMouseLeave);

      perElementCleanups.push(() => {
        document.removeEventListener("mousemove", onMouseMove);
        el.removeEventListener("mouseleave", onMouseLeave);
        cancelAnimationFrame(rafId);
      });
    }

    const cleanup = () => {
      for (const fn of perElementCleanups) fn();
    };
    cleanupRef.current = cleanup;
    return cleanup;
  }, [ready]);
}

export default function App() {
  const [showBoot, setShowBoot] = useState(true);
  const [appReady, setAppReady] = useState(false);

  const { data: chapterStats } = useChapterStats();
  const seedData = useSeedData();
  const { mutate: seedMutate } = seedData;

  useEffect(() => {
    seedMutate();
  }, [seedMutate]);

  // Activate magnetics after boot and a short settle delay
  useMagneticAll(appReady);

  const handleBootComplete = () => {
    setShowBoot(false);
    // Small delay to let DOM settle before querying [data-magnetic]
    setTimeout(() => setAppReady(true), 200);
  };

  const ledgerStats = {
    members: chapterStats?.memberCount ?? defaultStats.members,
    learningCircles:
      chapterStats?.activeLearningCircles ?? defaultStats.learningCircles,
    karmaMined: chapterStats?.totalKarma ?? defaultStats.karmaMined,
  };

  return (
    <>
      <NeuralBackground />
      <CustomCursor />

      {showBoot && <BootSequence onComplete={handleBootComplete} />}

      <main style={{ position: "relative", zIndex: 1 }}>
        <HeroSection />
        <FISATLedger stats={ledgerStats} />
        <InterestMatrix />
        <ProofOfWorkTerminal />
        <Footer />
      </main>
    </>
  );
}
