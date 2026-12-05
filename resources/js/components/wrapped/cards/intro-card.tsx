import AnimatedCounter from '@/components/wrapped/animated-counter';
import { WrappedPayload } from '@/types/wrapped';
import { motion } from 'framer-motion';

interface CardProps {
    data: WrappedPayload;
}

export default function IntroCard({ data }: CardProps) {
    const { profile, period } = data;
    const periodLabel =
        period === 'year' ? `Edisi ${profile.year}` : '90 Hari Terakhir';

    return (
        <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#061410] px-6 pt-20 pb-12 text-center text-white">
            {/* Poster geometric glow */}
            <div className="pointer-events-none absolute -top-24 -left-20 h-72 w-72 rounded-full bg-emerald-500/25 blur-3xl" />
            <div className="pointer-events-none absolute -right-20 -bottom-24 h-72 w-72 rounded-full bg-lime-400/20 blur-3xl" />
            <div
                className="pointer-events-none absolute inset-0 opacity-[0.07]"
                style={{
                    backgroundImage:
                        'radial-gradient(circle at 1px 1px, #fff 1px, transparent 0)',
                    backgroundSize: '22px 22px',
                }}
            />

            <motion.span
                initial={{ opacity: 0, y: -14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="relative z-10 rounded-full border border-emerald-400/40 bg-emerald-400/15 px-4 py-1 text-xs font-extrabold tracking-widest text-emerald-300 uppercase"
            >
                GitHub Wrapped · {periodLabel}
            </motion.span>

            <motion.div
                initial={{ opacity: 0, scale: 0.72 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                    type: 'spring',
                    stiffness: 220,
                    damping: 18,
                    delay: 0.12,
                }}
                className="relative z-10 mt-6"
            >
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                        duration: 18,
                        repeat: Infinity,
                        ease: 'linear',
                    }}
                    className="absolute -inset-2 rounded-[28px] border border-dashed border-emerald-400/45"
                />
                <img
                    src={profile.avatar_url}
                    alt={profile.name}
                    className="relative h-28 w-28 rounded-3xl border-2 border-emerald-300 object-cover shadow-2xl"
                />
            </motion.div>

            <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.25 }}
                className="relative z-10 mt-6 text-3xl leading-tight font-black tracking-tight sm:text-4xl"
            >
                {profile.name}
            </motion.h1>

            <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.34 }}
                className="relative z-10 mt-1 text-base font-bold text-emerald-300"
            >
                @{profile.username}
            </motion.p>

            {profile.bio && (
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.45, delay: 0.42 }}
                    className="relative z-10 mt-4 line-clamp-3 max-w-xs text-sm leading-relaxed text-zinc-300"
                >
                    {profile.bio}
                </motion.p>
            )}

            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.5 }}
                className="relative z-10 mt-7 flex items-center gap-6 rounded-2xl border border-white/10 bg-white/5 px-6 py-3.5 backdrop-blur-sm"
            >
                <div>
                    <p className="text-2xl font-black text-white">
                        <AnimatedCounter value={profile.public_repos} />
                    </p>
                    <p className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                        Repo Publik
                    </p>
                </div>
                <div className="h-8 w-px bg-white/15" />
                <div>
                    <p className="text-2xl font-black text-white">
                        <AnimatedCounter value={profile.followers} />
                    </p>
                    <p className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                        Followers
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
