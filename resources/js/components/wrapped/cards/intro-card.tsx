import { WrappedPayload } from '@/types/wrapped';

interface CardProps {
    data: WrappedPayload;
}

export default function IntroCard({ data }: CardProps) {
    const { profile, period } = data;
    const periodLabel =
        period === 'year' ? `Edisi ${profile.year}` : '90 Hari Terakhir';

    return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-zinc-900 via-emerald-950 to-zinc-950 px-7 pt-20 pb-14 text-center text-white">
            <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-emerald-300 uppercase">
                GitHub Wrapped · {periodLabel}
            </span>

            <img
                src={profile.avatar_url}
                alt={profile.name}
                className="mt-7 h-28 w-28 rounded-3xl border-2 border-emerald-400/50 object-cover shadow-xl"
            />

            <h1 className="mt-6 text-3xl font-black tracking-tight">
                {profile.name}
            </h1>
            <p className="mt-1 text-base font-medium text-emerald-300">
                @{profile.username}
            </p>

            {profile.bio && (
                <p className="mt-4 line-clamp-3 max-w-xs text-sm leading-relaxed text-zinc-300">
                    {profile.bio}
                </p>
            )}

            <div className="mt-8 flex items-center gap-6 text-sm text-zinc-300">
                <div>
                    <p className="text-xl font-extrabold text-white">
                        {profile.public_repos}
                    </p>
                    <p className="text-xs text-zinc-400">Repo Publik</p>
                </div>
                <div className="h-8 w-px bg-white/15" />
                <div>
                    <p className="text-xl font-extrabold text-white">
                        {profile.followers}
                    </p>
                    <p className="text-xs text-zinc-400">Followers</p>
                </div>
            </div>
        </div>
    );
}
