import { WrappedPayload } from '@/types/wrapped';

interface CardProps {
    data: WrappedPayload;
}

export default function LanguagesCard({ data }: CardProps) {
    const { languages } = data;
    const topLanguage = languages[0];

    return (
        <div className="flex h-full w-full flex-col justify-center bg-gradient-to-br from-indigo-950 via-violet-950 to-zinc-950 px-7 pt-20 pb-14 text-white">
            <p className="text-xs font-semibold tracking-wider text-violet-300 uppercase">
                Bahasa Favorit
            </p>

            {topLanguage ? (
                <>
                    <h2 className="mt-2 text-3xl font-black tracking-tight">
                        {topLanguage.name} jadi andalanmu
                    </h2>
                    <p className="mt-2 text-sm text-zinc-300">
                        Berikut daftar bahasa yang paling sering kamu pakai di
                        repo publikmu.
                    </p>

                    <div className="mt-7 space-y-4">
                        {languages.map((lang) => (
                            <div key={lang.name}>
                                <div className="mb-1.5 flex items-center justify-between text-sm font-semibold">
                                    <span>{lang.name}</span>
                                    <span className="text-zinc-300">
                                        {lang.percentage}%
                                    </span>
                                </div>
                                <div className="h-3 w-full overflow-hidden rounded-full bg-white/10">
                                    <div
                                        className="h-full rounded-full"
                                        style={{
                                            width: `${Math.max(lang.percentage, 6)}%`,
                                            backgroundColor: lang.color,
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            ) : (
                <div className="mt-4">
                    <h2 className="text-2xl font-bold">
                        Belum ada bahasa terdeteksi
                    </h2>
                    <p className="mt-2 text-sm text-zinc-300">
                        Sepertinya belum ada repo publik dengan bahasa
                        pemrograman yang tercatat.
                    </p>
                </div>
            )}
        </div>
    );
}
