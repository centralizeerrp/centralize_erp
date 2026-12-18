<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Items | WAHIS</title>
    <link rel="icon" href="{{ asset('TAAS.png') }}" type="image/x-icon">
    <link href="https://maxcdn.bootstrapcdn.com/bootstrap/4.5.2/css/bootstrap.min.css" rel="stylesheet">
    <style>
        .sidebar {
            background-color: #6420AA;
            color: white;
            height: calc(100vh - 60px);
            padding: 20px;
            position: fixed;
            top: 60px;
            left: 0;
            width: 220px;
            margin-top: 30px;
        }

        .navbar {
            height: 60px;
        }

        .main-content {
            width: 100%;
            margin: 80px 10px 20px 230px;
            transition-property: margin;
            transition-duration: 0.3s;
            transition-timing-function: ease;
        }

        .navbar-custom {
            background-color: #6420AA;
            color: white;
        }

        .navbar-custom .navbar-brand,
        .navbar-custom .nav-link {
            color: white;
        }

        .navbar-custom .navbar-toggler-icon {
            filter: invert(1);
        }

        .scrollable-wrapper {
            max-height: 270px;
            overflow-y: auto;
        }
    </style>
</head>

<body>
    <x-app-layout>
        @include('components.sidebar')
        <div class="container-fluid">
            <div class="row">
                <div class="main-content">
                    {{-- Assigned Items Table --}}
                    <div class="card">
                        <div class="card-header mt-2">
                            <h3 class="text-center">Assigned Items</h3>
                        </div>
                        <div class="card-body">
                            <div class="table-responsive">
                              @if(count($assignedList) > 5)
                                <table class="table table-bordered table-hover mb-0" style="max-width:100%;">
                                    <thead class="thead-light">
                                        <tr>
                                            <th>Item ID</th>
                                            <th>Item Name</th>
                                            <th>Brand</th>
                                            <th>Description</th>
                                            <th>Quantity</th>
                                            <th>Date Assigned</th>
                                        </tr>
                                    </thead>
                                </table>
                                <div class="scrollable-wrapper">
                                <table class="table table-bordered table-hover mb-0" style="max-width:100%;">
                                    <tbody>
                                        @foreach ($assignedList as $item)
                                            <tr>
                                                <td>{{ $item['item_code'] }}</td>
                                                <td>{{ $item['item_name'] }}</td>
                                                <td>{{ $item['brand'] ?? '-' }}</td>
                                                <td>{{ $item['description'] ?? '-' }}</td>
                                                <td>{{ $item['quantity'] }}</td>
                                                <td>
                                                    @if ($item['date'])
                                                        {{ $item['date']->format('Y-m-d') }}
                                                    @else
                                                        N/A
                                                    @endif
                                                </td>
                                            </tr>
                                        @endforeach
                                    </tbody>
                                </table>
                                </div>
                              @else
                                <table class="table table-bordered table-hover full-width-table mb-20" style="max-width:100%;">
                                    <thead class="thead-light">
                                        <tr>
                                            <th>Item ID</th>
                                            <th>Item Name</th>
                                            <th>Brand</th>
                                            <th>Description</th>
                                            <th>Quantity</th>
                                            <th>Date Assigned</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        @forelse ($assignedList as $item)
                                            <tr>
                                                <td>{{ $item['item_code'] }}</td>
                                                <td>{{ $item['item_name'] }}</td>
                                                <td>{{ $item['brand'] ?? '-' }}</td>
                                                <td>{{ $item['description'] ?? '-' }}</td>
                                                <td>{{ $item['quantity'] }}</td>
                                                <td>
                                                    @if ($item['date'])
                                                        {{ $item['date']->format('Y-m-d') }}
                                                    @else
                                                        N/A
                                                    @endif
                                                </td>
                                            </tr>
                                        @empty
                                            <tr>
                                                <td colspan="6" class="text-center">No assigned items.</td>
                                            </tr>
                                        @endforelse
                                    </tbody>
                                </table>
                              @endif
                            </div>
                        </div>
                    </div>

                    {{-- Borrowed Items Table --}}
                    <div class="card mt-4">
                        <div class="card-header mt-2">
                            <h3 class="text-center">Borrowed Items</h3>
                        </div>
                        <div class="card-body">
                            <div class="table-responsive">
                              @if(count($borrowedList) > 5)
                                <table class="table table-bordered table-hover mb-0" style="max-width:100%;">
                                    <thead class="thead-light">
                                        <tr>
                                            <th>Item ID</th>
                                            <th>Item Name</th>
                                            <th>Brand</th>
                                            <th>Description</th>
                                            <th>Quantity</th>
                                            <th>Date Borrowed</th>
                                        </tr>
                                    </thead>
                                </table>
                                <div class="scrollable-wrapper">
                                <table class="table table-bordered table-hover mb-0" style="max-width:100%;">
                                    <tbody>
                                        @foreach ($borrowedList as $item)
                                            <tr>
                                                <td>
                                                    @foreach ($item['item_codes'] as $code)
                                                        <div>{{ $code }}</div>
                                                    @endforeach
                                                </td>
                                                <td>{{ $item['item_name'] }}</td>
                                                <td>{{ $item['brand'] ?? '-' }}</td>
                                                <td>{{ $item['description'] ?? '-' }}</td>
                                                <td>{{ $item['total_quantity'] }}</td>
                                                <td>
                                                    @if ($item['date'])
                                                        {{ $item['date']->format('Y-m-d') }}
                                                    @else
                                                        N/A
                                                    @endif
                                                </td>
                                            </tr>
                                        @endforeach
                                    </tbody>
                                </table>
                                </div>
                              @else
                                <table class="table table-bordered table-hover full-width-table mb-20" style="max-width:100%;">
                                    <thead class="thead-light">
                                        <tr>
                                            <th>Item ID</th>
                                            <th>Item Name</th>
                                            <th>Brand</th>
                                            <th>Description</th>
                                            <th>Quantity</th>
                                            <th>Date Borrowed</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        @forelse ($borrowedList as $item)
                                            <tr>
                                                <td>
                                                    @foreach ($item['item_codes'] as $code)
                                                        <div>{{ $code }}</div>
                                                    @endforeach
                                                </td>
                                                <td>{{ $item['item_name'] }}</td>
                                                <td>{{ $item['brand'] ?? '-' }}</td>
                                                <td>{{ $item['description'] ?? '-' }}</td>
                                                <td>{{ $item['total_quantity'] }}</td>
                                                <td>
                                                    @if ($item['date'])
                                                        {{ $item['date']->format('Y-m-d') }}
                                                    @else
                                                        N/A
                                                    @endif
                                                </td>
                                            </tr>
                                        @empty
                                            <tr>
                                                <td colspan="6" class="text-center">No borrowed items.</td>
                                            </tr>
                                        @endforelse
                                    </tbody>
                                </table>
                              @endif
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
</body>

</html>