<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ request('category') ? (is_array(request('category')) ? implode(', ', request('category')) : request('category')) : 'Dashboard' }} | WAHIS</title>

    <link rel="icon" href="{{ asset('TAAS.png') }}" type="image/x-icon">
    <link href="https://maxcdn.bootstrapcdn.com/bootstrap/4.5.2/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/select2@4.1.0-rc.0/dist/css/select2.min.css" rel="stylesheet" />
    <style>
        .dropdown {
            position: relative;
            display: inline-block;
        }

        .dropdown-menu{
            position: absolute;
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
            left: 0;
            top: 100%;
            margin-top: 5px;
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
            /* z-index: 9999999; */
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
            /* background-color: violet; */
            color: white;
        }

        /* Custom style for dropdown caret */
        #navbarDropdown::after {
            font-size: 25px; /* Increase the caret size */
            vertical-align: middle; /* Adjusts the caret position */
        }

        .navbar-custom .navbar-toggler-icon {
            filter: invert(1);
        }

        .sidebar {
            position: fixed;
            top: 60px;
            left: 0;
            width: 220px;
            height: calc(100vh - 60px); /* Full height minus navbar */
            background-color: #6420AA;
            padding: 20px 8px 20px 20px;
            overflow-y: auto;
            z-index: 1000;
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

        .content {
            /* margin-left: 270px;
            padding: 20px; */
            margin-top: 80px;
        }

        .table-container {
            margin-bottom: 20px;
            width: 100%;
            overflow-y: scroll;
        }

        td, th {
            padding: 10px 12px !important;
        }

        .card-responsive {
            max-width: 100%;
            display: block;
            width: auto;
        }

        .card{
            width: 100%;
        }

        .card-header h3 {
            text-align: center;
        }

        .form-inline {
            justify-content: end;
            width: 100%;
        }

        .btn-container {
            display: flex;
            justify-content: flex-start;
            width: 100%;
            margin-bottom: 1rem;
        }

        .content-row {
            display: flex;
            flex-wrap: wrap;
            /* margin-right: -15px;
            margin-left: -15px; */
        }

        .content-column {
            flex: 0 0 50%;
            max-width: 50%;
            padding-right: 15px;
            padding-left: 15px;
        }

        .blue-1 {
            background: oklch(0.8376 0.0861 254.128) !important;
        }

        .red-2 {
            background:oklch(0.8553 0.0886 18.334) !important;
        }

        .bluetolight:hover {
            background: oklch(0.8759 0.0466 254.128) !important;
        }

        .redtolight:hover {
            background: oklch(88.5% 0.062 18.334) !important;
        }
        
        .main-content {
            width: 100%;
            margin: 65px 10px 0px 230px;
            transition-property: margin;
            transition-duration: 0.3s;
            transition-timing-function: ease;
        }

        .main-content.full{
            width: 100%;
            margin: 80px 0px 20px 0px; 
        }

        .full-width-table {
            width: 100%;
            border-collapse: collapse;
            table-layout: auto;
            
        }

        /* .main-content .full-width-table {
            max-width: calc(100vw - 290px);
            padding: 0;
        }

        .main-content.full .full-width-table {
            max-width: 100% !important;
            table-layout: auto;
            padding: 0;
        } */

        .full-width-section th,
        .full-width-section td {
            width: auto;
            padding: 8px;
            border: 1px solid #ccc;
            text-align: left;
        }

        .center {
            display: flex;
            justify-content: center;
        }

        .sort-by-btn:hover {
            border-radius: 5px;
            filter: brightness(.85);
            font-weight: black;
            background: 	#F5F5F5;
        }

        .btn-outline-indigo {
            border-color: indigo;
            color: indigo;
        }

        .btn-outline-indigo:hover {
            background-color: indigo;
            border-color: indigo;
            color: white;
        }

        small {
            font-size: 10px;
            line-height: 1;
        }

        .bg-light-approved {
            background-color: #d4edda; /* Light green */
            color: #155724 !important;
        }

        .bg-light-rejected {
            background-color: #f8d7da; /* Light red */
            color: #721c24 !important;
        }

        .bg-light-approved, .bg-light-rejected {
            background-color: #714bef51;
        }

        /* Dashboard Summary Cards */
        .summary-widget {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
            gap: 15px;
            margin-bottom: 25px;
        }

        .summary-card {
            background: white;
            border-radius: 8px;
            padding: 20px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
            border-left: 4px solid;
            transition: transform 0.2s, box-shadow 0.2s;
            cursor: pointer;
        }

        .summary-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .summary-card.total {
            border-left-color: #6420AA;
        }

        .summary-card.quantity {
            border-left-color: #00a8e8;
        }

        .summary-card.low-stock {
            border-left-color: #ffb703;
        }

        .summary-card.out-of-stock {
            border-left-color: #e63946;
        }

        .summary-card.pending {
            border-left-color: #8338ec;
        }

        /* Make pending account modal body scrollable without scrolling the entire page */
        #pendingAccountModal .modal-body {
            max-height: 60vh;
            overflow-y: auto;
        }

        /* Notification container on the right side */
        .notification-container {
            position: fixed;
            top: 80px;
            right: 20px;
            z-index: 9999;
            max-width: 400px;
        }

        .notification {
            background: white;
            border-left: 4px solid #28a745;
            border-radius: 4px;
            padding: 16px;
            margin-bottom: 10px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
            animation: slideIn 0.3s ease;
        }

        .notification.success {
            border-left-color: #28a745;
        }

        .notification.error {
            border-left-color: #dc3545;
        }

        .notification-title {
            font-weight: 600;
            margin-bottom: 4px;
            color: #333;
        }

        .notification-text {
            font-size: 14px;
            color: #666;
        }

        @keyframes slideIn {
            from {
                transform: translateX(450px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }

        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(450px);
                opacity: 0;
            }
        }

        .notification.removing {
            animation: slideOut 0.3s ease;
        }

        .summary-card-value {
            font-size: 32px;
            font-weight: bold;
            color: #333;
            margin: 10px 0;
        }

        .summary-card-label {
            font-size: 14px;
            color: #666;
            font-weight: 500;
        }

        .summary-card-icon {
            font-size: 28px;
            margin-bottom: 10px;
        }

        /* Advanced Filter Section */
        .filter-section {
            background: white;
            border-radius: 8px;
            padding: 20px;
            margin-bottom: 20px;
            margin-top: -20px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .filter-section h5 {
            color: #6420AA;
            margin-bottom: 15px;
            font-weight: 600;
        }

        .filter-row {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin-bottom: 15px;
        }

        .filter-group {
            display: flex;
            flex-direction: column;
        }

        .filter-group label {
            font-size: 12px;
            color: #666;
            font-weight: 600;
            margin-bottom: 5px;
            text-transform: uppercase;
        }

        .filter-group select {
            padding: 8px 12px;
            border: 1px solid #ddd;
            border-radius: 4px;
            font-size: 14px;
            background-color: white;
        }

        .filter-group select:focus {
            outline: none;
            border-color: #6420AA;
            box-shadow: 0 0 0 2px rgba(100, 32, 170, 0.1);
        }

        .filter-actions {
            display: flex;
            gap: 10px;
            align-items: flex-end;
        }

        .filter-actions .btn {
            padding: 8px 16px;
            font-size: 14px;
        }

        .btn-filter {
            background-color: #6420AA;
            color: white;
            border: none;
        }

        .btn-filter:hover {
            background-color: #5019a0;
            color: white;
        }

        .btn-reset {
            background-color: #e0e0e0;
            color: #333;
            border: none;
        }

        .btn-reset:hover {
            background-color: #d0d0d0;
        }

        /* Modal for pending requests */
        .modal-header {
            background-color: #6420AA;
            color: white;
            border: none;
        }

        .modal-body {
            padding: 20px;
        }

        .pending-request-item {
            padding: 12px;
            border-bottom: 1px solid #eee;
            display: flex;
            justify-content: space-between;
            align-items: center;
            transition: opacity 0.3s ease;
        }

        .pending-request-item:last-child {
            border-bottom: none;
        }

        .request-badge {
            background-color: #ffb703;
            color: white;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 12px;
        }
        
        /* Responsive adjustments: make filters and tables adapt when sidebar is hidden 
        .responsive-table { overflow-x: auto; }
        */

        @media (max-width: 992px) {
            .main-content { margin: 80px 10px 20px 0 !important; }
            .summary-widget { grid-template-columns: repeat( auto-fit, minmax(160px, 1fr) ); }
            .filter-row { grid-template-columns: 1fr; }
            .filter-section { margin-top: 10px; }
            .summary-card { padding: 12px; }
        }
    </style>

        <script src="https://code.jquery.com/jquery-3.5.1.slim.min.js"></script>
        <script src="https://cdn.jsdelivr.net/npm/popper.js@1.16.0/dist/umd/popper.min.js"></script>
        <script src="https://maxcdn.bootstrapcdn.com/bootstrap/4.5.2/js/bootstrap.min.js"></script>
        <script>
            $(function () {
                $('[data-toggle="tooltip"]').tooltip();
            });
        </script>
</head>

<body>
    <x-app-layout>
        @include('components.sidebar')

        <div class="row">
            <!-- Summary Cards Widget -->
            <div class="main-content">
                <div class="summary-widget">
                    <!-- Pending Account Approval Card (Clickable) -->
                    <div class="summary-card pending" data-toggle="modal" data-target="#pendingAccountModal">
                        <div class="summary-card-icon"><svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" viewBox="0 0 16 16"><path d="M11 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0M8 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4m0 5.996V14H3s-1 0-1-1 1-4 6-4q.845 0 1.598.15A5.5 5.5 0 0 0 8 12.996M12.5 16a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7m.5-5v1.5a.5.5 0 0 1-.5.5H11a.5.5 0 0 1 0-1h1V11a.5.5 0 0 1 1 0"/></svg></div>
                        <div class="summary-card-value">{{ $pendingAccountApprovalCount ?? 0 }}</div>
                        <div class="summary-card-label">Pending Account Approval</div>
                    </div>

                    <!-- Pending Item Approval Card (Clickable) -->
                    <div class="summary-card pending" data-toggle="modal" data-target="#pendingRequestsModal">
                        <div class="summary-card-icon"><svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" viewBox="0 0 16 16"><path fill-rule="evenodd" d="M10.854 7.146a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L7.5 9.793l2.646-2.647a.5.5 0 0 1 .708 0"/><path d="M4 1.5H3a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2h-1v1h1a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1h1z"/><path d="M9.5 1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5zm-3-1A1.5 1.5 0 0 0 5 1.5v1A1.5 1.5 0 0 0 6.5 4h3A1.5 1.5 0 0 0 11 2.5v-1A1.5 1.5 0 0 0 9.5 0z"/></svg></div>
                        <div class="summary-card-value">{{ $pendingRequestsCount }}</div>
                        <div class="summary-card-label">Pending Item Approval</div>
                    </div>

                    <!-- Low on Stock Card -->
                    <div class="summary-card low-stock" data-toggle="modal" data-target="#lowStockModal">
                        <div class="summary-card-icon"><svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" viewBox="0 0 16 16"><path d="M7.938 2.016A.13.13 0 0 1 8.002 2a.13.13 0 0 1 .063.016.15.15 0 0 1 .054.057l6.857 11.667c.036.06.035.124.002.183a.2.2 0 0 1-.054.06.1.1 0 0 1-.066.017H1.146a.1.1 0 0 1-.066-.017.2.2 0 0 1-.054-.06.18.18 0 0 1 .002-.183L7.884 2.073a.15.15 0 0 1 .054-.057m1.044-.45a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767z"/><path d="M7.002 12a1 1 0 1 1 2 0 1 1 0 0 1-2 0M7.1 5.995a.905.905 0 1 1 1.8 0l-.35 3.507a.552.552 0 0 1-1.1 0z"/></svg></div>
                        <div class="summary-card-value">{{ $lowStockCount ?? 0 }}</div>
                        <div class="summary-card-label">Low on Stock</div>
                    </div> <!-- End of Low on Stock Card -->
                </div> <!-- End of Summary Widget -->
            </div> <!-- End of Main Content for Summary Cards -->

            @php
$pendingUsers = \App\Models\User::where('position', 'staff')
    ->where('is_approved', false)
    ->orderBy('created_at', 'desc')
    ->get();

// Positions pool sourced from roles table
$positions = \Spatie\Permission\Models\Role::pluck('name')->toArray();
if (empty($positions)) {
    $positions = ['admin'];
}
            @endphp

            <!-- Pending Account Approval Modal -->
            <div class="modal fade" id="pendingAccountModal" tabindex="-1" role="dialog" aria-labelledby="pendingAccountLabel" aria-hidden="true">
                <div class="modal-dialog modal-lg" role="document">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title" id="pendingAccountLabel">Pending Account Approvals</h5>
                            <button type="button" class="close" data-dismiss="modal" aria-label="Close" style="color: white;">
                                <span aria-hidden="true">&times;</span>
                            </button>
                        </div>
                        <div class="modal-body">
                            @forelse($pendingUsers as $user)
                                <div class="pending-request-item d-flex justify-content-between align-items-center mb-3" id="pending-user-{{ $user->id }}">
                                    <div>
                                        <strong>{{ $user->fname }} {{ $user->lname }}</strong><br>
                                        <small>{{ $user->email }}</small><br>
                                        <small style="color: #999;">Registered on {{ $user->created_at ? $user->created_at->format('F d, Y') : '' }}</small>
                                    </div>
                                    <div style="display:flex; gap:8px; align-items:center;">
                                        <button class="btn btn-success btn-approve-init" data-target="#approveModal-{{ $user->id }}">Approve</button>
                                        <form action="{{ route('employees.decline', $user->id) }}" method="POST" class="decline-form" data-user-id="{{ $user->id }}" data-user-name="{{ $user->fname }} {{ $user->lname }}" data-user-email="{{ $user->email }}" style="display:inline">
                                            @csrf
                                            <button type="button" class="btn btn-danger decline-btn">Decline</button>
                                        </form>
                                    </div>
                                </div>
                            @empty
                                <div class="text-center">No pending accounts.</div>
                            @endforelse
                        </div> <!-- End of Modal Body -->
                    </div> <!-- End of Modal Content -->
                </div> <!-- End of Modal Dialog -->
            </div> <!-- End of Pending Account Approval Modal -->

            <!-- Approve Modals (Moved outside) -->
            @foreach($pendingUsers as $user)
                <div class="modal fade" id="approveModal-{{ $user->id }}" tabindex="-1" role="dialog" aria-labelledby="approveLabel-{{ $user->id }}" aria-hidden="true">
                    <div class="modal-dialog" role="document">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h5 class="modal-title" id="approveLabel-{{ $user->id }}">Approve {{ $user->fname }} {{ $user->lname }}</h5>
                                <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                                    <span aria-hidden="true">&times;</span>
                                </button>
                            </div>
                            <div class="modal-body">
                                <form class="approve-form" data-user-id="{{ $user->id }}" data-user-name="{{ $user->fname }} {{ $user->lname }}">
                                    @csrf
                                    <div class="form-group">
                                        <label for="position-{{ $user->id }}">Assign Position</label>
                                        <select name="position" id="position-{{ $user->id }}" class="form-control">
                                            @foreach($positions as $pos)
                                                @if($pos !== 'staff' && $pos !== 'admin')
                                                    <option value="{{ $pos }}">{{ ucfirst($pos) }}</option>
                                                @endif
                                            @endforeach
                                        </select>
                                    </div>
                                    <div class="mt-3">
                                        <button type="submit" class="btn btn-primary">Approve</button>
                                        <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancel</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            @endforeach

            <!-- Pending Requests Modal -->
            <div class="modal fade" id="pendingRequestsModal" tabindex="-1" role="dialog" aria-labelledby="pendingRequestsLabel" aria-hidden="true">
                <div class="modal-dialog modal-lg" role="document">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title" id="pendingRequestsLabel">Pending Item Requests</h5>
                            <button type="button" class="close" data-dismiss="modal" aria-label="Close" style="color: white;">
                                <span aria-hidden="true">&times;</span>
                            </button>
                        </div>
                        <div class="modal-body" style="max-height: 600px; overflow-y: auto;">
                            @php
$pendingRequests = \App\Models\ItemRequest::where('status', 'pending')->with('user', 'item')->get();
                            @endphp
                            @forelse($pendingRequests as $request)
                                <div class="pending-request-item" id="request-item-{{ $request->id }}">
                                    <div>
                                        <strong>{{ $request->user->fname }} {{ $request->user->lname }}</strong><br>
                                        <small>{{ $request->item->name }} - Qty: {{ $request->quantity }}</small><br>
                                        <small style="color: #999;">{{ $request->reason }}</small><br>
                                        <small style="color: #666; font-weight: 500;">{{ $request->for_borrowing ? 'Borrowing' : 'Request' }}</small>
                                    </div>
                                    <div style="display:flex; gap:8px;">
                                        <form action="{{ route('items.request.update', [$request->id, 'approved']) }}" method="POST" class="pending-request-form">
                                            @csrf
                                            @method('PUT')
                                            <button type="submit" class="btn btn-success">Approve</button>
                                        </form>
                                        <form action="{{ route('items.request.update', [$request->id, 'rejected']) }}" method="POST" class="pending-request-form">
                                            @csrf
                                            @method('PUT')
                                            <button type="submit" class="btn btn-danger">Reject</button>
                                        </form>
                                    </div>
                                </div>
                            @empty
                                <div style="text-align: center; padding: 20px; color: #999;">
                                    <p>No pending requests</p>
                                </div>
                            @endforelse
                        </div> <!-- End of Modal Body -->
                    </div> <!-- End of Modal Content -->
                </div> <!-- End of Modal Dialog -->
            </div> <!-- End of Pending Requests Modal -->

            <!-- Low Stock Modal -->
            <div class="modal fade" id="lowStockModal" tabindex="-1" role="dialog" aria-labelledby="lowStockLabel" aria-hidden="true">
                <div class="modal-dialog modal-lg modal-dialog-scrollable" role="document">
                    <div class="modal-content">
                        <div class="modal-header d-flex align-items-center justify-content-between">
                            <h5 class="modal-title" id="lowStockLabel">Low on Stock Items</h5>
                            <div class="d-flex align-items-center">
                                <button type="button" class="btn btn-outline-secondary btn-sm mr-2" id="lowStockSelectAllBtn" title="Select all low stock items">
                                    Select All
                                </button>
                                <a href="{{ route('items.lowstock.export') }}" class="btn btn-success btn-sm mr-2" id="lowStockExportBtn" title="Export selected to Excel">
                                    <i class="fas fa-file-excel"></i> Export to Excel
                                </a>
                                <button type="button" class="close" data-dismiss="modal" aria-label="Close" style="color: white;">
                                    <span aria-hidden="true">&times;</span>
                                </button>
                            </div>
                        </div>
                        <div class="modal-body">
                            @forelse($lowStockItems ?? [] as $li)
                                <div class="pending-request-item">
                                    <div>
                                        <input type="checkbox" class="low-stock-export-checkbox mr-2" value="{{ $li->id }}" title="Select {{ $li->name }} for export">
                                        <strong>{{ $li->name }}</strong><br>
                                        <small>Category: {{ $li->category }} | Qty: {{ $li->quantity }}</small>
                                    </div>
                                    <div>
                                        <button type="button" class="btn btn-outline-primary" onclick="openRestockModal({{ $li->id }}, '{{ addslashes($li->name) }}', {{ $li->quantity }})">Restock</button>
                                    </div>
                                </div>
                            @empty
                                <div style="text-align: center; padding: 20px; color: #999;">
                                    <p>No low stock items</p>
                                </div>
                            @endforelse
                        </div> <!-- End of Modal Body -->
                    </div> <!-- End of Modal Content -->
                </div> <!-- End of Modal Dialog -->
            </div> <!-- End of Low Stock Modal -->

            <!-- Restock Item Modal -->
            <div class="modal fade" id="restockItemModal" tabindex="-1" role="dialog" aria-labelledby="restockItemLabel" aria-hidden="true">
                <div class="modal-dialog" role="document">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title" id="restockItemLabel">Restock Item</h5>
                            <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                                <span aria-hidden="true">&times;</span>
                            </button>
                        </div>
                        <form id="restockItemForm">
                            @csrf
                            <div class="modal-body">
                                <input type="hidden" id="restockItemId" name="item_id">
                                
                                <div class="form-group">
                                    <label for="restockItemName">Item Name</label>
                                    <input type="text" id="restockItemName" class="form-control" readonly>
                                </div>

                                <div class="form-group">
                                    <label for="restockItemCurrentQty">Current Quantity</label>
                                    <input type="number" id="restockItemCurrentQty" class="form-control" readonly>
                                </div>

                                <div class="form-group">
                                    <label for="restockQuantity">Quantity to Add</label>
                                    <input type="number" id="restockQuantity" name="quantity" class="form-control" placeholder="Enter quantity" min="1" required>
                                </div>
                            </div>

                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancel</button>
                                <button type="submit" class="btn btn-primary">Restock</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div> <!-- End of Restock Item Modal -->

            <!-- Main Items Table -->
            <div class="main-content">
                <div>
                    <!-- Advanced Filter Section -->
                    <div class="filter-section">
                        <h5>Advanced Filters</h5>
                        <form action="{{ route('items.index') }}" method="GET" id="filterForm">
                            <div class="filter-row">
                                <div class="filter-group">
                                    <label>Search</label>
                                    <input type="text" name="search" class="form-control" placeholder="Item code, ID, name, brand, category..." value="{{ request('search') }}">
                                </div> <!-- End of Filter Group -->

                                <div class="filter-group">
                                    <label>Category</label>
                                    <select name="category" class="form-control" id="categoryFilter">
                                        <option value="">All Categories</option>
                                        @php
$categories = \App\Models\Item::distinct()->pluck('category')->reject(function ($value) {
    return $value === 'Office Equipment';
});
                                        @endphp
                                        @foreach($categories as $cat)
                                            <option value="{{ $cat }}" {{ request('category') == $cat ? 'selected' : '' }}>{{ $cat }}</option>
                                        @endforeach
                                    </select>
                                </div> <!-- End of Filter Group -->

                                <div class="filter-group">
                                    <label>Stock Status</label>
                                    <select name="stock_status" class="form-control" id="stockStatusFilter">
                                        <option value="">All Items</option>
                                        <option value="in_stock" {{ request('stock_status') == 'in_stock' ? 'selected' : '' }}>In Stock</option>
                                        <option value="low_stock" {{ request('stock_status') == 'low_stock' ? 'selected' : '' }}>Low Stock (<= 5)</option>
                                        <option value="out_of_stock" {{ request('stock_status') == 'out_of_stock' ? 'selected' : '' }}>Out of Stock</option>
                                    </select>
                                </div> <!-- End of Filter Row -->

                                <div class="filter-group">
                                    <label>Item Type</label>
                                    <select name="consumable" class="form-control" id="consumableFilter">
                                        <option value="">All Items</option>
                                        <option value="0" {{ request('consumable') == '0' ? 'selected' : '' }}>Non-Consumable</option>
                                        <option value="1" {{ request('consumable') == '1' ? 'selected' : '' }}>Consumable</option>
                                        <option value="2" {{ request('consumable') == '2' ? 'selected' : '' }}>Non-Requestable</option>
                                    </select>
                                </div> <!-- End of Filter Row -->

                                <div class="filter-group">
                                    <label>Status</label>
                                    <select name="status" class="form-control" id="statusFilter">
                                        <option value="">All Status</option>
                                        <option value="Working" {{ request('status') == 'Working' ? 'selected' : '' }}>Working</option>
                                        <option value="Not Working" {{ request('status') == 'Not Working' ? 'selected' : '' }}>Not Working</option>
                                        <option value="For Return" {{ request('status') == 'For Return' ? 'selected' : '' }}>For Return</option>
                                        <option value="For Donation" {{ request('status') == 'For Donation' ? 'selected' : '' }}>For Donation</option>
                                        <option value="For Disposal" {{ request('status') == 'For Disposal' ? 'selected' : '' }}>For Disposal</option>
                                        <option value="In Stock" {{ request('status') == 'In Stock' ? 'selected' : '' }}>In Stock</option>
                                        <option value="Out of Stock" {{ request('status') == 'Out of Stock' ? 'selected' : '' }}>Out of Stock</option>
                                        <option value="Returned" {{ request('status') == 'Returned' ? 'selected' : '' }}>Returned</option>
                                        <option value="Donated" {{ request('status') == 'Donated' ? 'selected' : '' }}>Donated</option>
                                        <option value="Disposed" {{ request('status') == 'Disposed' ? 'selected' : '' }}>Disposed</option>
                                    </select>
                                </div> <!-- End of Filter Row -->
                            </div> <!-- End of Filter Row -->

                            <div class="filter-actions">
                                <button type="submit" class="btn btn-filter">
                                    <svg style="margin-bottom: 2px; margin-right: 5px;" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-funnel" viewBox="0 0 16 16">
                                        <path d="M1.5 1.5A.5.5 0 0 1 2 1h12a.5.5 0 0 1 0 1H2a.5.5 0 0 1-.5-.5zM2 6.5a.5.5 0 0 1 .5-.5h9a.5.5 0 0 1 0 1h-9a.5.5 0 0 1-.5-.5zm2 3a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5z"/>
                                    </svg>
                                    Apply Filters
                                </button>
                                <a href="{{ route('items.index') }}" class="btn btn-reset">
                                    <svg style="margin-bottom: 2px; margin-right: 5px;" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-arrow-clockwise" viewBox="0 0 16 16">
                                        <path fill-rule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z"/>
                                        <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466z"/>
                                    </svg>
                                    Reset
                                </a>
                            </div> <!-- End of Filter Actions -->
                        </form> <!-- End of Filter Form -->
                    </div> <!-- End of Filter Section -->

                    <div class="card-responsive card mb-4">
                        <div class="navbar navbar-light bg-light justify-content-between align-items-center" style="flex-wrap: nowrap; background-color: oklch(96.7% 0.003 264.542) !important;">
                            <h4 class="navbar-brand" style="padding-bottom: 0; margin: 0 20px 0 6px;">{{ request('category') ? (is_array(request('category')) ? implode(', ', request('category')) : request('category')) : 'All Items' }}</h4>
                            @if(auth()->user()->is_approved == 2 || auth()->user()->is_approved == 3)
                            <div class="navbar-brand">
                                <button type="button" class="btn btn-outline-secondary mr-2" id="selectAllBarcodesBtn">
                                    Select All
                                </button>
                                <button type="button" class="btn btn-outline-danger mr-2" id="resetBarcodeSelectionBtn">
                                    Reset Selection
                                </button>
                                <button type="button" class="btn btn-outline-primary mr-2" id="printSelectedBarcodesBtn">
                                    <svg style="margin-bottom: 2px; margin-right: 5px;" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-printer" viewBox="0 0 16 16">
                                        <path d="M2 7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3h-2v3H4v-3H2z"/>
                                        <path d="M4 1h8v4H4z"/>
                                        <path d="M5 9h6v5H5z"/>
                                    </svg>
                                    Print Selected <span id="selectedBarcodeCount" class="badge badge-light ml-1">0</span>
                                </button>
                                <button type="button" class="btn btn-outline-indigo" data-toggle="modal" data-target="#createItemModal">
                                    <svg style="margin-bottom: 2px; 0px; margin-right: 5px;" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-plus-lg" viewBox="0 0 16 16">
                                        <path fill-rule="evenodd" d="M8 2a.5.5 0 0 1 .5.5v5h5a.5.5 0 0 1 0 1h-5v5a.5.5 0 0 1-1 0v-5h-5a.5.5 0 0 1 0-1h5v-5A.5.5 0 0 1 8 2"/>
                                    </svg>
                                    Add Item
                                </button>
                            </div> <!-- End of Navbar Brand -->
                            @endif
                        </div> <!-- End of Card Header -->
                        <div class="card-body" style="width: 100%;">
                            <div>
                                <div class="responsive-table">
                                <table class="table table-bordered full-width-table" style="max-width: 100%;">
                                    <thead class="thead-light full-width-section">
                                        <tr>
                                            @php
$sortOrder = request('sort') === 'asc' ? 'desc' : 'asc';
$orderById = "id";
                                            @endphp

                                            @if(auth()->user()->is_approved == 2 || auth()->user()->is_approved == 3)
                                            <th class="text-center" scope="col" style="width: 42px;">
                                                <input type="checkbox" id="barcode-select-all" title="Select all items on this page">
                                            </th>
                                            @endif

                                            <th class="text-truncate" scope="col">
                                                <span>ID</span>
                                                <x-sort-button routeName="items.index"
                                                :sortOrder="$sortOrder" :orderBy="$orderById" />
                                            </th>
                                            <th class="text-truncate" scope="col">Item Name</th>
                                            <th class="text-truncate" scope="col">Brand</th>
                                            <th class="text-truncate" scope="col">Description</th>
                                            <th class="text-truncate" scope="col">Category</th>
                                            @php
$sortOrder2 = request('sort') === 'asc' ? 'desc' : 'asc';
$orderByQty = 'quantity';
                                            @endphp

                                            <th class="text-truncate" scope="col">
                                                <span>Qty</span>
                                                <x-sort-button routeName="items.index" :sortOrder="$sortOrder" :orderBy="$orderByQty" />
                                            </th>
                                            <th class="text-truncate" scope="col">Unit</th>
                                            <th class="text-truncate" scope="col">Stocks</th>
                                            <th class="align-middle" scope="col" style="font-size: 14px;">Item Type</th>
                                            <th class="text-truncate" scope="col">Status</th>
                                            @if(auth()->user()->is_approved == 2 || auth()->user()->is_approved == 3)
                                            <th class="text-truncate" scope="col" colspan="3" style="text-align: center;">Actions</th>
                                            @endif
                                        </tr>
                                    </thead>
                                    <tbody class="full-width-section">
                                        @forelse ($items as $item)
                                        <tr id="item-row-{{ $item->id }}" class="{{ $item->quantity <= 3 ? 'red-2 redtolight' : ($item->quantity <= 5 ? 'blue-1 bluetolight' : '') }}">
                                            @if(auth()->user()->is_approved == 2 || auth()->user()->is_approved == 3)
                                            <td class="align-middle text-center">
                                                @php
                                                    $hideCheckbox = in_array(strtolower($item->status), ['returned', 'disposed', 'donated']);
                                                @endphp
                                                @if($item->consumable != 1 && !$hideCheckbox)
                                                <input
                                                    type="checkbox"
                                                    class="barcode-select-item"
                                                    data-item-code="{{ $item->item_code }}"
                                                    data-item-name="{{ $item->name }}"
                                                    title="Select {{ $item->name }} barcode"
                                                >
                                                @endif
                                            </td>
                                            @endif
                                            <td class="align-middle text-center" style="font-size: 12px;">{{ $item->item_code }}</td>
                                            <td scope="row" class="cell-name">{{ ucfirst($item->name) }}</td>
                                            <td scope="row" class="cell-brand">{{ $item->brand }}</td>
                                            <td scope="row" class="cell-description">{{ $item->description }}</td>
                                            <td scope="row" class="cell-category">{{ $item->category }}</td>
                                            <td scope="row" class="cell-quantity">{{ $item->quantity }}</td>
                                            <td scope="row" class="cell-unit">{{ $item->unit }}</td>
                                            <td scope="row" class="cell-stock-status">
                                                <span class="badge {{ $item->quantity > 0 ? 'badge-success' : 'badge-danger' }}">
                                                    {{ $item->quantity > 0 ? 'In Stock' : 'Out of Stock' }}
                                                </span>
                                            </td>
                                            <td scope="row" class="cell-item-type">
                                                @if($item->consumable == 1)
                                                    <span class="badge badge-info">Consumable</span>
                                                @elseif($item->consumable == 2)
                                                    <span class="badge badge-warning">Non-Requestable</span>
                                                @else
                                                    <span class="badge badge-secondary">Non-Consumable</span>
                                                @endif
                                            </td>
                                            <td class="align-middle cell-status" scope="row">
                                                {{ $item->status }}
                                            </td>
                                            @if(auth()->user()->is_approved == 2 || auth()->user()->is_approved == 3)
                                            @php
                                                $isInUse = in_array($item->id, $inUseItemIds ?? []);
                                                $hideActions = in_array(strtolower($item->status), ['returned', 'disposed', 'donated']);
                                            @endphp
                                            @if(!$hideActions)
                                            <td class="align-middle" scope="row">
                                                <button type="button" class="btn btn-primary m-auto" style="display: flex; flex-wrap: nowrap; align-items: center;" onclick="openEditModal({{ $item->id }})" data-toggle="tooltip" data-placement="top" title="{{ $isInUse ? 'Cannot edit: Item is currently assigned or borrowed' : 'Edit Item' }}" {{ $isInUse ? 'disabled' : '' }}>
                                                    <svg style="padding-bottom: 2px;" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-pencil" viewBox="0 0 16 16">
                                                        <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325"/>
                                                    </svg>
                                                </button>
                                            </td>
                                            <td class="align-middle" scope="row">
                                                @if($item->consumable != 1)
                                                <button type="button" class="btn btn-dark barcode-gen-btn m-auto" style="display: flex; flex-wrap: nowrap; align-items: center;" data-item-code="{{ $item->item_code }}" data-item-name="{{ $item->name }}" data-toggle="tooltip" data-placement="top" title="Generate Barcode">
                                                    <svg style="padding-bottom: 2px;" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-upc" viewBox="0 0 16 16">
                                                        <path d="M3 4.5a.5.5 0 0 1 1 0v7a.5.5 0 0 1-1 0zm2 0a.5.5 0 0 1 1 0v7a.5.5 0 0 1-1 0zm2 0a.5.5 0 0 1 1 0v7a.5.5 0 0 1-1 0zm2 0a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5zm3 0a.5.5 0 0 1 1 0v7a.5.5 0 0 1-1 0z"/>
                                                    </svg>
                                                </button>
                                                @else
                                                <button
                                                    type="button"
                                                    class="btn btn-outline-primary m-auto restock-trigger-btn"
                                                    style="display: flex; flex-wrap: nowrap; align-items: center;"
                                                    data-item-id="{{ $item->id }}"
                                                    data-item-name="{{ $item->name }}"
                                                    data-current-qty="{{ $item->quantity }}"
                                                    data-placement="top"
                                                    title="Restock Item"
                                                >
                                                    Restock
                                                </button>
                                                @endif
                                            </td>
                                            <td class="align-middle" scope="row">
                                                <x-delete-button :item="$item" :is-in-use="$isInUse" />
                                            </td>
                                            @else
                                                <td class="align-middle" scope="row"></td>
                                                <td class="align-middle" scope="row"></td>
                                                <td class="align-middle" scope="row"></td>
                                            @endif
                                            @endif
                                        </tr>
                                        @empty
                                        <tr>
                                            <td colspan="{{ (auth()->user()->is_approved == 2 || auth()->user()->is_approved == 3) ? '14' : '10' }}" class="text-center py-4">
                                                <div class="d-flex flex-column align-items-center justify-content-center text-muted" style="min-height: 250px;">
                                                    <img src="{{ asset('no_items_found_transparent.png') }}" alt="No Item Found" style="width: 400px; max-width: 100%; height: auto; margin-bottom: 6px; opacity: 0.95;">
                                                    <div style="margin-top: 4px;">
                                                        @if(in_array(request('status'), ['Returned', 'Donated', 'Disposed']))
                                                            No items found for {{ request('status') }} status.
                                                        @else
                                                            No items found.
                                                        @endif
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                        @endforelse
                                    </tbody>
                                </table>
                                {{ $items instanceof \Illuminate\Pagination\LengthAwarePaginator ? $items->links('pagination::bootstrap-4') : '' }}
                                </div> <!-- End of Responsive Table -->
                            </div> <!-- End of Table Container -->
                        </div> <!-- End of Card Body -->
                    </div> <!-- End of Card -->
                </div> <!-- End of Main Content -->
            </div> <!-- End of Main Content --> 
        </div> <!-- End of Row -->  
        
        <!-- Include Modal Components -->
        @include('components.item-create-modal')
        @include('components.item-edit-modal')
    </x-app-layout>

    <script src="https://code.jquery.com/jquery-3.5.1.slim.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/popper.js@1.16.1/dist/umd/popper.min.js"></script>
    <script src="https://stackpath.bootstrapcdn.com/bootstrap/4.5.2/js/bootstrap.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/select2@4.1.0-rc.0/dist/js/select2.min.js"></script>

    <script>
        function showNotification(type, title, message) {
            const notification = document.createElement('div');
            notification.className = `notification ${type}`;
            notification.innerHTML = `
                <div class="notification-title">${title}</div>
                <div class="notification-text">${message}</div>
            `;
            const container = document.querySelector('.notification-container');
            container.appendChild(notification);

            setTimeout(() => {
                notification.classList.add('removing');
                setTimeout(() => notification.remove(), 300);
            }, 5000);
        }

        function showSuccessPopup(message) {
            showNotification('success', 'Success', message);
        }

        function showErrorPopup(message) {
            showNotification('error', 'Error', message);
        }

        function refreshLowStockSummaryCount() {
            const rows = document.querySelectorAll('tr[id^="item-row-"]');
            let lowStockCount = 0;

            rows.forEach(row => {
                const qtyCell = row.querySelector('.cell-quantity');
                const quantity = parseInt((qtyCell?.textContent || '0').trim(), 10);
                if (!Number.isNaN(quantity) && quantity <= 5) {
                    lowStockCount++;
                }
            });

            const card = document.querySelector('div[data-target="#lowStockModal"] .summary-card-value');
            if (card) {
                card.textContent = String(lowStockCount);
            }
        }

        function updateItemRowInTable(item) {
            if (!item || !item.id) {
                return;
            }

            const row = document.getElementById('item-row-' + item.id);
            if (!row) {
                return;
            }

            const setCellText = (cls, text) => {
                const el = row.querySelector('.' + cls);
                if (el) {
                    el.textContent = text !== null && text !== undefined ? text : '';
                }
            };

            const itemName = String(item.name || '');
            const quantity = parseInt(item.quantity ?? 0, 10) || 0;

            setCellText('cell-name', itemName ? itemName.charAt(0).toUpperCase() + itemName.slice(1) : '');
            setCellText('cell-brand', item.brand || '');
            setCellText('cell-description', item.description || '');
            setCellText('cell-category', item.category || '');
            setCellText('cell-quantity', quantity);
            setCellText('cell-unit', item.unit || '');
            setCellText('cell-status', item.status || '');

            const stockCell = row.querySelector('.cell-stock-status');
            if (stockCell) {
                if (quantity > 0) {
                    stockCell.innerHTML = '<span class="badge badge-success">In Stock</span>';
                } else {
                    stockCell.innerHTML = '<span class="badge badge-danger">Out of Stock</span>';
                }
            }

            const typeCell = row.querySelector('.cell-item-type');
            if (typeCell) {
                let typeHtml = '<span class="badge badge-secondary">Non-Consumable</span>';
                if (Number(item.consumable) === 1) {
                    typeHtml = '<span class="badge badge-info">Consumable</span>';
                } else if (Number(item.consumable) === 2) {
                    typeHtml = '<span class="badge badge-warning">Non-Requestable</span>';
                }
                typeCell.innerHTML = typeHtml;
            }

            const restockButton = row.querySelector('.restock-trigger-btn');
            if (restockButton) {
                restockButton.setAttribute('data-current-qty', String(quantity));
            }

            const disposeQtyInput = document.getElementById('disposeQuantity-' + item.id);
            if (disposeQtyInput) {
                disposeQtyInput.max = String(Math.max(quantity, 1));
                if (parseInt(disposeQtyInput.value || '1', 10) > quantity) {
                    disposeQtyInput.value = String(Math.max(quantity, 1));
                }
            }

            const disposeForm = document.querySelector('.dispose-item-form[data-item-id="' + item.id + '"]');
            if (disposeForm && Number(item.consumable) === 1) {
                const disposeSubmit = disposeForm.querySelector('button[type="submit"]');
                if (disposeSubmit) {
                    disposeSubmit.disabled = quantity <= 0;
                }
            }

            row.classList.remove('red-2', 'redtolight', 'blue-1', 'bluetolight');
            if (quantity <= 3) {
                row.classList.add('red-2', 'redtolight');
            } else if (quantity <= 5) {
                row.classList.add('blue-1', 'bluetolight');
            }

            refreshLowStockSummaryCount();
        }

        function enforceQuantityRule(quantityInputId, consumableValue, lockConsumable = false) {
            const quantityInput = document.getElementById(quantityInputId);
            if (!quantityInput) return;

            const fixedOne = consumableValue === '0' || consumableValue === '2';

            if (fixedOne) {
                quantityInput.value = 1;
                quantityInput.min = 1;
                quantityInput.max = 1;
                quantityInput.readOnly = true;
            } else if (lockConsumable && consumableValue === '1') {
                quantityInput.readOnly = true;
                quantityInput.min = 0;
                quantityInput.removeAttribute('max');
            } else {
                quantityInput.readOnly = false;
                quantityInput.min = 0;
                quantityInput.removeAttribute('max');
            }
        }

        function toggleEditStatusField(consumableValue, currentStatus = '') {
            const statusGroup = document.getElementById('editItemStatusGroup');
            const statusSelect = document.getElementById('editItemStatus');
            const shouldShow = consumableValue === '0' || consumableValue === '2';

            if (!statusGroup || !statusSelect) {
                return;
            }

            if (shouldShow) {
                statusGroup.style.display = 'block';
                statusSelect.disabled = false;
                statusSelect.required = true;
                if (currentStatus) {
                    statusSelect.value = currentStatus;
                }
            } else {
                statusGroup.style.display = 'none';
                statusSelect.disabled = true;
                statusSelect.required = false;
                statusSelect.value = '';
            }
        }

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
                    });
                }
            });
        });

        // Handle Item Type Selection (Non-Consumable or Non-Requestable should have quantity 1)
        document.querySelectorAll('input[name="consumable"]').forEach(radio => {
            radio.addEventListener('change', function() {
                enforceQuantityRule('createItemQuantity', this.value, false);
            });
        });

        // Handle Create Item Form Submission
        document.getElementById('submitCreateForm').addEventListener('click', function() {
            const form = document.getElementById('createItemForm');
            const formData = new FormData(form);
            
            const consumableValue = formData.get('consumable');
            let quantity = parseInt(formData.get('quantity'));
            
            // Force quantity to 1 for Non-Consumable (0) or Non-Requestable (2)
            if (consumableValue === '0' || consumableValue === '2') {
                quantity = 1;
                formData.set('quantity', '1'); // ensure payload is fixed
                const quantityInput = document.getElementById('createItemQuantity');
                if (quantityInput) quantityInput.value = 1;
            }
            
            if (consumableValue === '1') {
                if (quantity < 0) {
                    showErrorPopup('Quantity cannot be negative.');
                    return;
                }
            } else if (quantity < 1) {
                showErrorPopup('Quantity must be at least 1.');
                return;
            }
            
            fetch('{{ route("items.store") }}', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('input[name="_token"]').value,
                    'Accept': 'application/json'
                },
                body: formData
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    // Clear the form
                    form.reset();
                    // Close the modal
                    $('#createItemModal').modal('hide');

                    // Trigger barcode generation for the new item
                    if (data.item_code && data.consumable != 1) {
                        $('#barcode-spinner-container').show();
                        $('#barcode-result').hide();
                        $('#barcode-footer').hide();
                        $('#barcodeModalLabel').text('Generate Barcode');
                        $('#barcodeModal').modal('show');

                        fetch('{{ route("items.generateBarcode") }}?item_code=' + encodeURIComponent(data.item_code))
                            .then(function(response) {
                                if (!response.ok) throw new Error('Request failed');
                                return response.json();
                            })
                            .then(function(res) {
                                setTimeout(function() {
                                    $('#barcode-spinner-container').hide();
                                    $('#barcode-item-name').text(res.item_name);
                                    $('#barcode-item-code').text(res.item_code);
                                    $('#barcode-image').html(res.barcode_html);
                                    $('#barcode-item-code-label').text(res.item_code);
                                    window._barcodeSvgData = res.barcode_svg;
                                    window._barcodeItemCode = res.item_code;
                                    window._barcodeItemName = res.item_name;
                                    $('#barcode-result').show();
                                    $('#barcode-footer').show();
                                }, 1200);
                            })
                            .catch(function() {
                                $('#barcode-spinner-container').hide();
                                $('#barcode-result').html('<div class="alert alert-danger text-center">Failed to generate barcode.</div>').show();
                            });

                        // Reload after barcode modal is closed
                        $('#barcodeModal').one('hidden.bs.modal', function() {
                            sessionStorage.setItem('successMessage', 'Item created successfully!');
                            window.location.reload();
                        });
                    } else {
                        sessionStorage.setItem('successMessage', 'Item created successfully!');
                        window.location.reload();
                    }
                } else if (data.errors) {
                    // Display validation errors
                    Object.keys(data.errors).forEach(key => {
                        const input = document.querySelector(`#createItemForm [name="${key}"]`);
                        if (input) {
                            const errorElement = input.nextElementSibling;
                            if (errorElement && errorElement.classList.contains('text-danger')) {
                                errorElement.textContent = data.errors[key][0];
                            } else {
                                showErrorPopup(data.errors[key][0]);
                            }
                        }
                    });
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showErrorPopup('An error occurred while creating the item.');
            });
        });

        // Handle Edit Item Form Submission
        document.getElementById('submitEditForm').addEventListener('click', function() {
            const form = document.getElementById('editItemForm');
            const itemId = document.getElementById('editItemId').value;
            const formData = new FormData(form);
            // Laravel expects _method=PUT for PUT requests via form data
            formData.append('_method', 'PUT');
            
            const consumableValue = formData.get('consumable');
            let quantity = parseInt(formData.get('quantity'));
            
            // Force quantity to 1 for Non-Consumable (0) or Non-Requestable (2)
            if (consumableValue === '0' || consumableValue === '2') {
                quantity = 1;
                formData.set('quantity', '1'); // ensure payload is fixed
                const quantityInput = document.getElementById('editItemQuantity');
                if (quantityInput) quantityInput.value = 1;
            }

            if (consumableValue !== '0' && consumableValue !== '2') {
                formData.delete('status');
            }
            
            if (consumableValue === '1') {
                if (quantity < 0) {
                    showErrorPopup('Quantity cannot be negative.');
                    return;
                }
            } else if (quantity < 1) {
                showErrorPopup('Quantity must be at least 1.');
                return;
            }
            
            fetch(`/items/${itemId}`, {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('input[name="_token"]').value,
                    'Accept': 'application/json'
                },
                body: formData
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    // Clear the form
                    form.reset();
                    // Close the modal
                    $('#editItemModal').modal('hide');
                    
                    // Show success notification
                    showSuccessPopup('Item updated successfully!');

                    updateItemRowInTable(data.item);
                } else if (data.errors) {
                    // Display validation errors
                    Object.keys(data.errors).forEach(key => {
                        const input = document.querySelector(`#editItemForm [name="${key}"]`);
                        if (input) {
                            const errorElement = input.nextElementSibling;
                            if (errorElement && errorElement.classList.contains('text-danger')) {
                                errorElement.textContent = data.errors[key][0];
                            } else {
                                showErrorPopup(data.errors[key][0]);
                            }
                        }
                    });
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showErrorPopup('An error occurred while updating the item.');
            });
        });

        // Function to open edit modal with item data
        window.openEditModal = function(itemId) {
            // Fetch item data
            fetch(`/items/${itemId}`, {
                headers: {
                    'Accept': 'application/json'
                }
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    const item = data.item;
                    // Populate form fields
                    document.getElementById('editItemId').value = item.id;
                    document.getElementById('editItemName').value = item.name || '';
                    document.getElementById('editItemBrand').value = item.brand || '';
                    document.getElementById('editItemDescription').value = item.description || '';
                    document.getElementById('editItemQuantity').value = item.quantity || 0;
                    document.getElementById('editItemUnit').value = item.unit || '';
                    document.getElementById('editItemCategory').value = item.category || '';
                    
                    if (item.consumable == 1) {
                        document.getElementById('editItemConsumable').checked = true;
                    } else if (item.consumable == 2) {
                        document.getElementById('editItemNonRequestable').checked = true;
                    } else {
                        document.getElementById('editItemNonConsumable').checked = true;
                    }

                    enforceQuantityRule('editItemQuantity', String(item.consumable), true);
                    toggleEditStatusField(String(item.consumable), item.status || '');
                    
                    // Open the modal
                    $('#editItemModal').modal('show');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                alert('An error occurred while loading the item data.');
            });
        };

        // Handle Edit Item Type Selection (Non-Consumable or Non-Requestable should have quantity 1)
        document.querySelectorAll('#editItemForm input[name="consumable"]').forEach(radio => {
            radio.addEventListener('change', function() {
                const consumableValue = this.value;
                enforceQuantityRule('editItemQuantity', consumableValue, true);
                toggleEditStatusField(consumableValue);
            });
        });

        // Clear create form when modal is closed
        $('#createItemModal').on('hidden.bs.modal', function() {
            document.getElementById('createItemForm').reset();
            enforceQuantityRule('createItemQuantity', '1', false);
            // Clear error messages
            document.querySelectorAll('#createItemForm .text-danger').forEach(el => {
                el.textContent = '';
            });
        });

        // Clear edit form when modal is closed
        $('#editItemModal').on('hidden.bs.modal', function() {
            document.getElementById('editItemForm').reset();
            enforceQuantityRule('editItemQuantity', '1', true);
            toggleEditStatusField('1');
            // Clear error messages
            document.querySelectorAll('#editItemForm .text-danger').forEach(el => {
                el.textContent = '';
            });
        });
        
        let skipLowStockReopen = false;

        // Function to open restock modal
        window.openRestockModal = function(itemId, itemName, currentQty) {
            skipLowStockReopen = false;
            document.getElementById('restockItemId').value = itemId;
            document.getElementById('restockItemName').value = itemName;
            document.getElementById('restockItemCurrentQty').value = currentQty;
            document.getElementById('restockQuantity').value = '';
            
            if ($('#lowStockModal').hasClass('show')) {
                $('#lowStockModal').modal('hide');
                sessionStorage.setItem('reopenLowStockModal', 'true');
            }
            
            $('#restockItemModal').modal('show');
        };

        $('#restockItemModal').on('show.bs.modal', function(event) {
            const trigger = $(event.relatedTarget);
            if (!trigger.hasClass('restock-trigger-btn')) {
                return;
            }

            const itemId = trigger.data('item-id');
            const itemName = trigger.data('item-name');
            const currentQty = trigger.data('current-qty');

            document.getElementById('restockItemId').value = itemId;
            document.getElementById('restockItemName').value = itemName;
            document.getElementById('restockItemCurrentQty').value = currentQty;
            document.getElementById('restockQuantity').value = '';
        });

        $(document).on('click', '.restock-trigger-btn', function() {
            const itemId = $(this).data('item-id');
            const itemName = $(this).data('item-name');
            const currentQty = $(this).data('current-qty');
            window.openRestockModal(itemId, itemName, currentQty);
        });
        
        $('#restockItemModal').on('hidden.bs.modal', function () {
            if (sessionStorage.getItem('reopenLowStockModal') === 'true' && !skipLowStockReopen) {
                $('#lowStockModal').modal('show');
            }

            sessionStorage.removeItem('reopenLowStockModal');
            skipLowStockReopen = false;

            setTimeout(function() {
                if ($('.modal.show').length === 0) {
                    $('body').removeClass('modal-open').css('padding-right', '');
                    $('.modal-backdrop').remove();
                }
            }, 0);
        });

        $(document).ready(function() {
            // Check if we need to reopen the Low Stock Modal after reload
            if (sessionStorage.getItem('reopenLowStockModal') === 'true') {
                $('#lowStockModal').modal('show');
                sessionStorage.removeItem('reopenLowStockModal');
            }

            // Show pending request success after reload (used when last pending item is processed).
            if (sessionStorage.getItem('pendingRequestSuccessMessage')) {
                showSuccessPopup(sessionStorage.getItem('pendingRequestSuccessMessage'));
                sessionStorage.removeItem('pendingRequestSuccessMessage');
            }

            // Initialize Select2
            $('#categoryFilter, #stockStatusFilter, #consumableFilter, #statusFilter').select2({
                width: '100%',
                minimumResultsForSearch: Infinity
            });

            function getSelectedLowStockIds() {
                return $('.low-stock-export-checkbox:checked').map(function() {
                    return $(this).val();
                }).get();
            }

            function updateLowStockExportHref() {
                var selectedIds = getSelectedLowStockIds();
                var baseUrl = '{{ route('items.lowstock.export') }}';
                var exportBtn = $('#lowStockExportBtn');

                if (!exportBtn.length) {
                    return;
                }

                if (selectedIds.length > 0) {
                    exportBtn.attr('href', baseUrl + '?selected_ids=' + encodeURIComponent(selectedIds.join(',')));
                    exportBtn.removeClass('disabled').attr('aria-disabled', 'false');
                } else {
                    exportBtn.attr('href', baseUrl);
                    exportBtn.addClass('disabled').attr('aria-disabled', 'true');
                }
            }

            $('#lowStockSelectAllBtn').on('click', function() {
                var checkboxes = $('.low-stock-export-checkbox');
                if (!checkboxes.length) {
                    return;
                }

                var allChecked = checkboxes.length === checkboxes.filter(':checked').length;
                checkboxes.prop('checked', !allChecked);
                $(this).text(allChecked ? 'Select All' : 'Deselect All');
                updateLowStockExportHref();
            });

            $(document).on('change', '.low-stock-export-checkbox', function() {
                var checkboxes = $('.low-stock-export-checkbox');
                var selectAllBtn = $('#lowStockSelectAllBtn');
                if (selectAllBtn.length) {
                    var allChecked = checkboxes.length > 0 && checkboxes.length === checkboxes.filter(':checked').length;
                    selectAllBtn.text(allChecked ? 'Deselect All' : 'Select All');
                }
                updateLowStockExportHref();
            });

            updateLowStockExportHref();

            // Handle Restock Form Submission
            $('#restockItemForm').on('submit', function(e) {
                e.preventDefault();
                const form = this;
                const itemId = document.getElementById('restockItemId').value;
                const quantity = document.getElementById('restockQuantity').value;
                
                if (!quantity || quantity < 1) {
                    showErrorPopup('Please enter a valid quantity');
                    return;
                }

                const formData = new FormData(form);
                fetch(`{{ url('items') }}/${itemId}/restock`, {
                    method: 'POST',
                    headers: {
                        'X-CSRF-TOKEN': form.querySelector('input[name="_token"]').value,
                        'Accept': 'application/json'
                    },
                    body: formData
                })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        if (data.item) {
                            updateItemRowInTable(data.item);
                        }

                        skipLowStockReopen = true;
                        sessionStorage.removeItem('reopenLowStockModal');
                        $('#restockItemModal').modal('hide');
                        showSuccessPopup(data.message || 'Item restocked successfully!');
                    } else {
                        showErrorPopup(data.error || 'Error restocking item');
                    }
                })
                .catch(error => {
                    showErrorPopup('An error occurred while restocking the item');
                });
            });

            // Handle Dispose Form Submission
            $(document).on('submit', '.dispose-item-form', function(e) {
                e.preventDefault();
                const form = this;
                const modalId = form.dataset.modalId;
                const submitButton = form.querySelector('button[type="submit"]');

                if (submitButton) {
                    submitButton.disabled = true;
                }

                fetch(form.action, {
                    method: 'POST',
                    headers: {
                        'X-CSRF-TOKEN': form.querySelector('input[name="_token"]').value,
                        'Accept': 'application/json'
                    },
                    body: new FormData(form)
                })
                .then(response => response.json().then(data => ({ ok: response.ok, data })))
                .then(({ ok, data }) => {
                    if (!ok || !data.success) {
                        throw new Error(data.error || 'Error disposing item');
                    }

                    if (data.item) {
                        updateItemRowInTable(data.item);
                    }

                    if (modalId) {
                        $('#' + modalId).modal('hide');
                    }

                    showSuccessPopup(data.message || 'Item disposed successfully.');
                })
                .catch(error => {
                    showErrorPopup(error.message || 'An error occurred while disposing the item.');
                })
                .finally(() => {
                    if (submitButton) {
                        submitButton.disabled = false;
                    }
                });
            });
        }); // End of $(document).ready()


        // Handle Pending Request Approval/Rejection via AJAX
        $(document).on('submit', '.pending-request-form', function(e) {
            e.preventDefault();
            const form = $(this);
            const url = form.attr('action');
            const itemContainer = form.closest('.pending-request-item');
            
            // Disable buttons to prevent double submit
            itemContainer.find('button').prop('disabled', true);

            fetch(url, {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('input[name="_token"]').value,
                    'Accept': 'application/json'
                },
                body: new FormData(form[0])
            })
            .then(response => {
                return response.json().then(data => {
                    if (!response.ok) {
                        throw new Error(data.error || 'Network response was not ok.');
                    }
                    return data;
                });
            })
            .then(data => {
                if (data.success) {
                    itemContainer.css('opacity', '0');
                    setTimeout(function() {
                        itemContainer.remove();
                        
                        const remaining = $('#pendingRequestsModal .pending-request-item').length;
                        const counterCard = $('div[data-target="#pendingRequestsModal"] .summary-card-value');
                        if (counterCard.length) {
                            counterCard.text(remaining);
                        }

                        if (remaining === 0) {
                            sessionStorage.setItem('pendingRequestSuccessMessage', data.message || 'Request updated successfully.');
                            $('#pendingRequestsModal .modal-body').html('<div style="text-align: center; padding: 20px; color: #999;"><p>No pending requests</p></div>');
                            setTimeout(function() {
                                $('#pendingRequestsModal').modal('hide');
                                window.location.reload();
                            }, 500);
                        } else {
                            showSuccessPopup(data.message || 'Request updated successfully.');
                        }
                    }, 300);
                } else {
                    throw new Error(data.error || 'Operation failed');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showErrorPopup(error.message || 'An error occurred while processing the request.');
                itemContainer.find('button').prop('disabled', false);
            });
        });

        // Handle Pending Account Approval via AJAX
        document.addEventListener('submit', function(e) {
            if (!e.target.classList.contains('approve-form')) return;
            
            e.preventDefault();
            const form = e.target;
            const userId = form.dataset.userId;
            const userName = form.dataset.userName;
            const position = form.querySelector('select[name="position"]').value;
            const url = '/employees/' + userId + '/approve';

            // Disable submit button
            form.querySelector('button[type="submit"]').disabled = true;

            fetch(url, {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('input[name="_token"]').value,
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: new FormData(form)
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    // Close the approve modal using Bootstrap API
                    $('#approveModal-' + userId).modal('hide');
                    
                    // Remove the pending user from the list with fade effect
                    const userElement = document.getElementById('pending-user-' + userId);
                    if (userElement) {
                        userElement.style.transition = 'opacity 0.3s ease';
                        userElement.style.opacity = '0';
                        setTimeout(() => userElement.remove(), 300);
                    }

                    // Update pending count
                    const counterCard = document.querySelector('div[data-target="#pendingAccountModal"] .summary-card-value');
                    if (counterCard) {
                        const currentCount = parseInt(counterCard.textContent);
                        counterCard.textContent = Math.max(0, currentCount - 1);
                    }

                    // Check if any pending users remain
                    const remainingUsers = document.querySelectorAll('#pendingAccountModal .pending-request-item').length;
                    if (remainingUsers === 0) {
                        const modalBody = document.querySelector('#pendingAccountModal .modal-body');
                        if (modalBody) {
                            modalBody.innerHTML = '<div class="text-center">No pending accounts.</div>';
                        }
                    }

                    // Show notification
                    showApprovedNotification(userName, position);
                } else {
                    showErrorNotification('Error', data.error || 'Failed to approve account.');
                    form.querySelector('button[type="submit"]').disabled = false;
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showErrorNotification('Error', 'An error occurred while approving the account.');
                form.querySelector('button[type="submit"]').disabled = false;
            });
        });

        // Handle Decline (remove pending account) via AJAX
        document.addEventListener('submit', function(e) {
            if (!e.target.classList.contains('decline-form')) return;

            e.preventDefault();
            const form = e.target;
            const userId = form.dataset.userId;
            const url = form.action;

            // Disable submit button
            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn) submitBtn.disabled = true;

            fetch(url, {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('input[name="_token"]').value,
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest'
                }
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    // Remove the pending user from the list with fade effect
                    const userElement = document.getElementById('pending-user-' + userId);
                    if (userElement) {
                        userElement.style.transition = 'opacity 0.3s ease';
                        userElement.style.opacity = '0';
                        setTimeout(() => userElement.remove(), 300);
                    }

                    // Update pending count
                    const counterCard = document.querySelector('div[data-target="#pendingAccountModal"] .summary-card-value');
                    if (counterCard) {
                        const currentCount = parseInt(counterCard.textContent);
                        counterCard.textContent = Math.max(0, currentCount - 1);
                    }

                    const userName = form.dataset.userName || 'Account';
                    showDeclineNotification(userName);
                } else {
                    showErrorNotification('Error', data.error || 'Failed to decline account.');
                    if (submitBtn) submitBtn.disabled = false;
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showErrorNotification('Error', 'An error occurred while declining the account.');
                if (submitBtn) submitBtn.disabled = false;
            });
        });

        // Modal Navigation Logic
        var pendingModalReturn = false;
        var nextModal = null;

        // Approve Init
        $(document).on('click', '.btn-approve-init', function() {
            nextModal = $(this).data('target');
            pendingModalReturn = true;
            $('#pendingAccountModal').modal('hide');
        });

        // Handle transitions
        $('#pendingAccountModal').on('hidden.bs.modal', function () {
            if (nextModal) {
                $(nextModal).modal('show');
                nextModal = null;
            }
        });

        // When sub-modals close, return to pending if flag set
        $(document).on('hidden.bs.modal', '.modal', function () {
            if ($(this).attr('id') && ($(this).attr('id').startsWith('approveModal-') || $(this).attr('id') === 'declineConfirmModal')) {
                if (pendingModalReturn) {
                    pendingModalReturn = false;
                    setTimeout(function() {
                        $('#pendingAccountModal').modal('show');
                    }, 200);
                }
            }
        });

        // Decline button opens confirmation modal (Updated)
        $(document).on('click', '.decline-btn', function() {
            const form = $(this).closest('.decline-form');
            const userId = form.data('user-id');
            const userName = form.data('user-name') || 'Account';
            const userEmail = form.data('user-email') || '';
            const action = form.attr('action');

            const modalEl = document.getElementById('declineConfirmModal');
            document.getElementById('declineUserName').textContent = userName;
            document.getElementById('declineUserEmail').textContent = userEmail;
            modalEl.dataset.action = action;
            modalEl.dataset.userId = userId;
            modalEl.dataset.userName = userName;

            nextModal = '#declineConfirmModal';
            pendingModalReturn = true;
            $('#pendingAccountModal').modal('hide');
        });

        // Confirm decline button handler (delegated in case element loads after script)
        document.addEventListener('click', function(e) {
            if (!e.target || !e.target.matches('#confirmDeclineBtn')) return;

            const confirmBtn = e.target;
            const modalEl = document.getElementById('declineConfirmModal');
            if (!modalEl) return;
            const action = modalEl.dataset.action;
            const userId = modalEl.dataset.userId;
            const userName = modalEl.dataset.userName || 'Account';

            confirmBtn.disabled = true;

            fetch(action, {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('input[name="_token"]').value,
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest'
                }
            })
            .then(response => response.json())
            .then(data => {
                confirmBtn.disabled = false;
                $('#declineConfirmModal').modal('hide');

                if (data.success) {
                    const userElement = document.getElementById('pending-user-' + userId);
                    if (userElement) {
                        userElement.style.transition = 'opacity 0.3s ease';
                        userElement.style.opacity = '0';
                        setTimeout(() => userElement.remove(), 300);
                    }

                    const counterCard = document.querySelector('div[data-target="#pendingAccountModal"] .summary-card-value');
                    if (counterCard) {
                        const currentCount = parseInt(counterCard.textContent);
                        counterCard.textContent = Math.max(0, currentCount - 1);
                    }

                    showDeclineNotification(userName);
                } else {
                    showErrorNotification('Error', data.error || 'Failed to decline account.');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                confirmBtn.disabled = false;
                showErrorNotification('Error', 'An error occurred while declining the account.');
            });
        });

        // Notification functions
        function showApprovedNotification(userName, position) {
            showNotification('success', ' Account Approved', `<strong>${userName}</strong> account approved as <strong>${position}</strong>`);
        }

        function showDeclineNotification(userName) {
            showNotification('error', 'Account Declined', `"<strong>${userName}</strong>  account declined and removed`);
        }

        function showErrorNotification(title, message) {
            showNotification('error', + title, message);
        }

    </script>
    
    <!-- Decline Confirmation Modal -->
    <div class="modal fade" id="declineConfirmModal" tabindex="-1" role="dialog" aria-labelledby="declineConfirmLabel" aria-hidden="true">
        <div class="modal-dialog" role="document">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="declineConfirmLabel">Confirm Decline</h5>
                    <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                        <span aria-hidden="true">&times;</span>
                    </button>
                </div>
                <div class="modal-body">
                    <p>Are you sure you want to decline the following account?</p>
                    <p><strong id="declineUserName">Name</strong><br><small id="declineUserEmail">email@example.com</small></p>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancel</button>
                    <button type="button" id="confirmDeclineBtn" class="btn btn-danger">Confirm Decline</button>
                </div>
            </div>
        </div>
    </div>

    <!-- Notification Container -->
    <div class="notification-container"></div>

    <!-- Barcode Modal -->
    <div class="modal fade" id="barcodeModal" tabindex="-1" role="dialog" aria-labelledby="barcodeModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered" role="document">
            <div class="modal-content">
                <div class="modal-header" style="background-color: #6420AA; color: white;">
                    <h5 class="modal-title" id="barcodeModalLabel">Generate Barcode</h5>
                    <button type="button" class="close text-white" data-dismiss="modal" aria-label="Close">
                        <span aria-hidden="true">&times;</span>
                    </button>
                </div>
                <div class="modal-body">
                    <div id="barcode-spinner-container">
                        @include('components.barcode-spinner')
                    </div>
                    <div id="barcode-result" style="display:none;">
                        <div class="card">
                            <div class="card-body text-center">
                                <h6 class="card-title mb-1" id="barcode-item-name"></h6>
                                <p class="text-muted mb-3" id="barcode-item-code"></p>
                                <div id="barcode-image" style="display:inline-block;"></div>
                                <p class="mt-2 mb-0" id="barcode-item-code-label" style="font-weight:600; letter-spacing:2px;"></p>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer" id="barcode-footer" style="display:none;">
                    <button type="button" class="btn btn-secondary" data-dismiss="modal">Close</button>
                    <button type="button" class="btn btn-success" id="barcode-save-img-btn"><span class="fa fa-download"></span> Save JPEG</button>
                    <button type="button" class="btn btn-primary" id="barcode-print-btn"><span class="fa fa-print"></span> Print</button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(document).ready(function() {
            var barcodeEndpoint = '{{ route("items.generateBarcode") }}';
            var bulkBarcodeEndpoint = '{{ route("items.generateBarcodesBulk") }}';
            var barcodeSelectionEndpoint = '{{ route("items.barcodeSelection") }}';
            var bulkPrintInProgress = false;
            var barcodeStorageKey = 'wahis_dashboard_selected_barcodes';
            var selectedBarcodeMap = new Map();

            function escapeHtmlDashboard(str) {
                return String(str || '')
                    .replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;')
                    .replace(/"/g, '&quot;')
                    .replace(/'/g, '&#39;');
            }

            function loadSelectedBarcodes() {
                try {
                    var raw = localStorage.getItem(barcodeStorageKey);
                    if (!raw) return [];
                    var parsed = JSON.parse(raw);
                    return Array.isArray(parsed) ? parsed : [];
                } catch (e) {
                    return [];
                }
            }

            function saveSelectedBarcodes() {
                localStorage.setItem(barcodeStorageKey, JSON.stringify(Array.from(selectedBarcodeMap.values())));
                $('#selectedBarcodeCount').text(selectedBarcodeMap.size);
            }

            function syncPageCheckboxesFromStorage() {
                $('.barcode-select-item').each(function() {
                    var code = String($(this).data('item-code'));
                    $(this).prop('checked', selectedBarcodeMap.has(code));
                });

                var total = $('.barcode-select-item').length;
                var checked = $('.barcode-select-item:checked').length;
                $('#barcode-select-all').prop('checked', total > 0 && total === checked);
            }

            function renderBulkBarcodePrint(items) {
                var win = window.open('', '_blank', 'width=1000,height=700');
                if (!win) {
                    showErrorPopup('Popup blocked. Please allow pop-ups for this site and try again.');
                    return;
                }

                var cards = items.map(function(item) {
                    return '<div class="barcode-card">' + 
                        '<div class="barcode-name">' + escapeHtmlDashboard(item.item_name) + '</div>' + 
                        '<div class="barcode-code-muted">' + escapeHtmlDashboard(item.item_code) + '</div>' + 
                        '<div class="barcode-image">' + item.barcode_html + '</div>' + 
                        '<div class="barcode-code">' + escapeHtmlDashboard(item.item_code) + '</div>' + 
                        '</div>';
                }).join('');

                win.document.write('<html><head><title>Print Selected Barcodes</title>');
                win.document.write('<style>');
                win.document.write('body{font-family:Arial,sans-serif;margin:18px;color:#222;}');
                win.document.write('.barcode-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;}');
                win.document.write('.barcode-card{border:1px solid #ddd;border-radius:8px;padding:12px;text-align:center;break-inside:avoid;page-break-inside:avoid;background:#fff;}');
                win.document.write('.barcode-name{font-size:14px;font-weight:700;line-height:1.35;}');
                win.document.write('.barcode-code-muted{font-size:12px;color:#666;margin-top:2px;}');
                win.document.write('.barcode-image{margin:8px 0 4px;}');
                win.document.write('.barcode-code{font-size:13px;font-weight:700;letter-spacing:1px;}');
                win.document.write('@media print{body{margin:8px;} .barcode-grid{gap:8px;}}');
                win.document.write('</style></head><body>');
                win.document.write('<h3 style="margin:0 0 12px;">Selected Barcodes (' + items.length + ')</h3>');
                win.document.write('<div class="barcode-grid">' + cards + '</div>');
                win.document.write('</body></html>');
                win.document.close();
                win.onafterprint = function() {
                    try { win.close(); } catch (e) {}
                };
                win.focus();
                setTimeout(function() { win.print(); }, 300);
            }

            function getCsrfToken() {
                return $('meta[name="csrf-token"]').attr('content')
                    || $('input[name="_token"]').first().val()
                    || '';
            }

            function fetchBulkBarcodes(itemCodes) {
                return fetch(bulkBarcodeEndpoint, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                        'X-CSRF-TOKEN': getCsrfToken()
                    },
                    body: JSON.stringify({ item_codes: itemCodes })
                })
                .then(function(response) {
                    if (!response.ok) throw new Error('Failed to generate selected barcodes');
                    return response.json();
                });
            }

            function getSelectedBarcodeItems() {
                return Array.from(selectedBarcodeMap.values());
            }

            $('#barcode-select-all').on('change', function() {
                $('.barcode-select-item').prop('checked', this.checked).trigger('change');
            });

            $(document).on('change', '.barcode-select-item', function() {
                var itemCode = String($(this).data('item-code'));
                var itemName = String($(this).data('item-name') || '');

                if ($(this).is(':checked')) {
                    selectedBarcodeMap.set(itemCode, {
                        item_code: itemCode,
                        item_name: itemName
                    });
                } else {
                    selectedBarcodeMap.delete(itemCode);
                }
                saveSelectedBarcodes();

                var total = $('.barcode-select-item').length;
                var checked = $('.barcode-select-item:checked').length;
                $('#barcode-select-all').prop('checked', total > 0 && total === checked);
            });

            $('#selectAllBarcodesBtn').on('click', function() {
                var $btn = $(this);
                $btn.prop('disabled', true);

                fetch(barcodeSelectionEndpoint + window.location.search, {
                    headers: { 'Accept': 'application/json' }
                })
                .then(function(response) {
                    if (!response.ok) throw new Error('Failed to fetch filtered items');
                    return response.json();
                })
                .then(function(data) {
                    selectedBarcodeMap.clear();

                    (data.items || []).forEach(function(item) {
                        if (item && item.item_code) {
                            selectedBarcodeMap.set(String(item.item_code), {
                                item_code: String(item.item_code),
                                item_name: item.item_name || ''
                            });
                        }
                    });

                    saveSelectedBarcodes();
                    syncPageCheckboxesFromStorage();
                    showSuccessPopup((data.count || selectedBarcodeMap.size) + ' items selected across all pages.');
                })
                .catch(function(error) {
                    console.error(error);
                    showErrorPopup('Unable to select all filtered items.');
                })
                .finally(function() {
                    $btn.prop('disabled', false);
                });
            });

            $('#resetBarcodeSelectionBtn').on('click', function() {
                selectedBarcodeMap.clear();
                localStorage.removeItem(barcodeStorageKey);
                $('.barcode-select-item').prop('checked', false);
                $('#barcode-select-all').prop('checked', false);
                $('#selectedBarcodeCount').text('0');
                showSuccessPopup('Barcode selection has been reset.');
            });

            $('#printSelectedBarcodesBtn').on('click', function() {
                if (bulkPrintInProgress) {
                    return;
                }

                var selected = getSelectedBarcodeItems();
                if (!selected.length) {
                    showErrorPopup('Select at least one item to print barcodes.');
                    return;
                }

                bulkPrintInProgress = true;
                var $bulkPrintBtn = $(this);
                $bulkPrintBtn.prop('disabled', true);

                $('#barcode-spinner-container').show();
                $('#barcode-result').hide();
                $('#barcode-footer').hide();
                $('#barcodeModalLabel').text('Preparing Selected Barcodes...');
                $('#barcodeModal').modal('show');

                fetchBulkBarcodes(selected.map(function(item) { return item.item_code; }))
                .then(function(payload) {
                    var results = (payload && payload.items) ? payload.items : [];
                    if (!results.length) {
                        throw new Error('No printable barcodes were generated.');
                    }

                    $('#barcodeModal').modal('hide');
                    renderBulkBarcodePrint(results);

                    if (payload.missing && payload.missing.length > 0) {
                        showErrorPopup(payload.missing.length + ' selected item(s) were skipped because they were not found.');
                    }

                    bulkPrintInProgress = false;
                    $bulkPrintBtn.prop('disabled', false);
                })
                .catch(function(error) {
                    console.error(error);
                    $('#barcode-spinner-container').hide();
                    $('#barcode-result').html('<div class="alert alert-danger text-center">Failed to prepare selected barcodes.</div>').show();
                    $('#barcode-footer').hide();
                    $('#barcodeModalLabel').text('Generate Barcode');
                    bulkPrintInProgress = false;
                    $bulkPrintBtn.prop('disabled', false);
                });
            });

            // Barcode generation
            $('.barcode-gen-btn').on('click', function() {
                var itemCode = $(this).data('item-code');
                var itemName = $(this).data('item-name');
                $('#barcode-spinner-container').show();
                $('#barcode-result').hide();
                $('#barcode-footer').hide();
                $('#barcodeModalLabel').text('Generate Barcode');
                $('#barcodeModal').modal('show');

                fetch(barcodeEndpoint + '?item_code=' + encodeURIComponent(itemCode))
                    .then(function(response) {
                        if (!response.ok) throw new Error('Request failed');
                        return response.json();
                    })
                    .then(function(res) {
                        setTimeout(function() {
                            $('#barcode-spinner-container').hide();
                            $('#barcode-item-name').text(res.item_name);
                            $('#barcode-item-code').text(res.item_code);
                            $('#barcode-image').html(res.barcode_html);
                            $('#barcode-item-code-label').text(res.item_code);
                            window._barcodeSvgData = res.barcode_svg;
                            window._barcodeItemCode = res.item_code;
                            window._barcodeItemName = res.item_name;
                            $('#barcode-result').show();
                            $('#barcode-footer').show();
                        }, 1200);
                    })
                    .catch(function() {
                        $('#barcode-spinner-container').hide();
                        $('#barcode-result').html('<div class="alert alert-danger text-center">Failed to generate barcode.</div>').show();
                    });
            });

            $('#barcode-print-btn').on('click', function() {
                var printContent = document.getElementById('barcode-result').innerHTML;
                var win = window.open('', '_blank', 'width=400,height=300');
                win.document.write('<html><head><title>Print Barcode</title>');
                win.document.write('<style>body{display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;font-family:sans-serif;}.card{border:1px solid #ddd;border-radius:8px;padding:20px;text-align:center;}</style>');
                win.document.write('</head><body>');
                win.document.write(printContent);
                win.document.write('</body></html>');
                win.document.close();
                win.focus();
                win.print();
                win.close();
            });

            $('#barcode-save-img-btn').on('click', function() {
                var resultEl = document.getElementById('barcode-result');
                var card = resultEl.querySelector('.card');
                if (!card) return;
                var canvas = document.createElement('canvas');
                var scale = 3;
                canvas.width = card.offsetWidth * scale;
                canvas.height = card.offsetHeight * scale;
                var ctx = canvas.getContext('2d');
                ctx.scale(scale, scale);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, card.offsetWidth, card.offsetHeight);
                ctx.fillStyle = '#000000';
                ctx.font = 'bold 16px sans-serif';
                ctx.textAlign = 'center';
                var cx = card.offsetWidth / 2;
                ctx.fillText(window._barcodeItemName || '', cx, 30);
                ctx.fillStyle = '#6c757d';
                ctx.font = '13px sans-serif';
                ctx.fillText(window._barcodeItemCode || '', cx, 50);
                var svgData = window._barcodeSvgData;
                if (svgData) {
                    var svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
                    var svgUrl = URL.createObjectURL(svgBlob);
                    var img = new Image();
                    img.onload = function() {
                        var barcodeW = card.offsetWidth - 40;
                        var barcodeH = 60;
                        ctx.drawImage(img, 20, 60, barcodeW, barcodeH);
                        ctx.fillStyle = '#000000';
                        ctx.font = '600 14px sans-serif';
                        ctx.textAlign = 'center';
                        ctx.fillText(window._barcodeItemCode || '', cx, 140);
                        URL.revokeObjectURL(svgUrl);
                        canvas.toBlob(function(blob) {
                            var url = URL.createObjectURL(blob);
                            var a = document.createElement('a');
                            a.href = url;
                            a.download = (window._barcodeItemCode || 'barcode') + '.jpg';
                            document.body.appendChild(a);
                            a.click();
                            document.body.removeChild(a);
                            URL.revokeObjectURL(url);
                        }, 'image/jpeg', 0.95);
                    };
                    img.src = svgUrl;
                }
            });
        });
    </script>

    @include('components.admin-setup-modal')
</body>

</html>
