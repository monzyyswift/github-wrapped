import { Head, useForm } from '@inertiajs/react';
import { ArrowRight, Github, Loader2, Sparkles } from 'lucide-react';
import { FormEvent, useState } from 'react';

const USERNAME_PATTERN = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;

export default function Home() {
    const { data, setData, post, processing, errors, clearErrors } = useForm({
        username: '',
    });
    const [clientError, setClientError] = useState<string | null>(null);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const trimmed = data.username.trim();

        if (!trimmed) {
            setClientError('Isi dulu username GitHub-mu, ya!');
            return;
        }

        if (!USERNAME_PATTERN.test(trimmed)) {
            setClientError(
                'Format username GitHub kurang pas. Pakai huruf, angka, atau tanda hubung (-) aja ya.',
            );
            return;
        }

        setClientError(null);
        clearErrors('username');
        post('/generate');
    };

    const errorMessage = clientError ?? errors.username;

    return (
        <>
            <Head title="GitHub Wrapped — Kilas Balik Ngodingmu" />

            <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-zinc-950 px-5 py-12 text-zinc-50">
                {/* Ambient poster glow */}
                <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-emerald-500/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 right-1/4 h-80 w-80 rounded-full bg-violet-600/20 blur-3xl" />

                <main className="relative z-10 w-full max-w-md">
                    <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-3.5 py-1.5 text-xs font-medium text-emerald-400">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Kilas Balik Aktivitas GitHub</span>
                    </div>

                    <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl">
                        GitHub{' '}
                        <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-violet-400 bg-clip-text text-transparent">
                            Wrapped
                        </span>
                    </h1>

                    <p className="mt-4 text-base leading-relaxed text-zinc-400">
                        Penasaran seberapa sibuk kamu ngoding tahun ini? Masukkan
                        username GitHub-mu, terus lihat rangkuman ceritanya dalam
                        sekejap.
                    </p>

                    <form onSubmit={handleSubmit} className="mt-8 space-y-4">
                        <div>
                            <label
                                htmlFor="username"
                                className="mb-2 block text-sm font-semibold text-zinc-300"
                            >
                                Username GitHub
                            </label>
                            <div className="relative flex items-center">
                                <span className="pointer-events-none absolute left-4 text-zinc-500">
                                    <Github className="h-5 w-5" />
                                </span>
                                <input
                                    id="username"
                                    type="text"
                                    autoComplete="off"
                                    autoCapitalize="none"
                                    spellCheck={false}
                                    disabled={processing}
                                    value={data.username}
                                    onChange={(e) => {
                                        setData('username', e.target.value);
                                        if (clientError) setClientError(null);
                                    }}
                                    placeholder="contoh: taylorotwell"
                                    className="w-full rounded-2xl border border-zinc-800 bg-zinc-900/90 py-4 pr-4 pl-12 text-base font-medium text-white placeholder-zinc-500 transition outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 disabled:opacity-60"
                                />
                            </div>

                            {errorMessage && (
                                <p
                                    role="alert"
                                    className="mt-2 text-sm font-medium text-rose-400"
                                >
                                    {errorMessage}
                                </p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-emerald-400 px-6 py-4 text-base font-bold text-zinc-950 transition hover:bg-emerald-300 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
                        >
                            {processing ? (
                                <>
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                    <span>Lagi ngambil data GitHub...</span>
                                </>
                            ) : (
                                <>
                                    <span>Generate</span>
                                    <ArrowRight className="h-5 w-5" />
                                </>
                            )}
                        </button>
                    </form>

                    <p className="mt-6 text-center text-xs text-zinc-500">
                        Cuma pakai data publik GitHub. Nggak perlu login atau
                        kasih izin apa pun.
                    </p>
                </main>
            </div>
        </>
    );
}
