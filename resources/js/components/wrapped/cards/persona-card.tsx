import { WrappedPayload } from '@/types/wrapped';
import { Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { Check, Share2 } from 'lucide-react';
import { useState } from 'react';

interface CardProps {
    data: WrappedPayload;
}

export default function PersonaCard({ data }: CardProps) {
    const { persona, profile } = data;
    const [copied, setCopied] = useState(false);

    const copyLink = async (url: string): Promise<boolean> => {
        if (navigator.clipboard?.writeText) {
            try {
                await navigator.clipboard.writeText(url);
                return true;
            } catch {
                // Clipboard permission can be denied; try the legacy fallback below.
            }
        }

        const input = document.createElement('textarea');
        input.value = url;
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();

        const copied = document.execCommand('copy');
        document.body.removeChild(input);

        return copied;
    };

    const handleShare = async () => {
        const shareUrl = `${window.location.origin}/u/${encodeURIComponent(profile.username)}`;

        if (navigator.share) {
            try {
                await navigator.share({
                    title: `${profile.name} — GitHub Wrapped`,
                    text: `${persona.badge} ${persona.title}: Lihat kilas balik GitHub @${profile.username}!`,
                    url: shareUrl,
                });
                return;
            } catch (error) {
                // User closed the share sheet on purpose; don't copy behind their back.
                if (error instanceof DOMException && error.name === 'AbortError') {
                    return;
                }
            }
        }

        if (await copyLink(shareUrl)) {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#1a0624] px-6 pt-20 pb-12 text-center text-white">
            {/* Poster celebratory aura */}
            <div className="pointer-events-none absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-fuchsia-500/25 blur-3xl" />
            <div className="pointer-events-none absolute right-0 -bottom-24 h-72 w-72 rounded-full bg-amber-400/15 blur-3xl" />

            <motion.div
                initial={{ opacity: 0, scale: 0.4, rotate: -15 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{
                    type: 'spring',
                    stiffness: 200,
                    damping: 14,
                    delay: 0.1,
                }}
                className="relative z-10 flex h-24 w-24 items-center justify-center rounded-3xl border border-fuchsia-300/30 bg-white/10 text-5xl shadow-2xl backdrop-blur-sm"
            >
                {persona.badge}
            </motion.div>

            <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.22 }}
                className="relative z-10 mt-6 text-xs font-extrabold tracking-widest text-fuchsia-300 uppercase"
            >
                Persona Ngodingmu
            </motion.p>

            <motion.h2
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3 }}
                className="relative z-10 mt-2 text-3xl leading-tight font-black tracking-tight sm:text-4xl"
            >
                {persona.title}
            </motion.h2>

            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.45, delay: 0.4 }}
                className="relative z-10 mt-3 max-w-xs text-sm leading-relaxed text-zinc-200"
            >
                {persona.tagline}
            </motion.p>

            <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.5 }}
                className="relative z-10 mt-8 flex w-full flex-col gap-3"
            >
                <button
                    type="button"
                    onClick={handleShare}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3.5 text-sm font-black text-zinc-950 shadow-lg transition hover:bg-zinc-200 active:scale-[0.99]"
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
                    className="flex w-full items-center justify-center rounded-2xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
                >
                    Cek Username Lain
                </Link>
            </motion.div>
        </div>
    );
}
