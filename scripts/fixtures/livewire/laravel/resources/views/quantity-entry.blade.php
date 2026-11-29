<section id="{{ $formId }}">
    <h2>{{ ucfirst($formId) }} amount</h2>
    <form wire:submit="save" x-data>
        <label for="{{ $formId }}-amount">Amount</label>
        <input id="{{ $formId }}-amount" type="text" inputmode="decimal" wire:model="amount">
        <small id="{{ $formId }}-words" lang="fa-IR" dir="rtl"
               x-text="$quantity.words($wire.amount, 'TOMAN')"></small>

        <label for="{{ $formId }}-unit">Unit</label>
        <select id="{{ $formId }}-unit" wire:model="unit">
            <option value="TOMAN">Toman</option>
            <option value="IRR">Legacy rial</option>
        </select>
        <label for="{{ $formId }}-locale">Output language</label>
        <select id="{{ $formId }}-locale" wire:model="locale">
            <option value="fa-IR">Persian</option>
            <option value="en-US">English</option>
        </select>
        <output id="{{ $formId }}-localized" x-bind:lang="$wire.locale"
                x-text="$quantity.words($wire.amount, $wire.unit, { locale: $wire.locale })"></output>

        <label for="{{ $formId }}-nested">Nested amount</label>
        <input id="{{ $formId }}-nested" type="text" inputmode="decimal" wire:model="draft.amount">
        <output id="{{ $formId }}-nested-words"
                x-text="$quantity.words($wire.draft.amount, 'TOMAN', { inputLocale: 'fa-IR' })"></output>

        @foreach ($rows as $row => $amount)
            <div id="{{ $formId }}-row-{{ $row }}" wire:key="{{ $formId }}-row-{{ $row }}">
                <label for="{{ $formId }}-row-{{ $row }}-input">Row {{ $row }} amount</label>
                <input id="{{ $formId }}-row-{{ $row }}-input" type="text" inputmode="decimal"
                       wire:model="rows.{{ $row }}">
                <output id="{{ $formId }}-row-{{ $row }}-words"
                        x-text="$quantity.words($wire.rows[@js($row)], 'TOMAN')"></output>
            </div>
        @endforeach

        @if ($showExtra)
            <output id="{{ $formId }}-extra" wire:key="{{ $formId }}-extra"
                    x-text="$quantity.words($wire.draft.amount, 'TOMAN')"></output>
        @endif

        <button id="{{ $formId }}-submit" type="submit">Save amount</button>
        <button id="{{ $formId }}-change" type="button" wire:click="changeOnServer">Change on server</button>
        <button id="{{ $formId }}-reset" type="button" wire:click="resetForm">Reset</button>
        <output id="{{ $formId }}-receipt">{{ $receipt }}</output>
    </form>
</section>
