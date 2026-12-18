@php $lowStockItems = $lowStockItems ?? collect(); @endphp
<div class="panel">
    <div class="panel-header">
        <div class="panel-title">Out of Stocks (Consumables)</div>
        <div style="font-size:13px; opacity:.95">See All</div>
    </div>
    <div class="panel-body">
        @forelse($lowStockItems as $it)
            <div class="out-stock-item">
                <div>{{ $it->name ?? $it->item->name ?? 'Item' }}</div>
                <div><button class="restock-btn">Restock</button></div>
            </div>
        @empty
            <div class="text-center">No low-stock consumables.</div>
        @endforelse
    </div>
</div>
