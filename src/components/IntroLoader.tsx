import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeftRight, Play, Volume2, SkipForward, ArrowRight, ShieldAlert, Sparkles, Tv } from "lucide-react";

// ==========================================================================
// CONFIGURACIÓN DE FOTOS DE INTRO PREESTABLECIDAS (CUN ONBOARDING)
// Modifica de forma ultra-sencilla las URLs aquí para cambiar las imágenes
// ==========================================================================
export const INTRO_PRESET_IMAGES = {
  // Imagen Lado Izquierdo (Modalidad Virtual)
  leftImage: "https://i.ibb.co/84jC2QhZ/8c1f68a1-0b15-4940-b6d3-a7a1ee0f85ad-2026-06-16-1.png",
  
  // Imagen Lado Derecho (Modalidad Presencial)
  rightImage: "https://i.ibb.co/KpjFmppf/d08915fe-2757-49b1-9cdc-a2f9ffba0c53-2026-06-16.png"
};

declare global {
  interface Window {
    onYouTubeIframeAPIReady?: () => void;
    YT?: any;
  }
}

export const IntroLoader: React.FC = () => {
  const [visible, setVisible] = useState(true);
  
  // Video popup before the comparison slider
  const [showVideoPopup, setShowVideoPopup] = useState(true);
  const [videoCountdown, setVideoCountdown] = useState(95);
  const [sliderValue, setSliderValue] = useState<number>(50); // percentage 0 - 100
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const [containerWidth, setContainerWidth] = useState<number>(1200);

  // Video Countdown and YouTube IFrame Player integration
  useEffect(() => {
    if (!visible || !showVideoPopup) return;

    let player: any = null;
    let fallbackInterval: NodeJS.Timeout;

    // Load Youtube script
    if (!window.YT) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      const firstScriptTag = document.getElementsByTagName("script")[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
    }

    const onPlayerStateChange = (event: any) => {
      // 0 represents YT.PlayerState.ENDED
      if (event.data === 0) {
        setShowVideoPopup(false);
      }
    };

    const createPlayer = () => {
      try {
        player = new window.YT.Player("intro-yt-player", {
          videoId: "rau63x3icHU",
          playerVars: {
            autoplay: 1,
            mute: 0,
            controls: 1,
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
          },
          events: {
            onReady: (event: any) => {
              const duration = Math.ceil(event.target.getDuration());
              if (duration > 0) {
                setVideoCountdown(duration);
              }
              event.target.playVideo();
            },
            onStateChange: onPlayerStateChange,
          },
        });
      } catch (err) {
        console.warn("Error creating YouTube player:", err);
      }
    };

    const checkReadyAndCreate = () => {
      if (window.YT && window.YT.Player) {
        createPlayer();
      } else {
        const originalReadyCallback = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          if (originalReadyCallback) originalReadyCallback();
          createPlayer();
        };
      }
    };

    checkReadyAndCreate();

    fallbackInterval = setInterval(() => {
      if (player && typeof player.getCurrentTime === "function" && typeof player.getDuration === "function") {
        try {
          const currentTime = player.getCurrentTime();
          const duration = player.getDuration();
          const state = typeof player.getPlayerState === "function" ? player.getPlayerState() : -1;
          
          if (duration > 0) {
            const remaining = Math.max(0, Math.ceil(duration - currentTime));
            setVideoCountdown(remaining);
            
            // Only auto-close if YouTube reports ended (state 0) or physical duration exceeded and state is not playing/buffering (state !== 1 && state !== 3)
            if (state === 0 || (remaining === 0 && state !== 1 && state !== 3)) {
              setShowVideoPopup(false);
              clearInterval(fallbackInterval);
            }
            return;
          }
        } catch (e) {
          // Player could be unmounted or reloading
        }
      }

      // Fallback timer only if YT player was NOT successfully created or active
      if (!player) {
        setVideoCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(fallbackInterval);
            setShowVideoPopup(false);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => {
      clearInterval(fallbackInterval);
      if (player && typeof player.destroy === "function") {
        try {
          player.destroy();
        } catch (e) {
          // ignore error
        }
      }
    };
  }, [visible, showVideoPopup]);

  // Sync container size on mount and resize
  useEffect(() => {
    if (containerRef.current) {
      setContainerWidth(containerRef.current.clientWidth);
    }
    const handleResize = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.clientWidth);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Auto oscillating preview until user interacts with the slider
  useEffect(() => {
    if (showVideoPopup) return; // Wait until video finishes to oscillate
    if (!hasInteracted) {
      const interval = setInterval(() => {
        setSliderValue(() => {
          const time = Date.now() / 1000;
          return 50 + Math.sin(time) * 15;
        });
      }, 30);
      return () => clearInterval(interval);
    }
  }, [hasInteracted, showVideoPopup]);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setHasInteracted(true);
    const val = parseFloat(e.target.value);
    setSliderValue(val);
    
    // Auto-enter if slider is pulled to the extremes
    if (val <= 6 || val >= 94) {
      setVisible(false);
    }
  };

  const handleSkipVideo = () => {
    setShowVideoPopup(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          id="intro-loader-overlay"
          className="fixed inset-0 bg-[#000301] z-[9999] flex flex-col justify-between overflow-hidden select-none"
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* 1. INTRO INITIAL VIDEO POPUP (40 SECONDS COUNTDOWN) - COMPACT MOBILE OPTIMIZED */}
          <AnimatePresence>
            {showVideoPopup && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 bg-black/95 z-[10000] flex flex-col items-center justify-center p-3 sm:p-6 overflow-y-auto"
              >
                {/* Background ambient light */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[250px] sm:w-[450px] h-[250px] sm:h-[450px] rounded-full bg-[#00ff66]/10 blur-[100px] pointer-events-none" />

                <div className="w-full max-w-2xl bg-zinc-950 border border-[#00ff66]/40 rounded-2xl p-4 sm:p-6 shadow-[0_0_30px_rgba(0,255,102,0.15)] flex flex-col gap-4 relative z-10 font-sans text-left max-h-[96vh] overflow-y-auto">
                  
                  {/* Top Header Row with Countdown badge */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-[#00ff66]/10 text-[#00ff66]">
                        <Tv className="w-4.5 h-4.5 animate-pulse" />
                      </div>
                      <div>
                        <h3 className="text-xs sm:text-sm font-mono font-black uppercase tracking-wider text-white leading-none">Video de Bienvenida</h3>
                        <p className="text-[10px] text-[#00ff66] uppercase tracking-wider font-extrabold mt-0.5">Inducción Digital CUN</p>
                      </div>
                    </div>

                    {/* Timer */}
                    <div className="flex items-center gap-2 bg-[#00ff66]/10 border border-[#00ff66]/20 px-3 py-1 rounded-full shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                      <span className="text-[10px] font-mono font-black text-white whitespace-nowrap">
                        CONTINÚA EN: <span className="text-[#00ff66] underline">{videoCountdown}s</span>
                      </span>
                    </div>
                  </div>

                  {/* 16:9 Video Player - Smaller width bounds */}
                  <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black border border-white/10 shadow-lg">
                    <div id="intro-yt-player" className="absolute inset-0 w-full h-full" />
                  </div>

                  {/* Act / Skip bar */}
                  <div className="flex items-center justify-between gap-4 pt-1 border-t border-white/5">
                    <p className="text-[10px] font-mono text-slate-400 leading-relaxed max-w-[80%]">
                      Sube el volumen para vivir la experiencia inmersiva del onboarding de la CUN.
                    </p>

                    <div className="text-[10px] font-mono font-black text-[#00ff66] uppercase bg-[#00ff66]/10 px-3 py-1.5 rounded-lg border border-[#00ff66]/25">
                      Video Requerido
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Fullscreen Comparison Interactive Stage */}
          <div ref={containerRef} className="absolute inset-0 w-full h-full">
            
            {/* STAGE A: RIGHT IMAGE (Underneath layer - Modalidad Presencial) */}
            <div className="absolute inset-0 w-full h-full bg-[#010a04]">
              <img 
                src={INTRO_PRESET_IMAGES.rightImage} 
                alt="Modalidad Presencial"
                className="w-full h-full object-cover pointer-events-none scale-105 transition-transform duration-[10s]"
                referrerPolicy="no-referrer"
              />
              {/* Vibrant cinematic deep overlays - REDUCED to make images significantly clearer */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#000301] via-transparent to-black/35 mix-blend-multiply" />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#000301]/25 to-[#000301]/45 z-[5]" />
              <div className="absolute inset-0 bg-[#00ff66]/5 mix-blend-color" />
 
              {/* INTEGRATED SUBTLE NEON Cyber-Lines on the ENVIRONMENT (Stage A overlay) */}
              <div className="absolute inset-0 z-[5] pointer-events-none opacity-50 overflow-hidden">
                <div className="absolute w-full h-[1.5px] bg-gradient-to-r from-transparent via-[#00ff66]/65 to-transparent top-1/4 animate-[scan_8s_ease-in-out_infinite] shadow-[0_0_8px_#00ff66]" />
                <div className="absolute w-full h-[1px] bg-gradient-to-r from-transparent via-[#00ff66]/45 to-transparent top-2/3 animate-[scan_12s_ease-in-out_infinite_reverse] shadow-[0_0_6px_#00ff66]" />
                
                <svg className="absolute inset-0 w-full h-full text-[#35B84A]/30" xmlns="http://www.w3.org/2000/svg">
                  <line x1="5%" y1="0" x2="15%" y2="100%" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3 8" />
                  <line x1="95%" y1="0" x2="85%" y2="100%" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3 8" />
                  <line x1="0" y1="35%" x2="100%" y2="35%" stroke="currentColor" strokeWidth="0.4" />
                  <line x1="0" y1="75%" x2="100%" y2="75%" stroke="currentColor" strokeWidth="0.4" />
                </svg>
              </div>
            </div>

            {/* STAGE B: LEFT IMAGE CONTAINER (Clipped upper layer - Modalidad Virtual) */}
            <div 
              className="absolute inset-y-0 left-0 h-full overflow-hidden border-r-4 border-[#00ff66] z-10 bg-[#000301] shadow-[5px_0_40px_rgba(0,255,102,0.6)]"
              style={{ width: `${sliderValue}%` }}
            >
              {/* Force inner wrapper to remain fullscreen size so image doesn't stretch/squeeze */}
              <div 
                className="absolute inset-y-0 left-0 h-full overflow-hidden"
                style={{ width: containerWidth }}
              >
                <img 
                  src={INTRO_PRESET_IMAGES.leftImage} 
                  alt="Modalidad Virtual"
                  className="w-full h-full object-cover pointer-events-none scale-105"
                  style={{ width: containerWidth }}
                  referrerPolicy="no-referrer"
                />
                {/* Reduced darkness to make the image stand out beautifully as requested */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#000301] via-transparent to-black/35 mix-blend-multiply" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#000301]/45 via-[#000301]/25 to-transparent z-[5]" />
                <div className="absolute inset-0 bg-[#00ff66]/5 mix-blend-color" />

                {/* Cyber Blueprint style grid subtle overlay on left */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#021a0a_1px,transparent_1px),linear-gradient(to_bottom,#021a0a_1px,transparent_1px)] bg-[size:48px_48px] opacity-25 pointer-events-none" />
              </div>
            </div>

            {/* NEON LASER COMPARISON LINE & HANDLE */}
            <div 
              className="absolute inset-y-0 z-20 pointer-events-none flex flex-col items-center justify-center"
              style={{ left: `${sliderValue}%` }}
            >
            
              {/* Glowing tactile touch point handle */}
              <div className="w-14 h-14 rounded-full bg-[#000501] text-[#00ff66] border-4 border-[#00ff66] shadow-[0_0_30px_rgba(0,255,102,1)] flex items-center justify-center pointer-events-auto cursor-pointer transform -translate-x-1/2 select-none active:scale-125 hover:bg-emerald-950 transition-all">
                <ArrowLeftRight className="w-6 h-6 animate-pulse" />
              </div>

              {/* Vertical neon tracer lasers with high-intensity glow */}
              <div className="absolute top-1/2 bottom-0 w-[2px] bg-gradient-to-b from-[#00ff66] via-[#00ff66] to-transparent shadow-[0_0_8px_#00ff66]" />
              <div className="absolute top-0 bottom-1/2 w-[2px] bg-gradient-to-t from-[#00ff66] via-[#00ff66] to-transparent shadow-[0_0_8px_#00ff66]" />
            </div>

            {/* FULLSCREEN DRAG RANGE DETECTOR COVERS ENTIRE STAGE */}
            <input 
              type="range"
              min="0"
              max="100"
              step="0.5"
              value={sliderValue}
              onChange={handleSliderChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-30 pointer-events-auto"
              title="Corre el slider para entrar a la aplicación"
            />
          </div>

          {/* HIGH IMPACT HEADLINE LOGO (Overlayed at the extreme top) */}
          <div className="relative w-full z-45 p-6 flex flex-col items-center select-none bg-gradient-to-b from-black/98 to-transparent pt-10">
            <motion.h1
              initial={{ opacity: 0, y: -25 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl sm:text-6xl font-display font-black tracking-tight text-white uppercase text-center"
            >
              SÉ PARTE DE <span className="text-[#00ff66] drop-shadow-[0_0_15px_rgba(0,255,102,0.8)]">PARCHE CUNISTA</span>
            </motion.h1>
            <p className="text-xs sm:text-sm font-mono tracking-widest text-[#00ff66] uppercase mt-2 font-black">
              ⚡ Desliza el control central hacia la izquierda o derecha para ingresar ⚡
            </p>
          </div>

          {/* BOTTOM DIGITAL LEGAL FOOTER */}
          <div className="relative w-full z-45 p-6 bg-gradient-to-t from-black/98 to-transparent flex flex-col sm:flex-row items-center justify-between text-white border-t border-emerald-950/40 gap-4">
            <div className="flex items-center space-x-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[#00ff66] animate-ping" />
              <span className="text-[10px] sm:text-xs font-mono font-bold tracking-widest text-[#00ff66] uppercase">MODALIDAD DE INDUCCIÓN UNIFICADA 2026</span>
            </div>              
          </div>

          <style>{`
            @keyframes scan {
              0% { top: 0%; opacity: 0.1; }
              10% { opacity: 0.7; }
              90% { opacity: 0.7; }
              100% { top: 100%; opacity: 0.1; }
            }
          `}</style>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
