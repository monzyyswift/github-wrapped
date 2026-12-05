import AnimatedCounter from '@/components/wrapped/animated-counter';
import { WrappedPayload } from '@/types/wrapped';
import { motion } from 'framer-motion';
import { ArrowUpRight, GitFork, Star } from 'lucide-react';

interface CardProps {
    data: WrappedPayload;
}

export default function TopRepoCard({ data }: CardProps) {
    const { top_repo } = data;

    return (
        <div className="relative flex h-full w-full flex-col justify-center overflow-hidden bg-[#051428] px-6 pt-20 pb-12 text-white">
            {/* Poster accents */}
            <div className="pointer-events-none absolute -top-24 -left-16 h-80 w-80 rounded-full bg-sky-500/25 blur-3xl" />
            <div className="pointer-events-none absolute -right-20 -bottom-20 h-72 w-72 rounded-full bg-blue-600/25 blur-3xl" />

            <motion.p
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35 }}
                className="relative z-10 text-xs font-extrabold tracking-widest text-sky-300 uppercase"
            >
                Repo Paling Bersinar
            </motion.p>

            {top_repo ? (
                <>
                    <motion.h2
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                            type: 'spring',
                            stiffness: 180,
                            damping: 18,
                            delay: 0.1,
                        }}
                        className="relative z-10 mt-2 text-3xl leading-tight font-black tracking-tight break-words sm:text-4xl"
                    >
                        {top_repo.name}
                    </motion.h2>

                    {top_repo.description && (
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.4, delay: 0.2 }}
                            className="relative z-10 mt-3 line-clamp-3 text-sm leading-relaxed text-zinc-300"
                        >
                            {top_repo.description}
                        </motion.p>
                    )}

                    <div className="relative z-10 mt-7 grid grid-cols-2 gap-3">
                        <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.35, delay: 0.28 }}
                            className="rounded-2xl border border-sky-300/15 bg-white/[0.06] p-4 backdrop-blur-sm"
                        >
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                                <motion.span
                                    initial={{ rotate: -90, scale: 0.5 }}
                                    animate={{ rotate: 0, scale: 1 }}
                                    transition={{
                                        type: 'spring',
                                        stiffness: 220,
                                        delay: 0.38,
                                    }}
                                >
                                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                                </motion.span>
                                <span>Stars</span>
                            </div>
                            <p className="mt-1.5 text-3xl font-black text-white">
                                <AnimatedCounter value={top_repo.stars} />
                            </p>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.35, delay: 0.36 }}
                            className="rounded-2xl border border-sky-300/15 bg-white/[0.06] p-4 backdrop-blur-sm"
                        >
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-300">
                                <GitFork className="h-4 w-4 text-sky-400" />
                                <span>Forks</span>
                            </div>
                            <p className="mt-1.5 text-3xl font-black text-white">
                                <AnimatedCounter value={top_repo.forks} />
                            </p>
                        </motion.div>
                    </div>

                    {top_repo.language && (
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.45 }}
                            className="relative z-10 mt-5 text-xs text-zinc-300"
                        >
                            Bahasa utama:{' '}
                            <span className="rounded-md bg-sky-400/15 px-2 py-0.5 font-bold text-sky-200">
                                {top_repo.language}
                            </span>
                        </motion.p>
                    )}

                    <motion.a
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        href={top_repo.url}
                        target="_blank"
                        rel="noreferrer"
                        className="relative z-10 mt-6 inline-flex w-fit items-center gap-1.5 rounded-2xl border border-sky-400/35 bg-sky-400/20 px-4 py-2.5 text-xs font-bold text-sky-100 transition hover:bg-sky-400/30"
                    >
                        <span>Lihat di GitHub</span>
                        <ArrowUpRight className="h-4 w-4" />
                    </motion.a>
                </>
            ) : (
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative z-10 mt-4"
                >
                    <h2 className="text-2xl font-black">
                        Belum ada repo publik
                    </h2>
                    <p className="mt-2 text-sm text-zinc-300">
                        Buat repo publik pertamamu di GitHub biar muncul di
                        sini tahun depan!
                    </p>
                </motion.div>
            )}
        </div>
    );
}
