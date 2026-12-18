<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>WAHIS - User Dashboard</title>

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
            left: 120px;
            top: 20%;
            padding: 5px 0;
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
        }

        .sidebar a.active {
            background-color: #c3afda;
            border-radius: 5px;
        }

        .sidebar a:hover {
            background-color: #874CCC;
            text-decoration: none;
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

        .card-header h3 {
            text-align: center;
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

        @media (max-width: 768px) {
            .content-column {
                flex: 0 0 100%;
                max-width: 100%;
            }
        }

        .request-history {
            margin-bottom: 30px;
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
                <!-- Sidebar -->
                <div class="col-md-3 sidebar">
                    <img src="logo.png" alt="Logo">
                    <a href="{{ route('user.dashboard') }}" class="{{ request()->routeIs('user.dashboard') ? 'active' : '' }}">
                        Dashboard
                    </a>
                    <div class="dropdown-divider"></div>
                    <div class="dropdown">
                        <button class="dropbtn">Categories <span class="arrow-right">&#9656;</span></button>
                        <div class="dropdown-content">
                            <a href="{{ route('user.dashboard', ['category' => 'Cleaning Items']) }}">Cleaning Items</a>
                            <a href="{{ route('user.dashboard', ['category' => 'Kitchen Items']) }}">Kitchen Items</a>
                            <a href="{{ route('user.dashboard', ['category' => 'Office Supplies']) }}">Office Supplies</a>
                            <a href="{{ route('user.dashboard', ['category' => 'Office Equipments']) }}">Office Equipment</a>
                        </div>
                    </div>
                    <div class="dropdown-divider"></div>
                    <a href="{{ route('user.dashboard', ['category' => 'Out of Stocks']) }}" class="{{ request('category') == 'Out of Stocks' ? 'active' : '' }}">
                        Out of Stocks
                    </a>
                    <div class="dropdown-divider"></div>
                </div>
                <!-- Main Content -->
                <div class="col-md-9 content">
                    <!-- Request History Table -->
                    <div class="table-container request-history">
                        <div class="card mb-4">
                            <div class="card-header">
                                <h3>Request History</h3>
                            </div>
                            <div class="card-body">
                                <div class="table-responsive">
                                    <table class="table table-bordered table-hover">
                                        <thead class="thead-light">
                                            <tr>
                                                <th>Item Name</th>
                                                <th>Brand</th>
                                                <th>Category</th>
                                                <th>Quantity</th>
                                                <th>Reason</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <!-- Add logic to display request history here -->
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Items Table -->
                    <div class="table-container">
                        <div class="card mb-4">
                            <div class="card-header">
                                <h3>{{ request('category') ? request('category') . ' Items' : 'All Items' }}</h3>
                            </div>
                            <div class="card-body">
                                <form action="{{ route('user.dashboard') }}" method="GET" class="form-inline mb-4">
                                    <div class="input-group">
                                        <input type="text" name="search" class="form-control" placeholder="Search..." value="{{ request('search') }}">
                                        <div class="input-group-append">
                                            <button type="submit" class="btn btn-outline-secondary">Search</button>
                                        </div>
                                    </div>
                                </form>

                                @if(session('success'))
                                <div class="alert alert-success">
                                    {{ session('success') }}
                                </div>
                                @endif

                                <div class="table-responsive">
                                    <table class="table table-bordered table-hover">
                                        <thead class="thead-light">
                                            <tr>
                                                <th>Item Code</th>
                                                <th>Item Name</th>
                                                <th>Brand</th>
                                                <th>Description</th>
                                                <th>Category</th>
                                                <th>Qty On Hand</th>
                                                <th>UOM</th>
                                                <th>Status</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            @forelse ($items as $item)
                                            <tr>
                                                <td>{{ $item->item_code }}</td>
                                                <td>{{ ucfirst($item->name) }}</td>
                                                <td>{{ $item->brand }}</td>
                                                <td>{{ $item->description }}</td>
                                                <td>{{ $item->category }}</td>
                                                <td>{{ $item->quantity }}</td>
                                                <td>{{ $item->unit }}</td>
                                                <td>
                                                    <span class="badge {{ $item->quantity > 0 ? 'badge-success' : 'badge-danger' }}">
                                                        {{ $item->quantity > 0 ? 'In Stock' : 'Out of Stock' }}
                                                    </span>
                                                </td>
                                                <td>
                                                    <button type="button" class="btn btn-primary btn-sm" data-toggle="modal" data-target="#requestModal{{ $item->id }}">
                                                        Request
                                                    </button>
                                                </td>
                                            </tr>
                                            <!-- Request Modal -->
                                            <div class="modal fade" id="requestModal{{ $item->id }}" tabindex="-1" role="dialog" aria-labelledby="requestModalLabel{{ $item->id }}" aria-hidden="true">
                                                <div class="modal-dialog" role="document">
                                                    <div class="modal-content">
                                                        <div class="modal-header">
                                                            <h5 class="modal-title" id="requestModalLabel{{ $item->id }}">Request Item: {{ $item->name }}</h5>
                                                            <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                                                                <span aria-hidden="true">&times;</span>
                                                            </button>
                                                        </div>
                                                        <form action="{{ route('user.request.item', $item->id) }}" method="POST">
                                                            @csrf
                                                            <div class="modal-body">
                                                                <div class="form-group">
                                                                    <label for="quantity">Quantity:</label>
                                                                    <input type="number" class="form-control" id="quantity" name="quantity" min="1" max="{{ $item->quantity }}" required>
                                                                </div>
                                                                <div class="form-group">
                                                                    <label for="reason">Reason:</label>
                                                                    <textarea class="form-control" id="reason" name="reason" rows="3" required></textarea>
                                                                </div>
                                                            </div>
                                                            <div class="modal-footer">
                                                                <button type="button" class="btn btn-secondary" data-dismiss="modal">Close</button>
                                                                <button type="submit" class="btn btn-primary">Submit Request</button>
                                                            </div>
                                                        </form>
                                                    </div>
                                                </div>
                                            </div>
                                            @empty
                                            <tr>
                                                <td colspan="9" class="text-center">No items found.</td>
                                            </tr>
                                            @endforelse
                                        </tbody>
                                    </table>
                                    {{ $items instanceof \Illuminate\Pagination\LengthAwarePaginator ? $items->links('pagination::bootstrap-4') : '' }}
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Out of Stock Items Table -->
                    <div class="table-container">
                        <div class="card mb-4">
                            <div class="card-header p-3">
                                <h3>Out of Stock Items</h3>
                            </div>
                            <div class="card-body">
                                <div class="table-responsive">
                                    <table class="table table-bordered table-hover">
                                        <thead class="thead-light">
                                            <tr>
                                                <th>Item Code</th>
                                                <th>Item Name</th>
                                                <th>Category</th>
                                                <th>Qty On Hand</th>
                                                <th>UOM</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            @php
                                            $outOfStockItems = $items->filter(function($item) {
                                            return $item->quantity == 0;
                                            });
                                            @endphp
                                            @forelse ($outOfStockItems as $item)
                                            <tr>
                                                <td>{{ $item->item_code }}</td>
                                                <td>{{ ucfirst($item->name) }}</td>
                                                <td>{{ $item->category }}</td>
                                                <td>{{ $item->quantity }}</td>
                                                <td>{{ $item->unit }}</td>
                                                <td>
                                                    <span class="badge badge-danger">Out of Stock</span>
                                                </td>
                                            </tr>
                                            @empty
                                            <tr>
                                                <td colspan="6" class="text-center">No out of stock items found.</td>
                                            </tr>
                                            @endforelse
                                        </tbody>
                                    </table>
                                </div>
                            </div>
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
</body>

</html>