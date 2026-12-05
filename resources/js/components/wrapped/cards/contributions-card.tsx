import AnimatedCounter from '@/components/wrapped/animated-counter';
import { WrappedPayload } from '@/types/wrapped';
import { motion } from 'framer-motion';

interface CardProps {
    data: WrappedPayload;
}

export default function ContributionsCard({ data }: CardProps) {
    const { contributions, profile } = data;
    const periodText =
        contributions.period === 'year'
            ? `Sepanjang ${profile.year}, kamu udah nyatet`
            : 'Dalam 90 hari terakhir, kamu nyatet';

    const breakdown = [
        { label: 'Commit', value: contributions.commits },
        { label: 'Pull Request', value: contributions.pull_requests },
        { label: 'Issue', value: contributions.issues },
        { label: 'Hari Aktif', value: contributions.active_days },
    ];

    return (
        <div className="relative flex h-full w-full flex-col justify-center overflow-hidden bg-[#041a1d] px-6 pt-20 pb-12 text-white">
            {/* Poster accents */}
            <div className="pointer-events-none absolute -top-20 -right-24 h-80 w-80 rounded-full bg-teal-400/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl" />
            <div className="pointer-events-none absolute top-16 -right-4 text-[110px] leading-none font-black text-white/[0.04] select-none">
                {profile.year}
            </div>

            <motion.p
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35 }}
                className="relative z-10 text-xs font-extrabold tracking-widest text-teal-300 uppercase"
            >
                Jejak Ngoding
            </motion.p>

            <motion.h2
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.08 }}
                className="relative z-10 mt-2 text-2xl leading-snug font-extrabold text-zinc-100"
            >
                {periodText}
            </motion.h2>

            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                    type: 'spring',
                    stiffness: 180,
                    damping: 16,
                    delay: 0.18,
                }}
                className="relative z-10 mt-4"
            >
                <p className="text-6xl leading-none font-black tracking-tight text-emerald-300 sm:text-7xl">
                    <AnimatedCounter value={contributions.total} duration={1.3} />
                </p>
                <p className="mt-2 text-lg font-bold text-zinc-200">
                    {contributions.total > 0
                        ? 'kontribusi di GitHub'
                        : 'kontribusi publik yang tercatat'}
                </p>
            </motion.div>

            <div className="relative z-10 mt-7 grid grid-cols-2 gap-3">
                {breakdown.map((item, idx) => (
                    <motion.div
                        key={item.label}
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: 0.32 + idx * 0.08 }}
                        className="rounded-2xl border border-teal-300/15 bg-white/[0.06] p-4 backdrop-blur-sm"
                    >
                        <p className="text-[11px] font-semibold tracking-wider text-teal-200/80 uppercase">
                            {item.label}
                        </p>
                        <p className="mt-1 text-2xl font-black text-white">
                            <AnimatedCounter
                                value={item.value}
                                duration={1.0}
                            />
                        </p>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
