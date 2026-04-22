<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>HealthAI - Your Health Assistant</title>
    @if (file_exists(public_path('build/manifest.json')))
        @vite(['resources/css/app.css', 'resources/js/main.jsx'])
    @else
        <script type="module">
            import RefreshRuntime from 'http://localhost:5173/@react-refresh'
            RefreshRuntime.injectIntoGlobalHook(window)
            window.$RefreshReg$ = () => {}
            window.$RefreshSig$ = () => (x) => x
        </script>
        <script type="module" src="http://localhost:5173/resources/js/main.jsx"></script>
        <link rel="stylesheet" href="http://localhost:5173/resources/css/app.css">
    @endif
</head>
<body>
    <div id="app"></div>
</body>
</html>
