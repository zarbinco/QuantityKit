<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link rel="icon" href="data:,">
    <title>QuantityKit Livewire fixture</title>
    @livewireStyles
    <script type="module" src="/app.js"></script>
</head>
<body data-page="{{ $page }}"
      data-php="{{ PHP_VERSION }}"
      data-laravel="{{ app()->version() }}"
      data-livewire="{{ Composer\InstalledVersions::getPrettyVersion('livewire/livewire') }}">
    <h1>QuantityKit Livewire fixture</h1>
    @if ($page === 'home')
        <a id="navigate-next" href="/other" wire:navigate>Open the second page</a>
    @else
        <a id="navigate-home" href="/" wire:navigate>Return to the first page</a>
    @endif

    @livewire('quantity-entry', ['formId' => 'primary'], key('primary'))
    @livewire('quantity-entry', ['formId' => 'secondary'], key('secondary'))

    @livewireScriptConfig
</body>
</html>
