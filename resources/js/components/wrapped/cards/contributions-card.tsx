import { WrappedPayload } from '@/types/wrapped';

interface CardProps {
    data: WrappedPayload;
}

export default function ContributionsCard({ data }: CardProps) {
    const { contributions, profile } = data;
    const periodText =
        contributions.period === 'year'
            ? `Sepanjang tahun ${profile.year}`
            : 'Dalam 90 hari terakhir';

    return (
        <div className="flex h-full w-full flex-col justify-center bg-gradient-to-br from-emerald-950 via-teal-950 to-zinc-950 px-7 pt-20 pb-14 text-white">
            <p className="text-xs font-semibold tracking-wider text-emerald-300 uppercase">
                Total Aktivitas
            </p>
            <h2 className="mt-2 text-2xl font-bold text-zinc-100">
                {periodText}, kamu mencatat
            </h2>

            <p className="mt-5 text-6xl font-black tracking-tight text-emerald-400">
                {contributions.total.toLocaleString('id-ID')}
            </p>
            <p className="mt-1 text-lg font-semibold text-zinc-200">
                total kontribusi di GitHub
            </p>

            <div className="mt-8 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs text-zinc-400">Commit</p>
                    <p className="mt-1 text-2xl font-extrabold">
                        {contributions.commits.toLocaleString('id-ID')}
                    </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs text-zinc-400">Pull Request</p>
                    <p className="mt-1 text-2xl font-extrabold">
                        {contributions.pull_requests.toLocaleString('id-ID')}
                    </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs text-zinc-400">Issues</p>
                    <p className="mt-1 text-2xl font-extrabold">
                        {contributions.issues.toLocaleString('id-ID')}
                    </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs text-zinc-400">Hari Aktif</p>
                    <p className="mt-1 text-2xl font-extrabold">
                        {contributions.active_days.toLocaleString('id-ID')}
                    </p>
                </div>
            </div>
        </div>
    );
}
