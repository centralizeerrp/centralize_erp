@php $pendingRequests = $pendingRequests ?? collect(); @endphp
<div class="panel">
    <div class="panel-header">
        <div class="panel-title">Names of Pending Request</div>
        <div class="panel-search">
            <form action="" method="GET">
                <input type="search" name="q" class="form-control" placeholder="Search">
            </form>
        </div>
    </div>
    <div class="panel-body">
        @forelse($pendingRequests as $req)
            <div class="pending-item">
                <div class="pending-meta">
                    <div><strong>Name:</strong> {{ ($req->fname ?? '') . ' ' . ($req->lname ?? '') }}</div>
                    <div><strong>Email:</strong> {{ $req->email ?? 'N/A' }}</div>
                    <div><strong>Date of request:</strong> {{ $req->created_at ? $req->created_at->format('Y-m-d') : '' }}</div>
                </div>
                <div class="pending-actions">
                    <a href="{{ route('employees.approve', $req->id) }}" class="btn-accept">Approve</a>
                    <form action="{{ route('employees.decline', $req->id) }}" method="POST" style="display:inline">
                        @csrf
                        <button type="submit" class="btn-decline">Decline</button>
                    </form>
                </div>
            </div>
        @empty
            <div class="text-center">No pending requests.</div>
        @endforelse
        <div class="center" style="margin-top:12px">
            {{-- mock pagination UI to match mockup visuals; replace with real paginator if available --}}
            <div class="pagination-custom">
                <span>&laquo;</span>
                @for($i=1;$i<=7;$i++)<a href="#">{{$i}}</a>@endfor
                <span>...</span>
                <a href="#">22</a>
                <span>&raquo;</span>
            </div>
        </div>
    </div>
</div>
