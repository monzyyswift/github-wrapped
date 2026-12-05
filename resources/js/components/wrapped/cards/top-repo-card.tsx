import { WrappedPayload } from '@/types/wrapped';
import { GitFork, Star } from 'lucide-react';

interface CardProps {
    data: WrappedPayload;
}

export default function TopRepoCard({ data }: CardProps) {
    const { top_repo } = data;

    return (
        <div className="flex h-full w-full flex-col justify-center bg-gradient-to-br from-sky-950 via-blue-950 to-zinc-950 px-7 pt-20 pb-14 text-white">
            <p className="text-xs font-semibold tracking-wider text-sky-300 uppercase">
                Repo Paling Bersinar
            </p>

            {top_repo ? (
                <>
                    <h2 className="mt-2 text-3xl font-black tracking-tight break-words">
                        {top_repo.name}
                    </h2>

                    {top_repo.description && (
                        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-zinc-300">
                            {top_repo.description}
                        </p>
                    )}

                    <div className="mt-7 grid grid-cols-2 gap-3">
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                                <Star className="h-3.5 w-3.5 text-amber-400" />
                                <span>Stars</span>
                            </div>
                            <p className="mt-1 text-2xl font-extrabold">
                                {top_repo.stars.toLocaleString('id-ID')}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                                <GitFork className="h-3.5 w-3.5 text-sky-400" />
                                <span>Forks</span>
                            </div>
                            <p className="mt-1 text-2xl font-extrabold">
                                {top_repo.forks.toLocaleString('id-ID')}
                            </p>
                        </div>
                    </div>

                    {top_repo.language && (
                        <p className="mt-5 text-xs text-zinc-300">
                            Bahasa utama:{' '}
                            <span className="font-bold text-white">
                                {top_repo.language}
                            </span>
                        </p>
                    )}

                    <a
                        href={top_repo.url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-6 inline-flex w-fit items-center rounded-xl border border-sky-400/30 bg-sky-400/15 px-4 py-2 text-xs font-semibold text-sky-200 transition hover:bg-sky-400/25"
                    >
                        Lihat di GitHub
                    </a>
                </>
            ) : (
                <div className="mt-4">
                    <h2 className="text-2xl font-bold">
                        Belum ada repo publik
                    </h2>
                    <p className="mt-2 text-sm text-zinc-300">
                        Buat repo publik pertamamu di GitHub biar muncul di
                        sini tahun depan!
                    </p>
                </div>
            )}
        </div>
    );
}
