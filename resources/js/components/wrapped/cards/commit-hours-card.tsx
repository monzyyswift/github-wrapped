import { WrappedPayload } from '@/types/wrapped';
import { motion } from 'framer-motion';

interface CardProps {
    data: WrappedPayload;
}

const TIMEZONE_LABELS: Record<string, string> = {
    'Asia/Jakarta': 'WIB',
    'Asia/Makassar': 'WITA',
    'Asia/Jayapura': 'WIT',
    UTC: 'UTC',
};

function formatHour(hour: number): string {
    return `${String(hour).padStart(2, '0')}:00`;
}

function resolveTimezoneLabel(timezone?: string): string {
    if (!timezone) {
        return 'waktu lokal';
    }

    return TIMEZONE_LABELS[timezone] ?? timezone;
}

export default function CommitHoursCard({ data }: CardProps) {
    const { commit_hours, profile } = data;
    const maxHourCount = Math.max(...commit_hours.hours, 1);
    const favHour = commit_hours.favorite_hour;
    const hourAngle = favHour !== null ? (favHour % 12) * 30 : 0;
    const tzLabel = resolveTimezoneLabel(commit_hours.timezone);
    const periodNote =
        commit_hours.period === 'year'
            ? `Dari catatan commit sepanjang ${profile.year}`
            : 'Dari aktivitas publik 90 hari terakhir';

    return (
        <div className="relative flex h-full w-full flex-col justify-center overflow-hidden bg-[#1e0d04] px-6 pt-20 pb-12 text-white">
            {/* Poster accents */}
            <div className="pointer-events-none absolute -top-20 -right-16 h-72 w-72 rounded-full bg-amber-500/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-orange-600/20 blur-3xl" />

            <motion.p
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35 }}
                className="relative z-10 text-xs font-extrabold tracking-widest text-amber-300 uppercase"
            >
                Jam Ngoding Favorit ({tzLabel})
            </motion.p>

            {favHour !== null ? (
                <>
                    <div className="relative z-10 mt-3 flex items-center justify-between gap-4">
                        <div>
                            <motion.h2
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.35, delay: 0.08 }}
                                className="text-xl font-bold text-zinc-200"
                            >
                                Paling sering nge-push jam
                            </motion.h2>
                            <motion.p
                                initial={{ opacity: 0, scale: 0.85 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{
                                    type: 'spring',
                                    stiffness: 200,
                                    damping: 16,
                                    delay: 0.16,
                                }}
                                className="mt-1 text-4xl font-black tracking-tight text-amber-400 sm:text-5xl"
                            >
                                {formatHour(favHour)}
                                <span className="ml-2 text-lg font-bold text-amber-200">
                                    {tzLabel}
                                </span>
                            </motion.p>
                            <motion.span
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.28 }}
                                className="mt-2 inline-block rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-200"
                            >
                                Tim {commit_hours.favorite_period}
                            </motion.span>
                        </div>

                        {/* Animated Analog Clock */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.7 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.45, delay: 0.15 }}
                            className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-2 border-amber-400/50 bg-amber-500/10 shadow-lg"
                        >
                            <span className="absolute top-1.5 h-1.5 w-0.5 rounded-full bg-amber-300/70" />
                            <span className="absolute right-1.5 h-0.5 w-1.5 rounded-full bg-amber-300/70" />
                            <span className="absolute bottom-1.5 h-1.5 w-0.5 rounded-full bg-amber-300/70" />
                            <span className="absolute left-1.5 h-0.5 w-1.5 rounded-full bg-amber-300/70" />

                            <motion.div
                                initial={{ rotate: -180 }}
                                animate={{ rotate: hourAngle }}
                                transition={{
                                    type: 'spring',
                                    stiffness: 90,
                                    damping: 12,
                                    delay: 0.25,
                                }}
                                style={{ originY: '100%' }}
                                className="absolute bottom-1/2 h-6 w-1 rounded-full bg-amber-300"
                            />
                            <motion.div
                                initial={{ rotate: -360 }}
                                animate={{ rotate: 0 }}
                                transition={{
                                    duration: 1.0,
                                    ease: [0.22, 1, 0.36, 1],
                                    delay: 0.2,
                                }}
                                style={{ originY: '100%' }}
                                className="absolute bottom-1/2 h-8 w-0.5 rounded-full bg-white"
                            />
                            <span className="relative z-10 h-2.5 w-2.5 rounded-full bg-amber-400" />
                        </motion.div>
                    </div>

                    {/* 24-hour equalizer bars */}
                    <div className="relative z-10 mt-7 flex h-28 items-end gap-1">
                        {commit_hours.hours.map((count, hour) => {
                            const heightPct = Math.round(
                                (count / maxHourCount) * 100,
                            );
                            const isPeak = hour === favHour;

                            return (
                                <div
                                    key={hour}
                                    title={`${formatHour(hour)} ${tzLabel}: ${count}`}
                                    className="flex h-full flex-1 flex-col items-center justify-end"
                                >
                                    <motion.div
                                        initial={{ height: '6%' }}
                                        animate={{
                                            height: `${Math.max(heightPct, 7)}%`,
                                        }}
                                        transition={{
                                            duration: 0.55,
                                            delay: 0.2 + hour * 0.018,
                                            ease: 'easeOut',
                                        }}
                                        className={`w-full rounded-t-sm ${
                                            isPeak
                                                ? 'bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.6)]'
                                                : 'bg-white/25'
                                        }`}
                                    />
                                </div>
                            );
                        })}
                    </div>
                    <div className="relative z-10 mt-2 flex justify-between text-[10px] font-semibold text-zinc-400">
                        <span>00:00</span>
                        <span>06:00</span>
                        <span>12:00</span>
                        <span>18:00</span>
                        <span>23:00</span>
                    </div>

                    <p className="relative z-10 mt-4 text-xs text-zinc-400">
                        {periodNote}
                    </p>
                </>
            ) : (
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative z-10 mt-4"
                >
                    <h2 className="text-2xl font-black">
                        Belum ketebak nih jam favoritnya
                    </h2>
                    <p className="mt-2 text-sm text-zinc-300">
                        Aktivitas commit-nya masih terlalu sepi untuk baca pola
                        jam ngodingmu.
                    </p>
                </motion.div>
            )}
        </div>
    );
}
