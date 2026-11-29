<?php

namespace App\Livewire;

use Illuminate\Contracts\View\View;
use Livewire\Component;

class QuantityEntry extends Component
{
    public string $formId;

    public string $amount = '1250';

    public string $unit = 'TOMAN';

    public string $locale = 'fa-IR';

    public array $draft = ['amount' => '30'];

    public array $rows = ['a' => '100', 'b' => '200'];

    public bool $showExtra = false;

    public string $receipt = '';

    public function mount(string $formId): void
    {
        $this->formId = $formId;

        if ($formId === 'secondary') {
            $this->amount = '500';
        }
    }

    public function save(): void
    {
        $validated = $this->validate(['amount' => ['required', 'string', 'max:128']]);

        $this->receipt = $validated['amount'];
    }

    public function changeOnServer(): void
    {
        $this->amount = '2500';
        $this->draft = ['amount' => '75'];
        $this->rows = ['a' => '300', 'c' => '600'];
        $this->showExtra = true;
    }

    public function resetForm(): void
    {
        $this->reset('amount', 'unit', 'locale', 'draft', 'rows', 'showExtra');
    }

    public function render(): View
    {
        return view('quantity-entry');
    }
}
