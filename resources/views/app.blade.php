@php
    $page = $page ?? [];
    $wrappedProp = $page['props']['wrapped'] ?? null;
    $usernameProp = $page['props']['username'] ?? null;
    $errorProp = $page['props']['error'] ?? null;
    $isErrorPage = is_array($errorProp);

    $ogTitle = 'GitHub Wrapped — Kilas Balik Aktivitas Ngodingmu';
    $ogDescription = 'Lihat kilas balik aktivitas GitHub-mu dalam bentuk story cards interaktif ala Wrapped.';

    if (is_array($wrappedProp)) {
        $ogTitle = ($wrappedProp['profile']['name'] ?? 'GitHub User') . ' (@' . ($wrappedProp['profile']['username'] ?? '') . ') — GitHub Wrapped';
        $ogDescription = ($wrappedProp['persona']['badge'] ?? '') . ' ' . ($wrappedProp['persona']['title'] ?? 'Developer') . ' · ' . ($wrappedProp['contributions']['total'] ?? 0) . ' kontribusi di GitHub.';
    } elseif ($isErrorPage && is_string($usernameProp) && $usernameProp !== '') {
        $ogTitle = 'Gagal Memuat @' . $usernameProp . ' — GitHub Wrapped';
        $ogDescription = $errorProp['message'] ?? 'Data GitHub belum bisa diambil saat ini. Coba sebentar lagi, ya!';
    }

    $ogImage = is_array($wrappedProp) && ! empty($wrappedProp['profile']['avatar_url'])
        ? $wrappedProp['profile']['avatar_url']
        : url('/favicon.svg');
@endphp
<!DOCTYPE html>
<html lang="id">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <title inertia>{{ $ogTitle }}</title>
        <meta name="description" content="{{ $ogDescription }}">
        <meta name="theme-color" content="#09090b">
        @if ($isErrorPage)
            <meta name="robots" content="noindex">
        @endif

        <meta property="og:type" content="website">
        <meta property="og:site_name" content="GitHub Wrapped">
        <meta property="og:locale" content="id_ID">
        <meta property="og:url" content="{{ url()->current() }}">
        <meta property="og:title" content="{{ $ogTitle }}">
        <meta property="og:description" content="{{ $ogDescription }}">
        <meta property="og:image" content="{{ $ogImage }}">
        <meta name="twitter:card" content="summary">
        <meta name="twitter:title" content="{{ $ogTitle }}">
        <meta name="twitter:description" content="{{ $ogDescription }}">
        <meta name="twitter:image" content="{{ $ogImage }}">

        <link rel="icon" type="image/svg+xml" href="/favicon.svg">
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600,700" rel="stylesheet" />

        @routes
        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        @inertiaHead
    </head>
    <body class="font-sans antialiased bg-zinc-950 text-zinc-50">
        @inertia
    </body>
</html>
