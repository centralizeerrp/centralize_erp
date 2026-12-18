git diff -- resources/views/items/requests.blade.php<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>View Requests | WAHIS</title>

    <link rel="icon" href="{{ asset('TAAS.png') }}" type="image/x-icon">
    <link href="https://maxcdn.bootstrapcdn.com/bootstrap/4.5.2/css/bootstrap.min.css" rel="stylesheet">
    <style>
        .navbar-custom {
            background-color: violet;
            color: white;
        }

        .dropdown {
            position: relative;
            display: inline-block;
        }

        .dropbtn {
            background-color: #6420AA;
            color: white;
            font-size: 19px;
            border: none;
            cursor: pointer;
            width: 100%;
            text-align: center;
        }

        .arrow-right {
            display: inline-block;
            margin-left: 5px;
            transition: transform 0.5s ease;
        }

        .rotate {
            transform: rotate(360deg);
        }

        .dropdown-content {
            display: none;
            position: absolute;
            background-color: #7600ff;
            min-width: 160px;
            box-shadow: 0px 8px 16px 0px rgba(0, 0, 0, 0.2);
            z-index: 1;
            width: 100%;
            border-radius: 10px;
            left: 0px;
            top: 100%;
            margin-top: 5px;
        }

        .dropdown-content a {
            color: white;
            padding: 2px;
            text-decoration: none;
            display: block;
            text-align: center;
        }

        .dropdown-content a:hover {
            background-color: #9B6AD6;
        }

        .arrow-down {
            font-size: 30px;
            transition: transform 0.5s ease;
        }

        .show {
            display: block;
        }

        .rotate {
            transform: rotate(180deg);
        }
        
        .navbar{
            height: 60px;
        }

        .navbar-custom .navbar-brand,
        .navbar-custom .nav-link {
            color: white;
        }

        .navbar-custom {
            background-color: violet;
            color: white;
        }

        /* Custom style for dropdown caret */
        #navbarDropdown::after {
            font-size: 25px;
            /* Increase the caret size */
            vertical-align: middle;
            /* Adjusts the caret position */
        }

        .navbar-custom .navbar-toggler-icon {
            filter: invert(1);
        }

        .sidebar {
            background-color: #6420AA;
            color: white;
            height: 100vh;
            padding: 20px;
            position: fixed;
            top: 0;
            left: 0;
            width: 220px;
            margin-top: 30px;
        }

        .sidebar img {
            width: 100%;

        }

        .sidebar a, .sidebar .dropbtn {
            color: white;
            font-size: 18px;
            margin-bottom: 2px;
            display: block;
            font-family: "Open Sans", sans-serif;
            padding: 5px 3px 5px 6px;
        }

        .sidebar a.active {
            background-color: #824ac2;
            border-radius: 5px;
        }

        .sidebar a:hover {
            background-color: #874CCC;
            text-decoration: none;
        }

        .main-content {
            width: 100%;
            margin: 80px 10px 20px 230px;
            transition-property: margin;
            transition-duration: 0.3s;
            transition-timing-function: ease;
        }

        .main-content.full{
            width: 100%;
            margin: 80px 10px 20px 10px; 
        }

        .content {
            margin-left: 270px;
            padding: 20px;
            padding-top: 80px;
        }

        .table-container {
            display: flex;
            justify-content: center;
            margin-bottom: 20px;
        }

        .table-responsive {
            max-width: 100%;
            display: block;
            width: auto;
        }

        .form-inline {
            justify-content: center;
            width: 100%;
        }

        .btn-container {
            display: flex;
            justify-content: flex-end;
            width: 100%;
            margin-bottom: 1rem;
        }

        .content-row {
            display: flex;
            flex-wrap: wrap;
            margin-right: -15px;
            margin-left: -15px;
        }

        .content-column {
            flex: 0 0 50%;
            max-width: 50%;
            padding-right: 15px;
            padding-left: 15px;
        }

        .sort-by-btn:hover {
            border-radius: 5px;
            filter: brightness(.85);
            font-weight: black;
            background: 	#F5F5F5;
        }


        @media (max-width: 768px) {
            .content-column {
                flex: 0 0 100%;
                max-width: 100%;
            }
        }

        .bg-light-approved {
            background-color: #d4edda !important; /* Light green */
            color: #155724 !important;
        }

        .bg-light-rejected {
            background-color: #f8d7da !important; /* Light red */
            color: #721c24 !important;
        }

    </style>
</head>

<body>
    <nav class="navbar navbar-expand-md navbar-custom fixed-top shadow-sm" style="background-color: #6420AA;">
        <a class="navbar-brand" href="{{ url('/') }}">WAHIS</a>
        <button class="navbar-toggler" type="button" data-toggle="collapse" data-target="#navbarSupportedContent" aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="{{ __('Toggle navigation') }}">
            <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse" id="navbarSupportedContent">
            <ul class="navbar-nav ml-auto">
                <li class="nav-item dropdown">
                    <a id="navbarDropdown" class="nav-link dropdown-toggle" href="#" role="button" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false" v-pre>
                        {{ Auth::user()->email }}
                    </a>

                    <div class="dropdown-menu dropdown-menu-right" aria-labelledby="navbarDropdown">
                        <a class="dropdown-item" href="{{ route('logout') }}"
                           onclick="event.preventDefault();
                                         document.getElementById('logout-form').submit();">
                            {{ __('Logout') }}
                        </a>

                        <form id="logout-form" action="{{ route('logout') }}" method="POST" class="d-none">
                            @csrf
                        </form>
                    </div>
                </li>
            </ul>
        </div>
    </nav>
    <x-app-layout>
        <div class="container-fluid">
            <div class="row">
                <div class="main-content">
                    <div class="card">
                        <div class="card-header mt-2">
                            <h3 class="text-center">Item Requests</h3>
                        </div>
                        <div class="card-body">   
                            @error('quantity')
                                <div class="alert alert-danger">{{ $message }}</div>
                            @enderror                       

                            @if(session('success'))
                                <div class="alert alert-success">{{ session('success') }}</div>
                            @endif

                            @if(session('notification'))
                                <div class="alert alert-{{ session('notification_type', 'info') }}">
                                    {{ session('notification') }}
                                </div>
                            @endif

                            @if(auth()->user()->is_approved != 2 && auth()->user()->is_approved != 3 && $requests->count() > 0)
                                <div class="alert alert-info small mb-3" role="alert">
                                    <strong>Note:</strong> Cancelled requests will appear as <em>rejected</em> in the status list.
                                </div>
                            @endif

                            <table class="table table-bordered full-width-table mb-20" style="max-width:100%;">
                                <thead class="thead-light full-width-section">
                                    <tr>
                                        @if(auth()->user()->is_approved == 2 || auth()->user()->is_approved == 3)
                                        <th class="text-truncate">User</th>
                                        @endif
                                        <th class="text-truncate">Item</th>
                                        <th class="text-truncate">Current Qty</th>
                                        <th class="text-truncate">Requested Qty</th>
                                        <th class="text-truncate">Reason</th>
                                        @php
                                            $sortOrder = request('sort') === 'asc' ? 'desc' : 'asc';
                                            $orderByDate = 'created_at';
                                        @endphp
                                        <th class="text-truncate">
                                            Date <x-sort-button routeName="requests.index" :sortOrder="$sortOrder" :orderBy="$orderByDate" />
                                        </th>
                                        @php
                                            $sortOrder2 = request('sort') === 'asc' ? 'desc' : 'asc';
                                            $orderByStatus = 'status';
                                        @endphp
                                        <th class="text-truncate text-center" colspan="2">
                                            @if(auth()->user()->is_approved == 2 || auth()->user()->is_approved == 3)
                                                Actions
                                            @else
                                                Status
                                            @endif
                                            <x-sort-button routeName="requests.index" :sortOrder="$sortOrder2" :orderBy="$orderByStatus" />
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    @forelse ($requests as $request)
                                        @php
                                            $isAdminOrSuperAdmin = auth()->user()->is_approved == 2 || auth()->user()->is_approved == 3;
                                        @endphp
                                        @if($isAdminOrSuperAdmin || $request->user_id === auth()->id())
                                        <tr>
                                            @if($isAdminOrSuperAdmin)
                                            <td>{{ $request->user->fname }}</td>
                                            @endif
                                            <td>{{ $request->item->name }}</td>
                                            <td>{{ $request->item->quantity }}</td>
                                            <td>{{ $request->quantity }}</td>
                                            <td>{{ $request->reason }}</td>
                                            <td class="text-truncate">
                                                <span >{{ $request->created_at->format('F d, Y ') }}</span>
                                                <span class="font-italic text-muted">
                                                    ({{ $request->created_at->format('h:i A') }})
                                                </span>
                                            </td>
                                            @if($isAdminOrSuperAdmin)
                                                @if($request->status === 'pending')
                                                <td class="text-center align-middle" style="width: 150px;">
                                                    <form action="{{ route('items.request.update', [$request->id, 'approved']) }}" method="POST" class="d-inline">
                                                        @csrf
                                                        @method('PUT')
                                                        <button type="submit" class="btn btn-success">
                                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-check2" viewBox="0 0 16 16">
                                                                <path d="M13.854 3.646a.5.5 0 0 1 0 .708l-7 7a.5.5 0 0 1-.708 0l-3.5-3.5a.5.5 0 1 1 .708-.708L6.5 10.293l6.646-6.647a.5.5 0 0 1 .708 0"/>
                                                            </svg>
                                                            Approve
                                                        </button>
                                                    </form>
                                                </td>
                                                <td class="text-center align-middle" style="width: 130px;">
                                                    <form action="{{ route('items.request.update', [$request->id, 'rejected']) }}" method="POST" class="d-inline">
                                                        @csrf
                                                        @method('PUT')
                                                        <button type="submit" class="btn btn-danger">
                                                            <svg style="margin-right: 2px;" style="margin-right: 2 px;" xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" class="bi bi-x-lg" viewBox="0 0 16 16">
                                                                <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z"/>
                                                            </svg>
                                                            Reject
                                                        </button>
                                                    </form>
                                                </td>
                                                @else
                                                <td class="text-center align-middle {{ $request->status === 'approved' ? 'bg-light-approved' : 'bg-light-rejected' }}" colspan="2">
                                                    {{ ucfirst($request->status) }}
                                                </td>
                                                @endif
                                            @else
                                                @if($request->status === 'pending')
                                                    <td class="text-center align-middle" style="width: 245px;">
                                                        <div class="alert alert-danger small" style="margin-bottom: 0;">
                                                            <span>{{ ucfirst($request->status) }}</span>
                                                        <form action="{{ route('items.request.update', [$request->id, 'rejected']) }}" method="POST" class="d-inline">
                                                            @csrf
                                                            @method('PUT')
                                                            <button type="submit" class="btn btn-danger mt-2 d-inline-flex align-items-center text-nowrap">
                                                                <svg class="mr-2" xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" class="bi bi-x-lg" viewBox="0 0 16 16">
                                                                    <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z"/>
                                                                </svg>
                                                                Cancel Request
                                                            </button>
                                                        </form>
                                                        </div>
                                                    </td>
                                                @else
                                                    <td class="text-center align-middle {{ $request->status === 'approved' ? 'bg-light-approved' : 'bg-light-rejected' }}" colspan="2">
                                                        <div>{{ ucfirst($request->status) }}</div>
                                                    </td>
                                                @endif
                                            @endif
                                        </tr>
                                        @endif
                                    @empty
                                        <tr>
                                            <td colspan="{{ auth()->user()->position === 'admin' ? '10' : '9' }}" class="text-center">No requests found.</td>
                                        </tr>
                                    @endforelse
                                </tbody>
                            </table>
                            {{ $requests instanceof \Illuminate\Pagination\LengthAwarePaginator ? $requests->links('pagination::bootstrap-4') : '' }}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </x-app-layout>
    <script src="https://code.jquery.com/jquery-3.5.1.slim.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/popper.js@1.16.1/dist/umd/popper.min.js"></script>
    <script src="https://stackpath.bootstrapcdn.com/bootstrap/4.5.2/js/bootstrap.min.js"></script>

    <script>
        document.addEventListener('DOMContentLoaded', function() {
            var sidebarDropdowns = document.querySelectorAll(".sidebar .dropdown");

            sidebarDropdowns.forEach(function(dropdown) {
                var btn = dropdown.querySelector('.dropbtn');
                if (!btn) return;

                btn.addEventListener('click', function(event) {
                    event.stopPropagation();
                    var content = dropdown.querySelector('.dropdown-content');
                    var arrow = dropdown.querySelector('.arrow-right');
                    var wasOpen = content.classList.contains('show');

                    // Close all dropdowns
                    document.querySelectorAll(".sidebar .dropdown .dropdown-content").forEach(function(c) {
                        c.classList.remove('show');
                        var a = c.parentElement.querySelector('.arrow-right');
                        if (a) a.classList.remove('rotate');
                    });

                    // If it wasn't open before, open it now
                    if (!wasOpen && content) {
                        content.classList.add('show');
                        if (arrow) arrow.classList.add('rotate');
                    }
                });
            });

            // Close all when clicking outside
            window.addEventListener('click', function(e) {
                if (!e.target.closest('.sidebar .dropdown')) {
                    document.querySelectorAll(".sidebar .dropdown .dropdown-content").forEach(function(c) {
                        c.classList.remove('show');
                        var a = c.parentElement.querySelector('.arrow-right');
                        if (a) {
                            a.classList.remove('rotate');
                        }
                    }
                }
            });
        });
    </script>
    @include('components.admin-setup-modal')
</body>

</html>
