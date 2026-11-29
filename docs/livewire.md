# Livewire integration

Register the QuantityKit plugin on the Alpine instance bundled with Livewire. The setup below uses Livewire's ESM entry in both Livewire 3 and 4. [Livewire 3 installation](https://livewire.laravel.com/docs/3.x/installation) · [Livewire 4 installation](https://livewire.laravel.com/docs/4.x/installation)

## Register the plugin before starting Livewire

Keep `@livewireStyles` and the application's Vite entry in the layout. Use `@livewireScriptConfig` in place of `@livewireScripts` when loading the manually bundled entry.

```blade
<!doctype html>
<html lang="en">
    <head>
        @livewireStyles
        @vite(['resources/js/app.js'])
    </head>
    <body>
        {{ $slot }}
        @livewireScriptConfig
    </body>
</html>
```

In `resources/js/app.js`, configure the kit and formatter once, register the plugin on Livewire's `Alpine` export, and call `Livewire.start()`. That call starts the bundled Alpine instance as well. Rebuild the Vite assets after updating Livewire through Composer.

```js
import {
  Alpine,
  Livewire,
} from '../../vendor/livewire/livewire/dist/livewire.esm.js'
import { createQuantityKit } from '@zarbinco/quantity-kit'
import { createQuantityPlugin } from '@zarbinco/quantity-kit/alpine'
import { createCatalogRegistry } from '@zarbinco/quantity-kit/catalog'
import { createIranianRialTomanCatalog } from '@zarbinco/quantity-kit/catalog/currency'
import { createQuantityFormatter } from '@zarbinco/quantity-kit/formatting'

const iranian = createIranianRialTomanCatalog({
  aliases: true,
  legacyIrrAlias: true,
})
const registry = createCatalogRegistry({ catalogs: [iranian] })
const kit = createQuantityKit({ registry, locale: 'fa-IR' })
const formatter = createQuantityFormatter({ kit })

Alpine.plugin(createQuantityPlugin({ kit, formatter }))
Livewire.start()
```

This example explicitly includes the ten-rials-per-toman profile and opts into the legacy `IRR` alias. Select the registry and monetary conventions appropriate to your application. [Currency profiles](currency-data.md) · [Livewire 3 and Alpine](https://livewire.laravel.com/docs/3.x/alpine) · [Livewire 4 and Alpine](https://livewire.laravel.com/docs/4.x/alpine)

## Format while typing and submit the original string

Declare the backend property as `public string $amount = '';` and use an ordinary `wire:model` binding. The input and Livewire property keep the original string, including any decimal places or digits beyond JavaScript's safe-integer range.

```blade
<form wire:submit="save" x-data>
    <label for="amount">Amount</label>
    <input id="amount" type="text" inputmode="decimal" wire:model="amount">
    <small lang="fa-IR" dir="rtl"
           x-text="$quantity.words($wire.amount, 'TOMAN')"></small>
    <button type="submit">Save</button>
</form>
```

Entering `1250000` displays `یک میلیون و دویست و پنجاه هزار تومان`. For Persian input with localized separators such as `۱٬۲۵۰٫۷۵`, pass `{ inputLocale: 'fa-IR' }` as the third argument. Bind the amount with `type="text"` and `inputmode="decimal"` to preserve exact strings.

Ordinary `wire:model` updates the browser-side `$wire.amount` as the user types. A later Livewire action sends the current string to the server. The preview uses Alpine `x-text` and stays reactive without entanglement, a server action, or a separate Livewire update request. Livewire 4 also lets modifiers change when browser-side state updates, so use the unmodified binding for a preview on each keystroke. [Livewire 3 binding](https://livewire.laravel.com/docs/3.x/wire-model) · [Livewire 4 binding](https://livewire.laravel.com/docs/4.x/wire-model) · [Livewire 4 binding changes](https://livewire.laravel.com/docs/4.x/upgrading#wiremodel-modifiers-now-control-client-side-sync-timing)

Use the same pattern for nested properties and dynamic unit or locale selection.

```blade
<div x-data>
    <label for="draft-amount">Draft amount</label>
    <input id="draft-amount" type="text" inputmode="decimal" wire:model="draft.amount">
    <label for="draft-unit">Unit</label>
    <select id="draft-unit" wire:model="unit">
        <option value="TOMAN">Toman</option>
        <option value="IRR">Rial</option>
    </select>
    <label for="draft-locale">Language</label>
    <select id="draft-locale" wire:model="locale">
        <option value="fa-IR">Persian</option>
        <option value="en-US">English</option>
    </select>
    <output x-text="$quantity.words($wire.draft.amount, $wire.unit, { locale: $wire.locale })"></output>
</div>
```

Initialize `draft.amount`, `unit`, and `locale` on the Livewire component. Validate and authorize submitted values on the server. The browser preview is display text, while the original input is the value your application receives. An application's `wire:model.live`, polling, navigation, and actions still make their own requests. After the page and its assets load, formatting continues offline. Submitting a Livewire form still requires the server.

## Run the browser fixtures

With the repository's npm development dependencies installed, run the following on a machine with PHP 8.3 or later, the DOM and mbstring PHP extensions, Composer, Chrome, and localhost access. Each fixture installs its locked Laravel and Livewire dependencies in an isolated temporary directory and bundles the actual npm tarball. Composer needs access to its package repositories or a populated download cache.

```sh
npm run build
npm run test:livewire3
npm run test:livewire4
```

The fixtures pin Laravel 13.44.1 with Livewire 3.8.12 and 4.4.10 respectively. The checks verify one bundled Alpine instance, immediate local formatting, zero application requests during typing, and a normal submit request carrying the exact `9007199254740993` input. They also cover nested fields, dynamic units and locale, keyed rows, server changes and reset through DOM morphing, multiple components, offline formatting, and `wire:navigate`. Each run prints the actual framework and browser versions. Set `PHP_PATH`, `COMPOSER_PHAR`, or `CHROME_PATH` to use a different executable or Composer PHAR.

On Windows, the fixture defaults to the Composer Setup installation at `C:/ProgramData/ComposerSetup/bin/composer.phar`. Set `COMPOSER_PHAR` for a portable installation. Set `COMPOSER_CACHE_DIR` to reuse a populated cache between runs and `COMPOSER_DISABLE_NETWORK=1` for a cached Composer install.
