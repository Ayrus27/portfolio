<!doctype html>
<html lang="id" data-theme="light">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ config('ayrusdev.seo.title') }}</title>
    <meta name="description" content="{{ config('ayrusdev.seo.description') }}">
    <link rel="canonical" href="{{ url()->current() }}">
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <meta property="og:title" content="{{ config('ayrusdev.seo.title') }}">
    <meta property="og:description" content="{{ config('ayrusdev.seo.description') }}">
    <meta property="og:type" content="website">
    <meta property="og:url" content="{{ url()->current() }}">

    <script>
        (function () {
            try {
                var saved = localStorage.getItem('ayrusdev-theme');
                var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
                var theme = saved === 'dark' || saved === 'light' ? saved : (prefersDark ? 'dark' : 'light');
                document.documentElement.dataset.theme = theme;
            } catch (error) {
                document.documentElement.dataset.theme = 'light';
            }
        })();
    </script>

    @fonts
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.jsx'])
</head>
<body>
    <div id="app">
        <main class="mx-auto max-w-6xl px-5 py-16">
            <p class="font-mono text-sm">AyrusDev</p>
            <h1 class="mt-2 font-display text-3xl font-bold">
                Surya Subekti, Mahasiswa S1 Ilmu Komputer Universitas Putra Bangsa
            </h1>
            <p class="mt-4 max-w-2xl text-base">
                {{ config('ayrusdev.owner.tagline') }}
            </p>
            <noscript>
                <p class="mt-4 text-sm">
                    Aktifkan JavaScript di browser Anda untuk mengakses fitur interaktif 3D, tab portofolio, dan komentar realtime.
                </p>
            </noscript>
        </main>
    </div>

    <script id="ayrusdev-initial-data" type="application/json">@json($initialData)</script>
</body>
</html>
