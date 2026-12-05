import { WrappedPayload } from '@/types/wrapped';

interface CardProps {
    data: WrappedPayload;
}

export default function StreakCard({ data }: CardProps) {
    const { streak } = data;
    const periodNote =
        streak.period === 'year'
            ? 'Dari kalender kontribusi setahun penuh'
            : 'Berdasarkan aktivitas 90 hari terakhir';

    return (
        <div className="flex h-full w-full flex-col justify-center bg-gradient-to-br from-rose-950 via-pink-950 to-zinc-950 px-7 pt-20 pb-14 text-white">
            <p className="text-xs font-semibold tracking-wider text-rose-300 uppercase">
                Rekor Konsistensi
            </p>
            <h2 className="mt-2 text-2xl font-bold text-zinc-100">
                Streak terpanjangmu bertahan selama
            </h2>

            <p className="mt-5 text-6xl font-black tracking-tight text-rose-400">
                {streak.longest_days} hari
            </p>
            <p className="mt-1 text-base font-medium text-zinc-200">
                berturut-turut tanpa putus
            </p>

            {streak.longest_start && streak.longest_end && (
                <div className="mt-7 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-zinc-200">
                    <p className="text-xs text-zinc-400">Periode rekor</p>
                    <p className="mt-1 font-semibold">
                        {streak.longest_start} s/d {streak.longest_end}
                    </p>
                </div>
            )}

            <p className="mt-6 text-xs text-zinc-400">{periodNote}</p>
        </div>
    );
}
