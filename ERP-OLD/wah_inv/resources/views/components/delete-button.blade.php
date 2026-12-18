@props(['item', 'isInUse' => false])

@php
    $modalId = 'positionModal-' . $item->id;
    $isConsumable = (int) $item->consumable === 1;
@endphp

<button type="button" class="btn btn-danger m-auto" style="display: flex; flex-wrap: nowrap; align-items: center;" onclick="$('#{{ $modalId }}').modal('show')" data-toggle="tooltip" data-placement="top" title="{{ $isInUse ? 'Cannot dispose: Item is currently assigned or borrowed' : 'Dispose Item' }}" {{ $isInUse ? 'disabled' : '' }}>
    <svg style="padding-bottom: 2px;" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-trash" viewBox="0 0 16 16">
        <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z"/>
        <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z"/>
    </svg>
</button>

<div class="modal fade" id="{{ $modalId }}" tabindex="-1" role="dialog">
    <div class="modal-dialog" role="document">
        <div class="modal-content">
            <form action="{{ route('items.destroy', $item->id) }}" method="POST" class="d-inline dispose-item-form" data-item-id="{{ $item->id }}" data-modal-id="{{ $modalId }}">
                @csrf
                @method('DELETE')
                <div class="modal-header">
                    <h5 class="modal-title" id="{{ $modalId }}">{{ $isConsumable ? 'Dispose Consumable' : 'Dispose Item' }}</h5>
                    <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                        <span aria-hidden="true">&times;</span>
                    </button>
                </div>
                <div class="modal-body">
                    @if($isConsumable)
                        <p class="text-center mb-3">Dispose quantity for {{ $item->name }}.</p>
                        <div class="form-group mb-1">
                            <label for="disposeQuantity-{{ $item->id }}">Quantity Counter</label>
                            <input
                                type="number"
                                id="disposeQuantity-{{ $item->id }}"
                                name="dispose_quantity"
                                class="form-control"
                                min="1"
                                max="{{ $item->quantity }}"
                                value="1"
                                required
                            >
                        </div>
                        <small class="text-muted">Maximum: {{ $item->quantity }}</small>
                    @else
                        <p class="text-center mb-0">Set {{ $item->name }} status to <strong>For Disposal</strong>?</p>
                    @endif
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancel</button>
                    <button type="submit" class="btn btn-danger">
                        <svg style="padding-bottom: 2px; margin-right: 5px;" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-trash" viewBox="0 0 16 16">
                            <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z"/>
                            <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z"/>
                        </svg>    
                        Dispose
                    </button>
                </div>
            </form>
        </div>
    </div>
</div>
