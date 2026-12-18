<div {{ $attributes->merge(['class' => 'stats-card panel']) }}>
    <div class="stats-content">
        <small>{{ $title ?? '' }}</small>
        <h3>{{ $count ?? 0 }}</h3>
    </div>
    <div class="stats-icon">
        {{ $slot }}
    </div>
</div>
