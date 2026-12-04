import { WrappedError, WrappedPayload } from '@/types/wrapped';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, AlertCircle } from 'lucide-react';

interface WrappedPageProps {
    username: string;
    wrapped: WrappedPayload | null;
    error: WrappedError | null;
}

export default function Wrapped({ username, wrapped, error }: WrappedPageProps) {
    if (error || !wrapped) {
        return (
            <>
                <Head title={`Gagal Memuat @${username} — GitHub Wrapped`} />
                <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-5 py-12 text-zinc-50">
                    <div className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-900/80 p-8 text-center">
                        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400">
                            <AlertCircle className="h-6 w-6" />
                        </div>
                        <h1 className="text-2xl font-bold text-white">
                            Waduh, gagal dibuka
                        </h1>
                        <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                            {error?.message ??
                                'Data GitHub belum bisa diambil saat ini. Coba sebentar lagi, ya!'}
                        </p>
                        <Link
                            href="/"
                            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-emerald-400 px-5 py-3 text-sm font-bold text-zinc-950 transition hover:bg-emerald-300"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            <span>Coba Username Lain</span>
                        </Link>
                    </div>
                </div>
            </>
        );
    }

    const periodLabel =
        wrapped.period === 'year'
            ? `Sepanjang ${wrapped.profile.year}`
            : '90 Hari Terakhir';

    return (
        <>
            <Head title={`${wrapped.profile.name} (@${wrapped.profile.username}) — GitHub Wrapped`} />
            <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-5 py-12 text-zinc-50">
                <div className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-900/90 p-7">
                    <div className="flex items-center gap-4">
                        <img
                            src={wrapped.profile.avatar_url}
                            alt={wrapped.profile.name}
                            className="h-16 w-16 rounded-2xl border border-zinc-700 object-cover"
                        />
                        <div>
                            <span className="inline-block rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                                {periodLabel}
                            </span>
                            <h1 className="mt-1 text-xl font-bold text-white">
                                {wrapped.profile.name}
                            </h1>
                            <p className="text-sm text-zinc-400">
                                @{wrapped.profile.username}
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 grid grid-cols-2 gap-3">
                        <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4">
                            <p className="text-xs text-zinc-400">Kontribusi</p>
                            <p className="mt-1 text-2xl font-black text-emerald-400">
                                {wrapped.contributions.total}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4">
                            <p className="text-xs text-zinc-400">Streak Terpanjang</p>
                            <p className="mt-1 text-2xl font-black text-violet-400">
                                {wrapped.streak.longest_days} hari
                            </p>
                        </div>
                    </div>

                    <div className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4">
                        <p className="text-xs text-zinc-400">Persona</p>
                        <p className="mt-1 text-base font-bold text-white">
                            {wrapped.persona.badge} {wrapped.persona.title}
                        </p>
                        <p className="mt-1 text-xs text-zinc-400">
                            {wrapped.persona.tagline}
                        </p>
                    </div>

                    <Link
                        href="/"
                        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-zinc-700 bg-zinc-800/80 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-700"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Cek Username Lain</span>
                    </Link>
                </div>
            </div>
        </>
    );
}
