import AnimatedCounter from '@/components/wrapped/animated-counter';
import { WrappedPayload } from '@/types/wrapped';
import { motion } from 'framer-motion';
import { Flame } from 'lucide-react';

interface CardProps {
    data: WrappedPayload;
}

export default function StreakCard({ data }: CardProps) {
    const { streak } = data;
    const periodNote = streak.period === 'year' ? 'Dari kalender kontribusimu setahun penuh' : 'Dari aktivitas publik 90 hari terakhir';

    const dotCount = Math.min(Math.max(streak.longest_days, 0), 14);

    return (
        <div className="relative flex h-full w-full flex-col justify-center overflow-hidden bg-[#1e050f] px-6 pt-20 pb-12 text-white">
            {/* Poster accents */}
            <div className="pointer-events-none absolute -top-20 -right-16 h-80 w-80 rounded-full bg-rose-500/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-pink-600/20 blur-3xl" />

            <motion.div
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 220, damping: 14 }}
                className="relative z-10 mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-400/35 bg-rose-500/20 text-rose-300 shadow-lg"
            >
                <motion.div
                    animate={{ scale: [1, 1.14, 1] }}
                    transition={{
                        duration: 1.8,
                        repeat: Infinity,
                        ease: 'easeInOut',
                    }}
                >
                    <Flame className="h-7 w-7 fill-rose-400/40" />
                </motion.div>
            </motion.div>

            <motion.p
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35 }}
                className="relative z-10 text-xs font-extrabold tracking-widest text-rose-300 uppercase"
            >
                Rekor Konsistensi
            </motion.p>

            <motion.h2
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.08 }}
                className="relative z-10 mt-2 text-2xl font-extrabold text-zinc-100"
            >
                {streak.longest_days > 0 ? 'Streak terpanjangmu bertahan' : 'Belum ada streak yang tercatat'}
            </motion.h2>

            {streak.longest_days > 0 ? (
                <>
                    <motion.p
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{
                            type: 'spring',
                            stiffness: 180,
                            damping: 16,
                            delay: 0.16,
                        }}
                        className="relative z-10 mt-4 text-6xl leading-none font-black tracking-tight text-rose-400 sm:text-7xl"
                    >
                        <AnimatedCounter value={streak.longest_days} duration={1.1} /> <span className="text-4xl sm:text-5xl">hari</span>
                    </motion.p>

                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.25 }}
                        className="relative z-10 mt-2 text-base font-bold text-zinc-200"
                    >
                        berturut-turut tanpa putus
                    </motion.p>
                </>
            ) : (
                <p className="relative z-10 mt-3 text-sm leading-relaxed text-zinc-300">
                    Mulai satu commit kecil hari ini, besok lanjut lagi biar rantai streak-mu mulai nyambung!
                </p>
            )}

            {/* Animated streak chain */}
            <div className="relative z-10 mt-6 flex flex-wrap gap-2">
                {Array.from({ length: dotCount }).map((_, idx) => (
                    <motion.span
                        key={idx}
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{
                            type: 'spring',
                            stiffness: 260,
                            damping: 18,
                            delay: 0.3 + idx * 0.045,
                        }}
                        className="h-3 w-3 rounded-full bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.7)]"
                    />
                ))}
            </div>

            {streak.longest_start && streak.longest_end && (
                <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.45 }}
                    className="relative z-10 mt-6 rounded-2xl border border-rose-300/15 bg-white/[0.06] p-4 text-sm text-zinc-200 backdrop-blur-sm"
                >
                    <p className="text-[11px] font-semibold tracking-wider text-rose-200/80 uppercase">Periode rekor</p>
                    <p className="mt-1 font-bold text-white">
                        {streak.longest_start} s/d {streak.longest_end}
                    </p>
                </motion.div>
            )}

            <p className="relative z-10 mt-5 text-xs text-zinc-400">{periodNote}</p>
        </div>
    );
}
