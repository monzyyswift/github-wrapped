import CommitHoursCard from '@/components/wrapped/cards/commit-hours-card';
import ContributionsCard from '@/components/wrapped/cards/contributions-card';
import IntroCard from '@/components/wrapped/cards/intro-card';
import LanguagesCard from '@/components/wrapped/cards/languages-card';
import PersonaCard from '@/components/wrapped/cards/persona-card';
import StreakCard from '@/components/wrapped/cards/streak-card';
import TopRepoCard from '@/components/wrapped/cards/top-repo-card';
import StoryViewer from '@/components/wrapped/story-viewer';
import { WrappedError, WrappedPayload } from '@/types/wrapped';
import { Head, Link } from '@inertiajs/react';
import { AlertCircle, ArrowLeft } from 'lucide-react';

interface WrappedPageProps {
    username: string;
    wrapped: WrappedPayload | null;
    error: WrappedError | null;
}

export default function Wrapped({ username, wrapped, error }: WrappedPageProps) {
    if (error || !wrapped) {
        const errorHeading =
            error?.type === 'not_found'
                ? 'Username nggak ketemu'
                : error?.type === 'invalid_username'
                  ? 'Username-nya kurang pas'
                  : error?.type === 'rate_limit'
                    ? 'GitHub lagi membatasi akses'
                    : error?.type === 'unavailable'
                      ? 'GitHub lagi nggak bisa dihubungi'
                      : 'Waduh, gagal dibuka';

        return (
            <>
                <Head title={`Gagal Memuat @${username} — GitHub Wrapped`} />
                <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-5 py-12 text-zinc-50">
                    <div className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-900/80 p-8 text-center">
                        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400">
                            <AlertCircle className="h-6 w-6" />
                        </div>
                        <h1 className="text-2xl font-bold text-white">{errorHeading}</h1>
                        <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                            {error?.message ?? 'Data GitHub belum bisa diambil saat ini. Coba sebentar lagi, ya!'}
                        </p>
                        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
                            <Link
                                href="/"
                                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-400 px-5 py-3 text-sm font-bold text-zinc-950 transition hover:bg-emerald-300"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                <span>Coba Username Lain</span>
                            </Link>
                            {(error?.type === 'rate_limit' || error?.type === 'unavailable') && (
                                <button
                                    type="button"
                                    onClick={() => window.location.reload()}
                                    className="inline-flex cursor-pointer items-center justify-center rounded-2xl border border-zinc-700 bg-zinc-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-700"
                                >
                                    Coba Lagi
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </>
        );
    }

    const slides = [
        <IntroCard key="intro" data={wrapped} />,
        <ContributionsCard key="contributions" data={wrapped} />,
        <LanguagesCard key="languages" data={wrapped} />,
        <CommitHoursCard key="commit-hours" data={wrapped} />,
        <StreakCard key="streak" data={wrapped} />,
        <TopRepoCard key="top-repo" data={wrapped} />,
        <PersonaCard key="persona" data={wrapped} />,
    ];

    return (
        <>
            <Head title={`${wrapped.profile.name} (@${wrapped.profile.username}) — GitHub Wrapped`} />
            <StoryViewer slides={slides} backHref="/" />
        </>
    );
}
