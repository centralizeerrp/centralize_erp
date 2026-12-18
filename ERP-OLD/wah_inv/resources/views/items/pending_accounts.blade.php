@extends('layouts.app')

@section('content')
<div class="container">
    <h2>Pending Account Approvals</h2>
    <p class="muted">Accounts with <strong>position = staff</strong> and not yet approved by an administrator.</p>

    @php $pendingRequests = $pendingRequests ?? collect(); @endphp

    @include('components.pending-requests', ['pendingRequests' => $pendingRequests])
</div>
@endsection
