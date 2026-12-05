import { Link } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import {
    PointerEvent,
    ReactNode,
    TouchEvent,
    useCallback,
    useEffect,
    useRef,
    useState,
} from 'react';

interface StoryViewerProps {
    slides: ReactNode[];
    autoAdvanceMs?: number;
    backHref?: string;
}

export default function StoryViewer({
    slides,
    autoAdvanceMs = 6500,
    backHref = '/',
}: StoryViewerProps) {
    const total = slides.length;
    const [activeIndex, setActiveIndex] = useState(0);
    const [direction, setDirection] = useState<1 | -1>(1);
    const [progress, setProgress] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [isHolding, setIsHolding] = useState(false);

    const holdTimerRef = useRef<number | null>(null);
    const didHoldRef = useRef(false);
    const touchStartXRef = useRef<number | null>(null);
    const touchStartYRef = useRef<number | null>(null);
    const lastTickRef = useRef<number | null>(null);

    const effectivePaused = isPaused || isHolding;

    const goNext = useCallback(() => {
        setDirection(1);
        setActiveIndex((prev) => (prev < total - 1 ? prev + 1 : prev));
        setProgress(0);
        lastTickRef.current = null;
    }, [total]);

    const goPrev = useCallback(() => {
        setDirection(-1);
        setActiveIndex((prev) => (prev > 0 ? prev - 1 : 0));
        setProgress(0);
        lastTickRef.current = null;
    }, []);

    // Auto-advance timer with smooth progress bar
    useEffect(() => {
        if (effectivePaused || activeIndex >= total - 1) {
            lastTickRef.current = null;
            return;
        }

        let frameId = 0;

        const tick = (now: number) => {
            if (lastTickRef.current === null) {
                lastTickRef.current = now;
            }

            const delta = now - lastTickRef.current;
            lastTickRef.current = now;

            setProgress((prev) => {
                const next = prev + delta / autoAdvanceMs;
                if (next >= 1) {
                    return 1;
                }
                return next;
            });

            frameId = requestAnimationFrame(tick);
        };

        frameId = requestAnimationFrame(tick);

        return () => cancelAnimationFrame(frameId);
    }, [activeIndex, autoAdvanceMs, effectivePaused, total]);

    // Advance when progress reaches 100%
    useEffect(() => {
        if (progress >= 1 && activeIndex < total - 1) {
            goNext();
        }
    }, [progress, activeIndex, total, goNext]);

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'ArrowRight' || event.key === ' ') {
                event.preventDefault();
                goNext();
            } else if (event.key === 'ArrowLeft') {
                event.preventDefault();
                goPrev();
            } else if (event.key.toLowerCase() === 'p') {
                setIsPaused((prev) => !prev);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [goNext, goPrev]);

    const clearHoldTimer = () => {
        if (holdTimerRef.current !== null) {
            window.clearTimeout(holdTimerRef.current);
            holdTimerRef.current = null;
        }
    };

    const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
        const target = event.target as HTMLElement | null;
        if (target?.closest('a, button, input')) {
            return;
        }

        didHoldRef.current = false;
        clearHoldTimer();
        holdTimerRef.current = window.setTimeout(() => {
            didHoldRef.current = true;
            setIsHolding(true);
        }, 180);
    };

    const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
        clearHoldTimer();
        setIsHolding(false);

        const target = event.target as HTMLElement | null;
        if (target?.closest('a, button, input')) {
            return;
        }

        if (didHoldRef.current) {
            didHoldRef.current = false;
            return;
        }

        const rect = event.currentTarget.getBoundingClientRect();
        const relativeX = (event.clientX - rect.left) / rect.width;

        if (relativeX < 0.3) {
            goPrev();
        } else {
            goNext();
        }
    };

    const handlePointerCancel = () => {
        clearHoldTimer();
        setIsHolding(false);
        didHoldRef.current = false;
    };

    const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
        const touch = event.touches[0];
        if (!touch) return;
        touchStartXRef.current = touch.clientX;
        touchStartYRef.current = touch.clientY;
    };

    const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
        const startX = touchStartXRef.current;
        const startY = touchStartYRef.current;
        touchStartXRef.current = null;
        touchStartYRef.current = null;

        if (startX === null || startY === null) return;
        const touch = event.changedTouches[0];
        if (!touch) return;

        const deltaX = touch.clientX - startX;
        const deltaY = touch.clientY - startY;

        if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
            if (deltaX < 0) {
                goNext();
            } else {
                goPrev();
            }
        }
    };

    return (
        <div className="relative flex min-h-screen w-full items-center justify-center bg-zinc-950 p-0 sm:p-6">
            {/* Desktop prev button */}
            <button
                type="button"
                onClick={goPrev}
                disabled={activeIndex === 0}
                aria-label="Kartu sebelumnya"
                className="mr-4 hidden h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-zinc-800 bg-zinc-900/80 text-zinc-200 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-30 md:flex"
            >
                <ChevronLeft className="h-5 w-5" />
            </button>

            {/* Story Frame */}
            <div
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerCancel}
                onPointerLeave={handlePointerCancel}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="relative h-screen w-full max-w-[430px] overflow-hidden bg-zinc-900 shadow-2xl select-none sm:h-[min(86vh,780px)] sm:rounded-3xl sm:border sm:border-zinc-800"
            >
                {/* Top Progress Bar & Controls */}
                <div className="absolute inset-x-0 top-0 z-30 bg-gradient-to-b from-black/70 via-black/30 to-transparent px-4 pt-4 pb-6">
                    <div className="flex gap-1.5" role="tablist" aria-label="Progress story">
                        {slides.map((_, index) => {
                            const fill =
                                index < activeIndex
                                    ? 100
                                    : index === activeIndex
                                      ? index === total - 1
                                          ? 100
                                          : Math.min(progress * 100, 100)
                                      : 0;

                            return (
                                <button
                                    key={index}
                                    type="button"
                                    aria-label={`Kartu ${index + 1}`}
                                    onClick={() => {
                                        setDirection(index >= activeIndex ? 1 : -1);
                                        setActiveIndex(index);
                                        setProgress(0);
                                        lastTickRef.current = null;
                                    }}
                                    className="h-1 flex-1 cursor-pointer overflow-hidden rounded-full bg-white/25"
                                >
                                    <div
                                        className="h-full rounded-full bg-white transition-[width] duration-75 ease-linear"
                                        style={{ width: `${fill}%` }}
                                    />
                                </button>
                            );
                        })}
                    </div>

                    <div className="mt-3 flex items-center justify-between text-xs font-medium text-white/80">
                        <span>
                            {activeIndex + 1} / {total}
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setIsPaused((prev) => !prev)}
                                aria-label={effectivePaused ? 'Lanjutkan' : 'Jeda'}
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm transition hover:bg-black/55"
                            >
                                {effectivePaused ? (
                                    <Play className="h-3.5 w-3.5 fill-current" />
                                ) : (
                                    <Pause className="h-3.5 w-3.5" />
                                )}
                            </button>
                            <Link
                                href={backHref}
                                aria-label="Kembali ke beranda"
                                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm transition hover:bg-black/55"
                            >
                                <X className="h-4 w-4" />
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Active Slide */}
                <AnimatePresence mode="wait" initial={false} custom={direction}>
                    <motion.div
                        key={activeIndex}
                        custom={direction}
                        initial={{ opacity: 0, x: direction > 0 ? 28 : -28 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: direction > 0 ? -28 : 28 }}
                        transition={{ duration: 0.24, ease: 'easeOut' }}
                        className="h-full w-full"
                    >
                        {slides[activeIndex]}
                    </motion.div>
                </AnimatePresence>

                {/* Subtle bottom hint */}
                <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center">
                    <span className="rounded-full bg-black/35 px-3 py-1 text-[11px] font-medium text-white/70 backdrop-blur-sm">
                        Tap kiri/kanan · Tahan untuk jeda
                    </span>
                </div>
            </div>

            {/* Desktop next button */}
            <button
                type="button"
                onClick={goNext}
                disabled={activeIndex === total - 1}
                aria-label="Kartu berikutnya"
                className="ml-4 hidden h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-zinc-800 bg-zinc-900/80 text-zinc-200 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-30 md:flex"
            >
                <ChevronRight className="h-5 w-5" />
            </button>
        </div>
    );
}
