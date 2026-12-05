import { WrappedPayload } from '@/types/wrapped';
import { motion } from 'framer-motion';

interface CardProps {
    data: WrappedPayload;
}

export default function LanguagesCard({ data }: CardProps) {
    const { languages } = data;
    const topLanguage = languages[0];

    return (
        <div className="relative flex h-full w-full flex-col justify-center overflow-hidden bg-[#120826] px-6 pt-20 pb-12 text-white">
            {/* Poster accents */}
            <div className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-violet-500/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-16 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl" />

            <motion.p
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35 }}
                className="relative z-10 text-xs font-extrabold tracking-widest text-violet-300 uppercase"
            >
                Bahasa Andalan
            </motion.p>

            {topLanguage ? (
                <>
                    <motion.h2
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, delay: 0.08 }}
                        className="relative z-10 mt-2 text-3xl leading-tight font-black tracking-tight sm:text-4xl"
                    >
                        <span
                            className="underline decoration-4 underline-offset-4"
                            style={{ textDecorationColor: topLanguage.color }}
                        >
                            {topLanguage.name}
                        </span>{' '}
                        paling sering kamu pakai
                    </motion.h2>

                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.4, delay: 0.2 }}
                        className="relative z-10 mt-2 text-sm text-zinc-300"
                    >
                        Dari semua repo publikmu, ini urutan bahasa yang paling
                        sering muncul.
                    </motion.p>

                    <div className="relative z-10 mt-7 space-y-4">
                        {languages.map((lang, index) => (
                            <motion.div
                                key={lang.name}
                                initial={{ opacity: 0, x: -14 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{
                                    duration: 0.35,
                                    delay: 0.25 + index * 0.08,
                                }}
                            >
                                <div className="mb-1.5 flex items-center justify-between text-sm font-bold">
                                    <span className="flex items-center gap-2">
                                        <span
                                            className="inline-block h-2.5 w-2.5 rounded-full"
                                            style={{
                                                backgroundColor: lang.color,
                                            }}
                                        />
                                        {lang.name}
                                    </span>
                                    <span className="text-violet-200">
                                        {lang.percentage}%
                                    </span>
                                </div>
                                <div className="h-3.5 w-full overflow-hidden rounded-full bg-white/10">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{
                                            width: `${Math.max(lang.percentage, 8)}%`,
                                        }}
                                        transition={{
                                            duration: 0.75,
                                            delay: 0.35 + index * 0.1,
                                            ease: [0.22, 1, 0.36, 1],
                                        }}
                                        className="h-full rounded-full"
                                        style={{ backgroundColor: lang.color }}
                                    />
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </>
            ) : (
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative z-10 mt-4"
                >
                    <h2 className="text-2xl font-black">
                        Belum ada bahasa terdeteksi
                    </h2>
                    <p className="mt-2 text-sm text-zinc-300">
                        Sepertinya belum ada repo publik dengan bahasa
                        pemrograman yang tercatat.
                    </p>
                </motion.div>
            )}
        </div>
    );
}
