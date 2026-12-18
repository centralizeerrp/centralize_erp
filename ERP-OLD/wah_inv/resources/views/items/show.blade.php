<!-- resources/views/items/show.blade.php -->
<x-app-layout>
    <x-slot name="header">
        <h2 class="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">
            {{ __('Item Details') }}
        </h2>
    </x-slot>

    <div class="py-12">
        <div class="max-w-7xl mx-auto sm:px-6 lg:px-8">
            <div class="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg">
                <div class="p-6 text-gray-900 dark:text-gray-100">
                    <h3>{{ ucfirst($item->name) }}</h3>
                    <p>Quantity: {{ $item->quantity }}</p>
                    <p>Unit of Measure: {{ $item->unit }}</p>
                    <a href="{{ route('items.index') }}" class="btn btn-secondary">Back to Items</a>
                </div>
            </div>
        </div>
    </div>
</x-app-layout>
