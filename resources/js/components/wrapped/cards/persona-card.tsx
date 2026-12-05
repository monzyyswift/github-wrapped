import { WrappedPayload } from '@/types/wrapped';
import { Link } from '@inertiajs/react';
import { Check, Share2 } from 'lucide-react';
import { useState } from 'react';

interface CardProps {
    data: WrappedPayload;
}

export default function PersonaCard({ data }: CardProps) {
    const { persona, profile } = data;
    const [copied, setCopied] = useState(false);

    const handleShare = async () => {
        const shareUrl = `${window.location.origin}/u/${encodeURIComponent(profile.username)}`;

        if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(shareUrl);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-fuchsia-950 via-purple-950 to-zinc-950 px-7 pt-20 pb-14 text-center text-white">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-white/15 bg-white/10 text-4xl shadow-lg">
                {persona.badge}
            </div>

            <p className="mt-6 text-xs font-semibold tracking-wider text-fuchsia-300 uppercase">
                Persona Developer Kamu
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight">
                {persona.title}
            </h2>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-zinc-300">
                {persona.tagline}
            </p>

            <div className="mt-8 flex w-full flex-col gap-3">
                <button
                    type="button"
                    onClick={handleShare}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3.5 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200"
                >
                    {copied ? (
                        <>
                            <Check className="h-4 w-4 text-emerald-600" />
                            <span>Link Tersalin!</span>
                        </>
                    ) : (
                        <>
                            <Share2 className="h-4 w-4" />
                            <span>Bagikan Wrapped Ini</span>
                        </>
                    )}
                </button>

                <Link
                    href="/"
                    className="flex w-full items-center justify-center rounded-2xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                    Cek Username Lain
                </Link>
            </div>
        </div>
    );
}
