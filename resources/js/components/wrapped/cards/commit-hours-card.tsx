import { WrappedPayload } from '@/types/wrapped';

interface CardProps {
    data: WrappedPayload;
}

function formatHour(hour: number): string {
    return `${String(hour).padStart(2, '0')}:00`;
}

export default function CommitHoursCard({ data }: CardProps) {
    const { commit_hours } = data;
    const maxHourCount = Math.max(...commit_hours.hours, 1);

    return (
        <div className="flex h-full w-full flex-col justify-center bg-gradient-to-br from-amber-950 via-orange-950 to-zinc-950 px-7 pt-20 pb-14 text-white">
            <p className="text-xs font-semibold tracking-wider text-amber-300 uppercase">
                Jam Ngoding Favorit (WIB)
            </p>

            {commit_hours.favorite_hour !== null ? (
                <>
                    <h2 className="mt-2 text-2xl font-bold text-zinc-100">
                        Kamu paling produktif jam
                    </h2>
                    <p className="mt-3 text-5xl font-black tracking-tight text-amber-400">
                        {formatHour(commit_hours.favorite_hour)} WIB
                    </p>
                    <p className="mt-1 text-base font-semibold text-amber-200">
                        Tim {commit_hours.favorite_period}
                    </p>

                    <div className="mt-8 flex h-28 items-end gap-1">
                        {commit_hours.hours.map((count, hour) => {
                            const heightPct = Math.round(
                                (count / maxHourCount) * 100,
                            );
                            const isPeak = hour === commit_hours.favorite_hour;

                            return (
                                <div
                                    key={hour}
                                    title={`${formatHour(hour)}: ${count}`}
                                    className="flex flex-1 flex-col items-center justify-end"
                                >
                                    <div
                                        className={`w-full rounded-t-sm ${
                                            isPeak
                                                ? 'bg-amber-400'
                                                : 'bg-white/25'
                                        }`}
                                        style={{
                                            height: `${Math.max(heightPct, 6)}%`,
                                        }}
                                    />
                                </div>
                            );
                        })}
                    </div>
                    <div className="mt-2 flex justify-between text-[10px] text-zinc-400">
                        <span>00:00</span>
                        <span>06:00</span>
                        <span>12:00</span>
                        <span>18:00</span>
                        <span>23:00</span>
                    </div>
                </>
            ) : (
                <div className="mt-4">
                    <h2 className="text-2xl font-bold">
                        Belum ada pola jam commit
                    </h2>
                    <p className="mt-2 text-sm text-zinc-300">
                        Belum cukup aktivitas commit untuk menebak jam
                        favoritmu.
                    </p>
                </div>
            )}
        </div>
    );
}
