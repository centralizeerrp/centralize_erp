<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Asset Management 💼 | WAHIS</title>
    <link rel="icon" href="{{ asset('TAAS.png') }}" type="image/x-icon">
    <link href="https://maxcdn.bootstrapcdn.com/bootstrap/4.5.2/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/select2@4.1.0-rc.0/dist/css/select2.min.css" rel="stylesheet" />
</head>

<body>
    <x-app-layout>
        <style>
            .navbar-custom {
                background-color: violet;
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

            .navbar {
                height: 60px;
            }

            .navbar-custom .navbar-brand,
            .navbar-custom .nav-link,
            .navbar-custom .dropdown-item {
                color: white;
            }

            .navbar-custom .navbar-toggler-icon {
                filter: invert(1);
            }

            .sidebar {
                position: fixed;
                top: 0;
                left: 0;
                width: 220px;
                height: calc(100vh - 60px);
                background-color: #6420AA;
                padding: 20px;
                overflow-y: auto;
                z-index: 1000;
            }

            .sidebar img {
                width: 100%;
            }

            .sidebar a,
            .sidebar .dropbtn {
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
                box-sizing: border-box;
                width: auto; /* allow content to fill available space */
                margin: 80px 0 20px 230px; /* keep left offset for sidebar */
                padding: 0 20px; /* keep horizontal padding */
                transition-property: margin;
                transition-duration: 0.3s;
                transition-timing-function: ease;
            }

            /* Tabs Styling */
            .nav-tabs .nav-link {
                color: #6420AA;
                font-weight: 600;
            }

            .nav-tabs .nav-link.active {
                color: #491280;
                background-color: #fff;
                border-color: #dee2e6 #dee2e6 #fff;
            }

            .table-responsive {
                max-width: 100%;
                overflow-x: auto;
                -webkit-overflow-scrolling: touch;
            }

            /* Ensure tables don't force a horizontal scrollbar by allowing cells to wrap */
            .full-width-table {
                width: 100%;
                max-width: 100%;
                table-layout: fixed;
                word-wrap: break-word;
                white-space: normal;
            }
                        /* Make action buttons smaller and remove icons */
                        .btn-action {
                                font-size: 0.85rem;
                                padding: 4px 10px;
                                min-width: 60px;
                                display: inline-block;
                        }

                        /* Bin button styles */
                        .bin-button {
                            display: flex;
                            flex-direction: column;
                            align-items: center;
                            justify-content: center;
                            width: 55px;
                            height: 55px;
                            border-radius: 15px;
                            background-color: rgb(255, 95, 95);
                            cursor: pointer;
                            border: 3px solid rgb(255, 201, 201);
                            transition-duration: 0.3s;
                        }
                        .bin-bottom {
                            width: 15px;
                        }
                        .bin-top {
                            width: 17px;
                            transform-origin: right;
                            transition-duration: 0.3s;
                        }
                        .bin-button:hover .bin-top {
                            transform: rotate(45deg);
                        }
                        .bin-button:hover {
                            background-color: rgb(255, 0, 0);
                        }
                        .bin-button:active {
                            transform: scale(0.9);
                        }

                        .scanner-choice-wrap {
                            background: linear-gradient(145deg, #f6f1ff 0%, #ffffff 100%);
                            border: 1px solid #e9ddff;
                            border-radius: 16px;
                            padding: 18px;
                        }

                        .scanner-choice-title {
                            color: #4b2b80;
                            font-weight: 600;
                            margin-bottom: 16px;
                        }

                        .scanner-choice-grid {
                            display: grid;
                            grid-template-columns: repeat(2, minmax(180px, 1fr));
                            gap: 18px;
                        }

                        .scanner-choice-btn {
                            display: flex;
                            flex-direction: column;
                            align-items: center;
                            justify-content: center;
                            gap: 10px;
                            width: 100%;
                            min-height: 320px;
                            border: 1px solid #dfd0ff;
                            border-radius: 18px;
                            background: #ffffff;
                            color: #4b2b80;
                            box-shadow: 0 14px 30px rgba(100, 32, 170, 0.14);
                            transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
                            padding: 18px 12px;
                        }

                        .scanner-choice-btn:hover,
                        .scanner-choice-btn:focus {
                            transform: translateY(-3px);
                            border-color: #b996f5;
                            box-shadow: 0 14px 28px rgba(100, 32, 170, 0.2);
                            outline: none;
                        }

                        .scanner-choice-btn img {
                            width: 230px;
                            height: 230px;
                            object-fit: contain;
                            filter: drop-shadow(0 8px 14px rgba(100, 32, 170, 0.18));
                        }

                        .scanner-choice-label {
                            font-size: 18px;
                            font-weight: 700;
                            line-height: 1.2;
                        }

                        .scanner-choice-hint {
                            font-size: 13px;
                            color: #6a5494;
                        }

                        @media (max-width: 767px) {
                            .scanner-choice-grid {
                                grid-template-columns: 1fr;
                            }

                            .scanner-choice-btn {
                                min-height: 270px;
                            }

                            .scanner-choice-btn img {
                                width: 180px;
                                height: 180px;
                            }

                            .scanner-choice-label {
                                font-size: 17px;
                            }
                        }
        </style>

        <div class="main-content">
            <div class="card mb-4">
                <div class="card-header">
                    <ul class="nav nav-tabs card-header-tabs" id="assetTabs" role="tablist">
                        <li class="nav-item">
                            <a class="nav-link active" id="assign-tab" data-toggle="tab" href="#assign" role="tab" aria-controls="assign" aria-selected="true">Assign Item</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" id="borrow-tab" data-toggle="tab" href="#borrow" role="tab" aria-controls="borrow" aria-selected="false">Borrow Item</a>
                        </li>
                        <li class="nav-item ml-auto"></li>
                        <li class="nav-item">
                            <a class="nav-link" id="history-tab" data-toggle="tab" href="#history" role="tab" aria-controls="history" aria-selected="false">History</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" id="mr-tab" data-toggle="tab" href="#mr" role="tab" aria-controls="mr" aria-selected="false">Generate MR</a>
                        </li>
                    </ul>
                </div>
                <div class="card-body">
                            @error('quantity')
                            <div class="alert alert-danger">{{ $message }}</div>
                            @enderror

                            <div class="tab-content" id="assetTabsContent">
                                <!-- Assign Tab -->

                                <div class="tab-pane fade show active" id="assign" role="tabpanel" aria-labelledby="assign-tab">
                                    <div class="d-flex align-items-center justify-content-between mb-3">
                                        <h4 class="mb-0">Assign Item to Employee</h4>
                                        <button type="button" class="btn btn-outline-primary ml-3 qr-open-btn" data-toggle="modal" data-target="#qrScannerModal" data-context="assign">Use Scanner</button>
                                    </div>
                                    <form action="{{ route('items.assign.store') }}" method="POST" class="mb-4">
                                        @csrf
                                        <div class="form-row">
                                            <div class="form-group col-md-4">
                                                <label for="assign_user_id">Employee</label>
                                                <select name="user_id" id="assign_user_id" class="form-control select2" required style="width: 100%;">
                                                    <option value="">Select an employee</option>
                                                    @foreach($assignableEmployees as $employee)
                                                    <option value="{{ $employee->id }}">{{ $employee->fname }} {{ $employee->lname }}</option>
                                                    @endforeach
                                                </select>
                                            </div>
                                            <div class="form-group col-md-4">
                                                <label for="assign_item_id">Item</label>
                                                <select name="item_id[]" id="assign_item_id" class="form-control select2" required style="width: 100%;">
                                                    <option value="-1" selected>Select an item</option>
                                                    @foreach($items as $item)
                                                    <option value="{{ $item->id }}">{{ $item->item_code ?? '-' }} - {{ $item->name }} - {{ $item->description }}</option>
                                                    @endforeach
                                                </select>
                                            </div>
                                            <div class="form-group col-md-4">
                                                <label class="d-block">&nbsp;</label>
                                                <button type="submit" class="btn btn-primary btn-block">Assign</button>
                                            </div>
                                        </div>
                                    </form>

                                    <hr>
                                    <div class="d-flex justify-content-between align-items-center mt-4 mb-3">
                                        <h5>Assigned Items History</h5>
                                        <button type="button" class="btn btn-outline-success" data-toggle="modal" data-target="#multipleReturnsModal">
                                            Multiple Returns
                                        </button>
                                    </div>
                                    <div class="table-responsive">
                                        <table class="table table-bordered table-hover table-striped full-width-table">
                                            <thead class="thead-light">
                                                <tr>
                                                    <th>Item Code</th>
                                                    <th>Item Name</th>
                                                    <th>Description</th>
                                                    <th>Employee Name</th>
                                                    <th>Assigned Date</th>
                                                    <th>Return Date</th>
                                                    <th>Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                @forelse ($assignedItems as $assignment)
                                                <tr>
                                                    <td>{{ $assignment->item->item_code ?? '-' }}</td>
                                                    <td>{{ $assignment->item->name }}</td>
                                                    <td>{{ $assignment->item->description }}</td>
                                                    <td>{{ $assignment->user->fname }} {{ $assignment->user->lname }}</td>
                                                    <td>{{ $assignment->assign_date->format('Y-m-d') }}</td>
                                                    <td>{{ $assignment->return_date ? $assignment->return_date->format('Y-m-d') : 'Not Returned' }}</td>
                                                    <td class="text-center" style="width: 14%;">
                                                        <div class="d-flex justify-content-center" style="gap: 5px;">
                                                            @if(!$assignment->return_date)
                                                            <form action="{{ route('items.returnAssigned', $assignment) }}" method="POST" class="d-inline">
                                                                @csrf
                                                                @method('PATCH')
                                                                    <button type="button" class="icon-action btn-success group assigned-return-btn"
                                                                    data-item-name="{{ $assignment->item->name }}"
                                                                    data-employee-name="{{ $assignment->user->fname }} {{ $assignment->user->lname }}"
                                                                    data-item-code="{{ $assignment->item->item_code ?? '' }}"
                                                                        data-item-description="{{ $assignment->item->description ?? '' }}"
                                                                        data-item-status="{{ $assignment->item->status ?? 'Working' }}"
                                                                >
                                                                    <span class="fa fa-undo"></span>
                                                                    <div class="custom-tooltip">Return</div>
                                                                </button>
                                                            </form>
                                                            <button type="button" class="icon-action btn-primary group transfer-btn" 
                                                                data-toggle="modal" 
                                                                data-target="#transferModal" 
                                                                data-assignment-id="{{ $assignment->id }}"
                                                                data-current-user-id="{{ $assignment->user_id }}"
                                                                data-item-name="{{ $assignment->item->name }}"
                                                            >
                                                                <span class="fa fa-exchange"></span>
                                                                <div class="custom-tooltip">Transfer</div>
                                                            </button>
                                                            @endif
                                                        </div>
                                                    </td>
                                                </tr>
                                                @empty
                                                <tr>
                                                    <td colspan="8" class="text-center">No assigned items found.</td>
                                                </tr>
                                                @endforelse
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                <!-- Borrow Tab -->

                                <div class="tab-pane fade" id="borrow" role="tabpanel" aria-labelledby="borrow-tab">
                                    <div class="d-flex align-items-center justify-content-between mb-3">
                                        <h4 class="mb-0">Borrow Item</h4>
                                        <button type="button" class="btn btn-outline-primary ml-3 qr-open-btn" data-toggle="modal" data-target="#qrScannerModal" data-context="borrow"> Use Scanner</button>
                                    </div>
                                    <form action="{{ route('items.borrow') }}" method="POST" class="mb-4">
                                        @csrf
                                        <div class="form-row">
                                            <div class="form-group col-md-4">
                                                <label for="borrow_user_id">Employee</label>
                                                <select name="user_id" id="borrow_user_id" class="form-control select2" required style="width: 100%;">
                                                    <option value="">Select an employee</option>
                                                    @foreach($assignableEmployees as $employee)
                                                    <option value="{{ $employee->id }}">{{ $employee->fname }} {{ $employee->lname }}</option>
                                                    @endforeach
                                                </select>
                                            </div>
                                            <div class="form-group col-md-4">
                                                <label for="borrow_item_name">Item</label>
                                                <select name="item_ids[]" id="borrow_item_name" class="form-control select2" required style="width: 100%;">
                                                    <option value="-1" selected>Select an item</option>
                                                    @foreach($borrowItems as $borrowItem)
                                                    <option value="{{ $borrowItem['id'] }}" data-brand="{{ $borrowItem['brand'] ?? '' }}" data-quantity="{{ $borrowItem['total_quantity'] }}" data-consumable="{{ $borrowItem['consumable'] ?? 0 }}">
                                                        @if($borrowItem['brand']){{ $borrowItem['item_code'] ?? '-' }} - {{ $borrowItem['name'] }} ({{ $borrowItem['brand'] }})@else{{ $borrowItem['item_code'] ?? '-' }} - {{ $borrowItem['name'] }}@endif
                                                    </option>
                                                    @endforeach
                                                </select>
                                                <input type="hidden" name="item_brand" id="item_brand">
                                            </div>

                                            <div class="form-group col-md-3">
                                                <label class="d-block">&nbsp;</label>
                                                <button type="submit" class="btn btn-primary btn-block">Borrow</button>
                                            </div>
                                        </div>
                                    </form>

                                    <hr>
                                    <div class="d-flex justify-content-between align-items-center mt-4 mb-3">
                                        <h5>Borrowed Items History</h5>
                                        <button type="button" class="btn btn-outline-success" data-toggle="modal" data-target="#multipleBorrowReturnsModal">
                                            Multiple Returns
                                        </button>
                                    </div>

                                    <div class="table-responsive">
                                        <table class="table table-bordered table-hover table-striped full-width-table">
                                            <thead class="thead-light">
                                                <tr>
                                                    <th>Employee Name</th>
                                                    <th>Item Name</th>
                                                    <th>Item Code</th>
                                                    <th>Quantity</th>
                                                    <th>Borrow Date</th>
                                                    <th>Return Date</th>
                                                    <th class="text-center">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                @php $activeBorrowed = ($borrowedItems ?? collect())->whereNull('return_date'); @endphp
                                                @forelse ($activeBorrowed as $borrowedItem)
                                                <tr>
                                                    <td>{{ $borrowedItem->user->fname }} {{ $borrowedItem->user->lname }}</td>
                                                    <td>{{ $borrowedItem->item->name }}</td>
                                                    <td>{{ $borrowedItem->item->item_code ?? '-' }}</td>
                                                    <td>{{ $borrowedItem->quantity }}</td>
                                                    <td>{{ $borrowedItem->borrow_date->format('Y-m-d H:i:s') }}</td>
                                                    <td>Not returned</td>
                                                    <td class="text-center">
                                                        <div class="d-flex justify-content-center" style="gap: 5px;">
                                                            <button type="button" class="icon-action btn-success group borrow-return-btn"
                                                                data-item-name="{{ $borrowedItem->item->name }}"
                                                                data-employee-name="{{ $borrowedItem->user->fname }} {{ $borrowedItem->user->lname }}"
                                                                data-item-code="{{ $borrowedItem->item->item_code ?? '' }}"
                                                                data-consumable="{{ $borrowedItem->item->consumable }}"
                                                                data-quantity="{{ $borrowedItem->quantity }}"
                                                                data-form-action="{{ route('items.return', $borrowedItem) }}"
                                                                data-item-description="{{ $borrowedItem->item->description ?? '' }}"
                                                                data-item-status="{{ $borrowedItem->item->status ?? 'Working' }}"
                                                            >
                                                                <span class="fa fa-undo"></span>
                                                                <div class="custom-tooltip">Return</div>
                                                            </button>
                                                            <form action="{{ route('items.dispose.borrowed', $borrowedItem->id) }}" method="POST">
                                                                @csrf
                                                                @method('DELETE')                                                                
                                                                <button type="button" class="icon-action btn-danger group dispose-confirm-btn" style="padding:0;"
                                                                    data-item-name="{{ $borrowedItem->item->name }}"
                                                                    data-employee-name="{{ $borrowedItem->user->fname }} {{ $borrowedItem->user->lname }}"
                                                                    data-item-code="{{ $borrowedItem->item->item_code ?? '' }}"
                                                                >
                                                                    <span style="display: flex; align-items: center; justify-content: center; width: 24px; height: 24px;">
                                                                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                            <rect x="5" y="8" width="2" height="7" rx="1" fill="white"/>
                                                                            <rect x="9" y="8" width="2" height="7" rx="1" fill="white"/>
                                                                            <rect x="13" y="8" width="2" height="7" rx="1" fill="white"/>
                                                                            <path d="M3 6H17" stroke="white" stroke-width="2" stroke-linecap="round"/>
                                                                            <rect x="4" y="6" width="12" height="10" rx="2" stroke="white" stroke-width="2"/>
                                                                            <rect x="7" y="3" width="6" height="2" rx="1" fill="white"/>
                                                                        </svg>
                                                                    </span>
                                                                    <div class="custom-tooltip">Dispose</div>
                                                                </button>
                                                            </form>
                                                        </div>
                                                    </td>
                                                </tr>
                                                @empty
                                                <tr>
                                                    <td colspan="7" class="text-center">No borrowed items found</td>
                                                </tr>
                                                @endforelse
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                                <!-- History Tab -->
                                <div class="tab-pane fade" id="history" role="tabpanel" aria-labelledby="history-tab">
                                    <h4 class="mb-3">Items History</h4>
                                    <form id="historyFilterForm" action="{{ route('items.asset_management') }}" method="GET" class="form-inline mb-3">
                                        <div class="form-row">
                                            <div class="form-group mr-2">
                                                <label for="history_type" class="mr-2">Type</label>
                                                <select name="history_type" id="history_type" class="form-control">
                                                    <option value="all" {{ request('history_type', 'all') == 'all' ? 'selected' : '' }}>All History</option>
                                                    <option value="assigned" {{ request('history_type') == 'assigned' ? 'selected' : '' }}>Assigned</option>
                                                    <option value="borrowed" {{ request('history_type') == 'borrowed' ? 'selected' : '' }}>Borrowed</option>
                                                </select>
                                            </div>
                                            <div class="form-group mr-2">
                                                <label for="history_employee" class="mr-2">Employee</label>
                                                <select name="history_employee" id="history_employee" class="form-control select2" style="width: 160px;">
                                                    <option value="">All Employees</option>
                                                    @foreach($employees as $employee)
                                                        <option value="{{ $employee->id }}" {{ request('history_employee') == $employee->id ? 'selected' : '' }}>{{ $employee->fname }} {{ $employee->lname }}</option>
                                                    @endforeach
                                                </select>
                                            </div>
                                            <div class="form-group mr-2">
                                                <label for="history_month" class="mr-2">Month</label>
                                                <select name="history_month" id="history_month" class="form-control">
                                                    <option value="">All Months</option>
                                                    @for($m = 1; $m <= 12; $m++)
                                                        <option value="{{ $m }}" {{ request('history_month') == $m ? 'selected' : '' }}>{{ DateTime::createFromFormat('!m', $m)->format('F') }}</option>
                                                    @endfor
                                                </select>
                                            </div>
                                            <div class="form-group mr-2">
                                                <label for="history_year" class="mr-2">Year</label>
                                                <select name="history_year" id="history_year" class="form-control">
                                                    <option value="">All Years</option>
                                                    @foreach($historyYears as $year)
                                                        <option value="{{ $year }}" {{ request('history_year') == $year ? 'selected' : '' }}>{{ $year }}</option>
                                                    @endforeach
                                                </select>
                                            </div>
                                            <div class="form-group">
                                                <button type="submit" class="btn btn-primary">Filter</button>
                                            </div>
                                        </div>
                                    </form>
                                    <div class="table-responsive">
                                        <table class="table table-bordered table-hover table-striped full-width-table">
                                            <thead class="thead-light">
                                                <tr>
                                                    <th>Item Code</th>
                                                    <th>Item Name</th>
                                                    <th>Brand</th>
                                                    <th>Employee Name</th>
                                                    <th>Quantity</th>
                                                    <th>
                                                        @if(request('history_type') == 'assigned')
                                                            Assigned Date
                                                        @elseif(request('history_type') == 'borrowed')
                                                            Borrowed Date
                                                        @else
                                                            Borrow/Assigned Date
                                                        @endif
                                                    </th>
                                                    <th>Return Date</th>
                                                </tr>
                                            </thead>
                                            <tbody id="history-table-body">
                                                <!-- Content will be loaded via AJAX -->
                                            </tbody>
                                        </table>
                                    </div>
                                    <!-- Pagination Controls -->
                                    <nav aria-label="History pagination" id="history-pagination-container" style="display: none; margin-top: 20px;">
                                        <ul class="pagination justify-content-center">
                                            <li class="page-item" id="history-prev-page-btn">
                                                <a class="page-link" href="#" aria-label="Previous">
                                                    <span aria-hidden="true">&laquo;</span>
                                                </a>
                                            </li>
                                            <li id="history-page-numbers-container" style="display: flex; gap: 0;"></li>
                                            <li class="page-item" id="history-next-page-btn">
                                                <a class="page-link" href="#" aria-label="Next">
                                                    <span aria-hidden="true">&raquo;</span>
                                                </a>
                                            </li>
                                        </ul>
                                    </nav>
                                </div>
                                <!-- MR Tab -->
                                <div class="tab-pane fade" id="mr" role="tabpanel" aria-labelledby="mr-tab">
                                    <h4 class="mb-3">Generate MR</h4>
                                    <form action="{{ route('items.generateMr') }}" method="GET" target="_blank">
                                        <input type="hidden" name="assign_date" id="mr_assign_date_hidden">
                                        <div class="form-row align-items-end">
                                            <div class="form-group col-md-5">
                                                <label for="mr_user_id">Employee</label>
                                                <select name="user_id" id="mr_user_id" class="form-control select2" required style="width: 100%;">
                                                    <option value="">Select an employee</option>
                                                    @foreach($employeesWithAssignedItems as $employee)
                                                        <option value="{{ $employee->id }}">{{ $employee->fname }} {{ $employee->lname }}</option>
                                                    @endforeach
                                                </select>
                                            </div>
                                            <div class="form-group col-md-5">
                                                <label for="mr_item_id">Item (Select to filter by date)</label>
                                                <select id="mr_item_id" class="form-control select2" style="width: 100%;" disabled>
                                                    <option value="">Select an Item</option>
                                                </select>
                                            </div>
                                            <div class="form-group col-md-2">
                                                <button type="submit" class="btn btn-primary">Generate MR</button>
                                            </div>
                                        </div>
                                    </form>

                                    <div id="mr-preview-container" style="display: none; margin-top: 20px;">
                                        <h5>Items to be included in MR <small class="text-muted">(Assigned on <span id="mr-preview-date"></span>)</small></h5>
                                        <div class="table-responsive">
                                            <table class="table table-bordered table-hover full-width-table">
                                                <thead class="thead-light">
                                                    <tr>
                                                        <th>Item Name</th>
                                                        <th>Brand</th>
                                                        <th>Description</th>
                                                        <th>Quantity</th>
                                                    </tr>
                                                </thead>
                                                <tbody id="mr-preview-body">
                                                    <!-- Populated by JS -->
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

<!-- QR Scanner Modal -->
<div class="modal fade" id="qrScannerModal" tabindex="-1" role="dialog" aria-labelledby="qrScannerModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-lg" role="document">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="qrScannerModalLabel">Barcode Scanner</h5>
                <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                    <span aria-hidden="true">&times;</span>
                </button>
            </div>
            <div class="modal-body">
                <!-- Initial options -->
                <div id="qr-reader-options" class="text-center">
                    <div class="scanner-choice-wrap">
                        <p class="scanner-choice-title">How would you like to scan?</p>
                        <div class="scanner-choice-grid">
                            <button id="usb-scanner-btn" type="button" class="scanner-choice-btn">
                                <img src="{{ asset('juWAHn_barcode-removebg.png') }}" alt="USB barcode scanner icon">
                                <span class="scanner-choice-label">Use USB barcode scanner</span>
                                <span class="scanner-choice-hint">Fast for desk-side scanning</span>
                            </button>
                            <button id="mobile-scanner" type="button" class="scanner-choice-btn">
                                <img src="{{ asset('juWAHn_mobile-removebg.png') }}" alt="Mobile scanner icon">
                                <span class="scanner-choice-label">Use a mobile scanner</span>
                                <span class="scanner-choice-hint">Scan with your phone camera</span>
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Mobile QR Code View (initially hidden) -->
                <div id="mobile-qr-view" style="display:none;" class="text-center">
                    <div id="mobile-qr-loading" class="mb-3">
                        <div class="spinner-border text-primary" role="status">
                            <span class="sr-only">Loading...</span>
                        </div>
                        <p class="mt-2">Generating QR code...</p>
                    </div>
                    <div id="mobile-qr-content" style="display:none;">
                        <p>Scan this QR code with your phone to open the scanner:</p>
                        <div id="mobile-qr-code" class="d-inline-block mb-3"></div>
                        <p class="text-muted small">The link expires in 30 minutes.</p>
                        <p class="text-muted small">Make sure your phone is connected to the same network.</p>
                    </div>
                    <button type="button" class="btn btn-secondary mt-2" id="mobile-qr-back">Back</button>
                </div>

                <!-- QR Scanner and Assignment View (initially hidden) -->
                <div id="qr-assignment-view" style="display:none;">
                    <form id="qr-assign-form">
                        @csrf
                        <div class="form-group">
                            <label for="qr_assign_user_id">Assign to Employee</label>
                            <select name="user_id" id="qr_assign_user_id" class="form-control" required style="width: 100%;">
                                <option value="">Select an employee</option>
                                @foreach($assignableEmployees as $employee)
                                    @if($employee->position !== 'staff' && $employee->is_approved > 0)
                                        <option value="{{ $employee->id }}">{{ $employee->fname }} {{ $employee->lname }}</option>
                                    @endif
                                @endforeach
                            </select>
                        </div>

                        <div class="alert alert-info py-2 mb-3" id="scan-mode-indicator">Scan Mode: USB Barcode Scanner (waiting for scan)</div>

                        <div id="qr-reader" style="width:100%;" class="mt-3 mb-3"></div>
                        <p class="text-muted text-center small" id="scan-instruction-text">USB mode selected. Connect a scanner and scan an employee or item barcode.</p>

                        <h5>Scanned Items</h5>
                        <div class="table-responsive" style="max-height: 200px; overflow-y: auto;">
                            <table class="table table-sm table-bordered" id="scanned-items-table">
                                <thead class="thead-light">
                                    <tr>
                                        <th>Item Code</th>
                                        <th>Item Name</th>
                                        <th>Description</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody id="scanned-items-table-body"></tbody>
                            </table>
                        </div>
                        <div id="scanned-items-placeholder" class="text-center text-muted p-3">Scan items to add them to the list.</div>
                        <div class="text-right mt-3">
                            <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancel</button>
                            <button type="button" id="qr-assign-btn" class="btn btn-primary">Assign Items</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </div>
</div>



    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css">
    <style>
        .icon-action {
            position: relative;
            width: 36px;
            height: 36px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            border-radius: 8px;
            border: none;
            color: #fff;
            font-size: 18px;
            margin: 0 2px;
            transition: box-shadow 0.2s, background 0.2s;
            cursor: pointer;
            overflow: visible;
        }
        .icon-action .fa, .icon-action svg {
            font-size: 18px;
            width: 18px;
            height: 18px;
        }
        .icon-action.btn-success {
            background: #28a745;
        }
        .icon-action.btn-success:hover, .icon-action.btn-success:focus {
            background: #218838;
        }
        .icon-action.btn-primary {
            background: #007bff;
        }
        .icon-action.btn-primary:hover, .icon-action.btn-primary:focus {
            background: #0056b3;
        }
        .icon-action.btn-danger {
            background: #dc3545;
        }
        .icon-action.btn-danger:hover, .icon-action.btn-danger:focus {
            background: #b52a37;
        }
        .icon-action .fa, .icon-action svg {
            font-size: 18px;
            width: 18px;
            height: 18px;
        }
        .custom-tooltip {
            display: none;
            position: absolute;
            bottom: 120%;
            left: 50%;
            transform: translateX(-50%);
            background: #222;
            color: #fff;
            padding: 4px 10px;
            border-radius: 4px;
            font-size: 13px;
            white-space: nowrap;
            z-index: 100;
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.2s;
        }
        .icon-action:hover .custom-tooltip, .icon-action:focus .custom-tooltip {
            display: block;
            opacity: 1;
        }
        .custom-tooltip::after {
            content: '';
            position: absolute;
            top: 100%;
            left: 50%;
            transform: translateX(-50%);
            border-width: 6px;
            border-style: solid;
            border-color: #222 transparent transparent transparent;
        }
    </style>
        <!-- Modals for confirmation -->
        <div class="modal fade" id="assignedReturnModal" tabindex="-1" role="dialog" aria-labelledby="assignedReturnModalLabel" aria-hidden="true">
            <div class="modal-dialog" role="document">
                <div class="modal-content">
                    <form id="assignedReturnForm" method="POST" action="">
                        @csrf
                        @method('PATCH')
                        <div class="modal-header" style="background-color: #6420AA; color: white;">
                            <h5 class="modal-title" id="assignedReturnModalLabel">For Return</h5>
                            <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                                <span aria-hidden="true">&times;</span>
                            </button>
                        </div>
                        <div class="modal-body">
                            <div class="form-group mb-3">
                                <label class="font-weight-bold mb-1">Employee Name</label>
                                <div id="assignedReturnEmployeeName"></div>
                            </div>
                            <div class="form-group mb-3">
                                <label class="font-weight-bold mb-1">Item</label>
                                <div id="assignedReturnItemDetails"></div>
                            </div>
                            <div class="form-group">
                                <label for="assignedReturnDescription">Description</label>
                                <textarea class="form-control" id="assignedReturnDescription" name="description" rows="3"></textarea>
                            </div>
                            <div class="form-group mb-0">
                                <label for="assignedReturnStatus">Status</label>
                                <select class="form-control" id="assignedReturnStatus" name="status" required>
                                    <option value="">Select status</option>
                                    <option value="Working">Working</option>
                                    <option value="Not Working">Not Working</option>
                                    <option value="For Return">For Return</option>
                                    <option value="For Donation">For Donation</option>
                                    <option value="For Disposal">For Disposal</option>
                                </select>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancel</button>
                            <button type="submit" class="btn btn-success">Return</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
        <div class="modal fade" id="returnConfirmModal" tabindex="-1" role="dialog" aria-labelledby="returnConfirmModalLabel" aria-hidden="true">
            <div class="modal-dialog" role="document">
                <div class="modal-content">
                    <div class="modal-header" style="background-color: #6420AA; color: white;">
                        <h5 class="modal-title" id="returnConfirmModalLabel">Are you sure?</h5>
                        <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                            <span aria-hidden="true">&times;</span>
                        </button>
                    </div>
                    <div class="modal-body" id="returnConfirmModalBody">
                        <!-- Content will be set by JS -->
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-success" id="confirmReturnBtn">Yes, Return</button>
                    </div>
                </div>
            </div>
        </div>
        <div class="modal fade" id="disposeConfirmModal" tabindex="-1" role="dialog" aria-labelledby="disposeConfirmModalLabel" aria-hidden="true">
            <div class="modal-dialog" role="document">
                <div class="modal-content">
                    <div class="modal-header" style="background-color: #6420AA; color: white;">
                        <h5 class="modal-title" id="disposeConfirmModalLabel">Are you sure?</h5>
                        <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                            <span aria-hidden="true">&times;</span>
                        </button>
                    </div>
                    <div class="modal-body" id="disposeConfirmModalBody">
                        <!-- Content will be set by JS -->
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-danger" id="confirmDisposeBtn">Yes, Dispose</button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Borrow Return Modal: Non-Consumable (same status set as assigned returns + Description) -->
        <div class="modal fade" id="borrowReturnNonConsumableModal" tabindex="-1" role="dialog" aria-labelledby="borrowReturnNonConsumableModalLabel" aria-hidden="true">
            <div class="modal-dialog" role="document">
                <div class="modal-content">
                    <div class="modal-header" style="background-color: #6420AA; color: white;">
                        <h5 class="modal-title" id="borrowReturnNonConsumableModalLabel">For Return</h5>
                        <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                            <span aria-hidden="true">&times;</span>
                        </button>
                    </div>
                    <div class="modal-body">
                        <div class="form-group mb-3">
                            <label class="font-weight-bold mb-1">Employee Name</label>
                            <div id="borrowReturnEmployeeName"></div>
                        </div>
                        <div class="form-group mb-3">
                            <label class="font-weight-bold mb-1">Item</label>
                            <div id="borrowReturnItemDetails"></div>
                        </div>
                        <div class="form-group">
                            <label for="borrowReturnDescription">Description</label>
                            <textarea class="form-control" id="borrowReturnDescription" rows="3"></textarea>
                        </div>
                        <div class="form-group mb-0">
                            <label for="borrowReturnStatus">Status</label>
                            <select class="form-control" id="borrowReturnStatus" required>
                                <option value="">Select status</option>
                                <option value="Working">Working</option>
                                <option value="Not Working">Not Working</option>
                                <option value="For Return">For Return</option>
                                <option value="For Donation">For Donation</option>
                                <option value="For Disposal">For Disposal</option>
                            </select>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-success" id="borrowReturnNonConsumableSubmitBtn">Return</button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Borrow Return Modal: Consumable (Quantity Counter) -->
        <div class="modal fade" id="borrowReturnConsumableModal" tabindex="-1" role="dialog" aria-labelledby="borrowReturnConsumableModalLabel" aria-hidden="true">
            <div class="modal-dialog" role="document">
                <div class="modal-content">
                    <div class="modal-header" style="background-color: #6420AA; color: white;">
                        <h5 class="modal-title" id="borrowReturnConsumableModalLabel">Return Item</h5>
                        <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                            <span aria-hidden="true">&times;</span>
                        </button>
                    </div>
                    <div class="modal-body">
                        <div class="form-group mb-3">
                            <label class="font-weight-bold mb-1">Employee Name</label>
                            <div id="borrowReturnConsumableEmployeeName"></div>
                        </div>
                        <div class="form-group mb-3">
                            <label class="font-weight-bold mb-1">Item</label>
                            <div id="borrowReturnConsumableItemDetails"></div>
                        </div>
                        <div class="form-group">
                            <label class="font-weight-bold mb-1">Return Quantity</label>
                            <p class="text-muted small mb-2">Borrowed quantity: <span id="borrowReturnMaxQuantity">0</span></p>
                            <div class="d-flex align-items-center" style="gap: 10px;">
                                <button type="button" class="btn btn-outline-secondary px-3" id="borrowReturnQtyDecBtn">−</button>
                                <input type="number" class="form-control text-center" id="borrowReturnQtyInput" min="1" value="1" style="width: 90px;">
                                <button type="button" class="btn btn-outline-secondary px-3" id="borrowReturnQtyIncBtn">+</button>
                            </div>
                        </div>
                        <p class="text-muted small mt-3 mb-0"><em>Items not returned are considered disposed.</em></p>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-success" id="borrowReturnConsumableSubmitBtn">Return</button>
                    </div>
                </div>
            </div>
        </div>

                    <!-- Toast Notification -->
                    <div id="notifyContainer" aria-live="polite" aria-atomic="true" style="position: fixed; top: 1rem; right: 1rem; min-width: 300px; z-index: 9999;"></div>
                    <!-- Ensure jQuery and Bootstrap JS are loaded first -->
                    <script src="https://code.jquery.com/jquery-3.5.1.min.js"></script>
                    <script src="https://cdn.jsdelivr.net/npm/popper.js@1.16.1/dist/umd/popper.min.js"></script>
                    <script src="https://maxcdn.bootstrapcdn.com/bootstrap/4.5.2/js/bootstrap.min.js"></script>
                    <script src="https://cdn.jsdelivr.net/npm/select2@4.1.0-rc.0/dist/js/select2.min.js"></script>
                    <script src="https://unpkg.com/html5-qrcode" type="text/javascript"></script>
                    <script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script></script>
                    <script>
                        var mrAssignedItems = @json($mrAssignedItems);
                        var allItemsForQR = @json($allScannableItems);
                        var scannedItems = [];
                        var qrScanContext = 'assign'; // 'assign' or 'borrow'
                        // Notification helper (replaces alert)
                        function showNotify(message, type) {
                            type = type || 'success';
                            var bgClass = 'bg-success';
                            var title = 'Success';
                            if (type === 'danger' || type === 'error') { bgClass = 'bg-danger'; title = 'Error'; }
                            else if (type === 'warning') { bgClass = 'bg-warning'; title = 'Warning'; }
                            else if (type === 'info') { bgClass = 'bg-info'; title = 'Info'; }
                            var id = 'toast-' + Date.now();
                            var html = '<div id="' + id + '" class="toast" data-delay="3500" style="min-width:300px;margin-bottom:8px;">' +
                                '<div class="toast-header ' + bgClass + ' text-white">' +
                                '<strong class="mr-auto">' + title + '</strong>' +
                                '<button type="button" class="ml-2 mb-1 close text-white" data-dismiss="toast"><span>&times;</span></button>' +
                                '</div>' +
                                '<div class="toast-body">' + message + '</div></div>';
                            $('#notifyContainer').append(html);
                            $('#' + id).toast('show').on('hidden.bs.toast', function() { $(this).remove(); });
                        }
                        // Keep backward compat
                        function showToast(message) { showNotify(message, 'success'); }

                        function reloadWithActiveTab(delayMs) {
                            const delay = typeof delayMs === 'number' ? delayMs : 0;
                            setTimeout(function() {
                                const activeTabHref = $('#assetTabs .nav-link.active').attr('href') || '';
                                const activeTab = activeTabHref.startsWith('#') ? activeTabHref.substring(1) : '';
                                const url = new URL(window.location.href);
                                if (activeTab) {
                                    url.searchParams.set('tab', activeTab);
                                }
                                window.location.href = url.toString();
                            }, delay);
                        }

                        $(function() {

                            // Assigned item return modal
                            $('.assigned-return-btn').on('click', function(e) {
                                e.preventDefault();

                                const $button = $(this);
                                const formAction = $button.closest('form').attr('action');
                                const employeeName = $button.data('employee-name');
                                const itemCode = $button.data('item-code') || '-';
                                const itemName = $button.data('item-name');
                                const itemDescription = $button.data('item-description') || '';
                                const itemStatus = $button.data('item-status') || '';

                                $('#assignedReturnForm').attr('action', formAction);
                                $('#assignedReturnEmployeeName').text(employeeName);
                                $('#assignedReturnItemDetails').text(itemCode + ' - ' + itemName);
                                $('#assignedReturnDescription').val(itemDescription);
                                $('#assignedReturnStatus').val(itemStatus);
                                $('#assignedReturnModal').modal('show');
                            });

                            // Return confirmation
                            let returnFormToSubmit = null;
                            // Borrow item return — branches on consumable type
                            var borrowReturnAction = '';
                            var borrowReturnOriginalRow = null;

                            $(document).on('click', '.borrow-return-btn', function(e) {
                                e.preventDefault();
                                var $btn = $(this);
                                borrowReturnAction = $btn.data('form-action');
                                borrowReturnOriginalRow = $btn.closest('tr');
                                var consumable = parseInt($btn.data('consumable'), 10);
                                var isConsumable = consumable === 1;
                                var employeeName = $btn.data('employee-name') || '';
                                var itemCode = $btn.data('item-code') || '-';
                                var itemName = $btn.data('item-name') || '';

                                if (!isConsumable) {
                                    // Non-consumable/non-requestable: show status + description modal
                                    var itemDescription = $btn.data('item-description') || '';
                                    var itemStatus = $btn.data('item-status') || 'Working';
                                    $('#borrowReturnEmployeeName').text(employeeName);
                                    $('#borrowReturnItemDetails').text(itemCode + ' - ' + itemName);
                                    $('#borrowReturnDescription').val(itemDescription);
                                    var allowedBorrowStatuses = ['Working', 'Not Working', 'For Return', 'For Donation', 'For Disposal'];
                                    var statusVal = allowedBorrowStatuses.includes(itemStatus) ? itemStatus : 'Working';
                                    $('#borrowReturnStatus').val(statusVal);
                                    $('#borrowReturnNonConsumableModal').modal('show');
                                } else {
                                    // Consumable: show quantity counter modal
                                    var maxQty = parseInt($btn.data('quantity')) || 1;
                                    $('#borrowReturnConsumableEmployeeName').text(employeeName);
                                    $('#borrowReturnConsumableItemDetails').text(itemCode + ' - ' + itemName);
                                    $('#borrowReturnMaxQuantity').text(maxQty);
                                    $('#borrowReturnQtyInput').attr('max', maxQty).val(1);
                                    $('#borrowReturnConsumableModal').modal('show');
                                }
                            });

                            $('#borrowReturnQtyDecBtn').on('click', function() {
                                var $input = $('#borrowReturnQtyInput');
                                var val = parseInt($input.val()) || 1;
                                if (val > 1) $input.val(val - 1);
                            });

                            $('#borrowReturnQtyIncBtn').on('click', function() {
                                var $input = $('#borrowReturnQtyInput');
                                var val = parseInt($input.val()) || 1;
                                var max = parseInt($input.attr('max')) || 1;
                                if (val < max) $input.val(val + 1);
                            });

                            $('#borrowReturnNonConsumableSubmitBtn').on('click', function() {
                                var status = $('#borrowReturnStatus').val();
                                if (!status) {
                                    showNotify('Please select a status.', 'warning');
                                    return;
                                }
                                var $btn = $(this).prop('disabled', true);
                                $.ajax({
                                    url: borrowReturnAction,
                                    method: 'POST',
                                    data: {
                                        _token: $('meta[name="csrf-token"]').attr('content') || '{{ csrf_token() }}',
                                        _method: 'PATCH',
                                        description: $('#borrowReturnDescription').val(),
                                        status: status,
                                    },
                                    success: function(res) {
                                        $('#borrowReturnNonConsumableModal').modal('hide');
                                        showToast('Item returned successfully.');
                                        if (borrowReturnOriginalRow) {
                                            borrowReturnOriginalRow.fadeOut(200, function() { $(this).remove(); });
                                            borrowReturnOriginalRow = null;
                                        }
                                    },
                                    error: function() {
                                        showNotify('Return failed. Please try again.', 'danger');
                                    },
                                    complete: function() { $btn.prop('disabled', false); }
                                });
                            });

                            $('#borrowReturnConsumableSubmitBtn').on('click', function() {
                                var qty = parseInt($('#borrowReturnQtyInput').val()) || 0;
                                var max = parseInt($('#borrowReturnQtyInput').attr('max')) || 1;
                                if (qty < 1 || qty > max) {
                                    showNotify('Please enter a valid quantity between 1 and ' + max + '.', 'warning');
                                    return;
                                }
                                var $btn = $(this).prop('disabled', true);
                                $.ajax({
                                    url: borrowReturnAction,
                                    method: 'POST',
                                    data: {
                                        _token: $('meta[name="csrf-token"]').attr('content') || '{{ csrf_token() }}',
                                        _method: 'PATCH',
                                        return_quantity: qty,
                                    },
                                    success: function(res) {
                                        $('#borrowReturnConsumableModal').modal('hide');
                                        showToast('Item returned successfully.');
                                        if (borrowReturnOriginalRow) {
                                            borrowReturnOriginalRow.fadeOut(200, function() { $(this).remove(); });
                                            borrowReturnOriginalRow = null;
                                        }
                                    },
                                    error: function() {
                                        showNotify('Return failed. Please try again.', 'danger');
                                    },
                                    complete: function() { $btn.prop('disabled', false); }
                                });
                            });

                            // Dispose confirmation
                            let disposeFormToSubmit = null;
                            $('.dispose-confirm-btn').on('click', function(e) {
                                e.preventDefault();
                                disposeFormToSubmit = $(this).closest('form');
                                const itemName = $(this).data('item-name');
                                const employeeName = $(this).data('employee-name');

                                $('#disposeConfirmModalLabel').text('Are you sure?');
                                $('#disposeConfirmModalBody').html(`Dispose the item <strong>${itemName}</strong> of <strong>${employeeName}</strong>?`);

                                $('#disposeConfirmModal').modal('show');
                            });
                            $('#confirmDisposeBtn').off('click').on('click', function() {
                                if (disposeFormToSubmit) {
                                    const csrfToken = disposeFormToSubmit.find('input[name="_token"]').val()
                                        || $('meta[name="csrf-token"]').attr('content')
                                        || '{{ csrf_token() }}';

                                    $.ajax({
                                        url: disposeFormToSubmit.attr('action'),
                                        method: 'POST',
                                        headers: {
                                            'Accept': 'application/json',
                                            'X-CSRF-TOKEN': csrfToken
                                        },
                                        data: {
                                            _token: csrfToken,
                                            _method: 'DELETE'
                                        },
                                        success: function(res) {
                                            $('#disposeConfirmModal').modal('hide');
                                            showToast((res && res.message) ? res.message : 'Item disposed successfully.');
                                            reloadWithActiveTab(1200);
                                        },
                                        error: function() {
                                            disposeFormToSubmit[0].submit();
                                        }
                                    });
                                    disposeFormToSubmit = null;
                                }
                            });

                            $('#returnConfirmModal').on('hidden.bs.modal', function() {
                                returnFormToSubmit = null;
                            });

                            $('#assignedReturnModal').on('hidden.bs.modal', function() {
                                $('#assignedReturnForm').attr('action', '');
                                $('#assignedReturnEmployeeName').text('');
                                $('#assignedReturnItemDetails').text('');
                                $('#assignedReturnDescription').val('');
                                $('#assignedReturnStatus').val('');
                            });

                            $('#disposeConfirmModal').on('hidden.bs.modal', function() {
                                disposeFormToSubmit = null;
                            });

                            // Transfer confirmation
                            let transferFormToSubmit = null;
                            let transferCurrentUserId = null;
                            function filterTransferEmployees(currentUserId) {
                                const $transferSelect = $('#transfer_user_id');
                                const currentId = parseInt(currentUserId, 10);
                                $transferSelect.find('option').each(function() {
                                    const optionValue = $(this).val();
                                    if (!optionValue) {
                                        $(this).prop('disabled', false).show();
                                        return;
                                    }
                                    const optionId = parseInt(optionValue, 10);
                                    const isCurrentAssignee = !Number.isNaN(optionId) && optionId === currentId;
                                    $(this).prop('disabled', isCurrentAssignee);
                                    $(this).toggle(!isCurrentAssignee);
                                });
                                $transferSelect.val('');
                                $transferSelect.trigger('change.select2');
                            }
                            $('.transfer-btn').on('click', function(e) {
                                e.preventDefault();
                                var assignmentId = $(this).data('assignment-id');
                                var itemName = $(this).data('item-name');
                                transferCurrentUserId = parseInt($(this).data('current-user-id'), 10);
                                $('#transferModal .modal-title').text('Transfer ' + itemName);
                                $('#transferForm').attr('action', '/items/transfer/' + assignmentId);
                                filterTransferEmployees(transferCurrentUserId);
                                $('#transferModal').modal('show');
                            });
                            $('#transferForm').off('submit').on('submit', function(e) {
                                e.preventDefault();
                                var selectedUserId = $('#transfer_user_id').val();
                                if (!selectedUserId) {
                                    showNotify('Please select a user to transfer to.', 'warning');
                                    return false;
                                }
                                if (parseInt(selectedUserId, 10) === transferCurrentUserId) {
                                    showNotify('Cannot transfer to the current employee.', 'danger');
                                    return false;
                                }
                                var form = $(this);
                                $.ajax({
                                    url: form.attr('action'),
                                    method: 'POST',
                                    data: form.serialize(),
                                    success: function(res) {
                                        $('#transferModal').modal('hide');
                                        showToast('Item transferred successfully.');
                                        reloadWithActiveTab(1200);
                                    },
                                    error: function() {
                                        form[0].submit();
                                    }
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

                                $.ajax({
                                    url: '{{ route("items.generateBarcode") }}',
                                    method: 'GET',
                                    data: { item_code: itemCode },
                                    success: function(res) {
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
                                    },
                                    error: function() {
                                        $('#barcode-spinner-container').hide();
                                        $('#barcode-result').html('<div class="alert alert-danger text-center">Failed to generate barcode.</div>').show();
                                    }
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

                            $('.select2').select2({ placeholder: "Select an Item", allowClear: true });
                            $('#assetTabs a').on('click', function(e) {
                                e.preventDefault();
                                $(this).tab('show');
                                var url = new URL(window.location);
                                url.searchParams.set('tab', this.hash.substring(1));
                                window.history.pushState({}, '', url);
                            });
                            var urlParams = new URLSearchParams(window.location.search);
                            var activeTab = urlParams.get('tab');
                            if (activeTab) {
                                $('#assetTabs a[href="#' + activeTab + '"]').tab('show');
                            } else {
                                $('#assetTabs a:first').tab('show');
                            }
                            $('form.form-inline').on('submit', function(e) {
                                e.preventDefault();
                                var form = $(this);
                                var activeTab = form.closest('.tab-pane').attr('id');
                                var newAction = form.attr('action') + '?' + form.serialize() + '&tab=' + activeTab;
                                window.location.href = newAction;
                            });
                            // MR Tab Logic
                            function pruneMrUsersWithoutActiveAssignments() {
                                var activeAssignedUserIds = [...new Set(
                                    mrAssignedItems
                                        .filter(function(item) { return !item.return_date; })
                                        .map(function(item) { return parseInt(item.user_id, 10); })
                                )];

                                $('#mr_user_id option').each(function() {
                                    var val = $(this).val();
                                    if (!val) {
                                        return;
                                    }

                                    var parsedId = parseInt(val, 10);
                                    if (activeAssignedUserIds.indexOf(parsedId) === -1) {
                                        $(this).remove();
                                    }
                                });

                                var selectedUserId = $('#mr_user_id').val();
                                if (selectedUserId && activeAssignedUserIds.indexOf(parseInt(selectedUserId, 10)) === -1) {
                                    $('#mr_user_id').val('').trigger('change.select2');
                                }
                            }

                            pruneMrUsersWithoutActiveAssignments();


                            
                            $('#mr_user_id').on('change', function() {
                                var userId = $(this).val();
                                var itemSelect = $('#mr_item_id');
                                itemSelect.empty().append('<option value="">Select an item</option>');
                                $('#mr-preview-container').hide();
                                $('#mr_assign_date_hidden').val('');
                                if (userId) {
                                    itemSelect.prop('disabled', false);
                                    var userItems = mrAssignedItems.filter(function(item) {
                                        return item.user_id == userId && !item.return_date;
                                    });
                                    // Group by assign_date (date part only)
                                    var dateGroups = {};
                                    userItems.forEach(function(item) {
                                        var date = typeof item.assign_date === 'string' ? item.assign_date.substring(0, 10) : 'N/A';
                                        if (!dateGroups[date]) dateGroups[date] = [];
                                        dateGroups[date].push(item);
                                    });
                                    Object.keys(dateGroups).sort().reverse().forEach(function(date) {
                                        var items = dateGroups[date];
                                        var displayNames = items.map(function(i) { return i.item.name; });
                                        var displayText = displayNames.length > 3 ? displayNames.slice(0,3).join(', ') + ' ... continuation' : displayNames.join(', ');
                                        var optionText = displayText + ' (Assigned: ' + date + ')';
                                        var option = new Option(optionText, date);
                                        $(option).data('date', date);
                                        itemSelect.append(option);
                                    });
                                } else {
                                    itemSelect.prop('disabled', true);
                                    itemSelect.append('<option value="">Select an employee first</option>');
                                }
                                itemSelect.trigger('change.select2');
                            });
                            $('#mr_item_id').on('change', function() {
                                var selectedDate = $(this).val();
                                var userId = $('#mr_user_id').val();
                                if (selectedDate && userId) {
                                    $('#mr_assign_date_hidden').val(selectedDate);
                                    $('#mr-preview-date').text(selectedDate);
                                    var sameDateItems = mrAssignedItems.filter(function(item) {
                                        var itemDate = item.assign_date ? item.assign_date.substring(0, 10) : '';
                                        return item.user_id == userId && !item.return_date && itemDate === selectedDate;
                                    });
                                    var tbody = $('#mr-preview-body');
                                    tbody.empty();
                                    sameDateItems.forEach(function(assignment) {
                                        var row = `<tr>
                                            <td>${assignment.item.name}</td>
                                            <td>${assignment.item.brand || '-'}</td>
                                            <td>${assignment.item.description || '-'}</td>
                                            <td>${assignment.quantity}</td>
                                        </tr>`;
                                        tbody.append(row);
                                    });
                                    $('#mr-preview-container').show();
                                } else {
                                    $('#mr-preview-container').hide();
                                    $('#mr_assign_date_hidden').val('');
                                }
                            });
                            $('#borrow_item_name').on('change', function() {
                                var selectedOption = $(this).find('option:selected');
                                var brand = selectedOption.data('brand') || '';
                                var maxQuantity = selectedOption.data('quantity') || 1;
                                $('#item_brand').val(brand);
                                $('#borrow_quantity').attr('max', maxQuantity);
                                $('#borrow_quantity').val('');
                                $('#max_quantity_info').text('Max available: ' + maxQuantity);
                                $('#quantity_error').remove();
                            });
                            $('#borrow_quantity').on('input change', function() {
                                var maxQuantity = $('#borrow_item_name').find('option:selected').data('quantity') || 1;
                                var inputValue = parseInt($(this).val()) || 0;
                                var errorMsg = $('#quantity_error');
                                if (inputValue > maxQuantity) {
                                    $(this).val(maxQuantity);
                                    if (!errorMsg.length) {
                                        $(this).after('<small id="quantity_error" class="form-text text-danger">Cannot exceed available quantity of ' + maxQuantity + '</small>');
                                    }
                                } else {
                                    if (errorMsg.length) { errorMsg.remove(); }
                                }
                            });
                            $('form[action="{{ route('items.borrow') }}"]').on('submit', function(e) {
                                var selectedOption = $('#borrow_item_name').find('option:selected');
                                var consumable = parseInt(selectedOption.data('consumable')) || 0;
                                if (consumable === 2) {
                                    e.preventDefault();
                                    showNotify('You cannot borrow non-requestable items.', 'danger');
                                    return false;
                                }
                                var maxQuantity = selectedOption.data('quantity') || 1;
                                var inputValue = parseInt($('#borrow_quantity').val()) || 0;
                                if (inputValue > maxQuantity) {
                                    e.preventDefault();
                                    showNotify('Cannot borrow more than ' + maxQuantity + ' items available.', 'warning');
                                    return false;
                                }
                            });
                            $('.transfer-btn').on('click', function() {
                                var assignmentId = $(this).data('assignment-id');
                                var itemName = $(this).data('item-name');
                                transferCurrentUserId = parseInt($(this).data('current-user-id'), 10);
                                $('#transferModal .modal-title').text('Transfer ' + itemName);
                                $('#transferForm').attr('action', '/items/transfer/' + assignmentId);
                                filterTransferEmployees(transferCurrentUserId);
                            });
                            $('#transferForm').on('submit', function(e) {
                                var selectedUserId = $('#transfer_user_id').val();
                                if (!selectedUserId) {
                                    e.preventDefault();
                                    showNotify('Please select a user to transfer to.', 'warning');
                                    return false;
                                }
                                if (parseInt(selectedUserId, 10) === transferCurrentUserId) {
                                    e.preventDefault();
                                    showNotify('Cannot transfer to the current employee.', 'danger');
                                    return false;
                                }
                                reloadWithActiveTab(500);
                            });

                            function normalizeMultiReturnCode(code) {
                                return String(code || '').replace(/[\r\n\t]/g, '').trim().toUpperCase();
                            }

                            function refreshMultiReturnCount() {
                                var selected = $('#multipleReturnSelectedInputs input[name="assigned_item_ids[]"]').length;
                                $('#multipleReturnSelectedCount').text(selected);
                            }

                            function escapeHtml(value) {
                                return $('<div>').text(value || '').html();
                            }

                            function buildMultipleReturnReviewCards() {
                                var cardsHtml = '';

                                $('#multipleReturnSelectedInputs input[name="assigned_item_ids[]"]').each(function() {
                                    var assignmentId = String($(this).val());
                                    var $row = $('#multipleReturnsTableBody tr[data-assignment-id="' + assignmentId + '"]');
                                    var employeeName = $row.data('employee-name') || '';
                                    var itemCode = $row.data('item-code-display') || '-';
                                    var itemName = $row.data('item-name') || '';
                                    var itemDescription = $row.data('item-description') || '';
                                    var itemStatus = $row.data('item-status') || 'Working';
                                    var statusOptions = [
                                        'Working',
                                        'Not Working',
                                        'For Return',
                                        'For Donation',
                                        'For Disposal'
                                    ].map(function(status) {
                                        var selected = status === itemStatus ? ' selected' : '';
                                        return '<option value="' + escapeHtml(status) + '"' + selected + '>' + escapeHtml(status) + '</option>';
                                    }).join('');

                                    cardsHtml += '' +
                                        '<div class="col-12 mb-3">' +
                                            '<div class="card h-100 shadow-sm">' +
                                                '<div class="card-body">' +
                                                    '<input type="hidden" name="assigned_item_ids[]" value="' + escapeHtml(assignmentId) + '">' +
                                                    '<div class="form-group mb-3">' +
                                                        '<label class="font-weight-bold mb-1">Employee Name</label>' +
                                                        '<div>' + escapeHtml(employeeName) + '</div>' +
                                                    '</div>' +
                                                    '<div class="form-group mb-3">' +
                                                        '<label class="font-weight-bold mb-1">Item</label>' +
                                                        '<div>' + escapeHtml(itemCode) + ' - ' + escapeHtml(itemName) + '</div>' +
                                                    '</div>' +
                                                    '<div class="form-group">' +
                                                        '<label for="bulkReturnDescription_' + escapeHtml(assignmentId) + '">Description</label>' +
                                                        '<textarea class="form-control" id="bulkReturnDescription_' + escapeHtml(assignmentId) + '" name="descriptions[' + escapeHtml(assignmentId) + ']" rows="3">' + escapeHtml(itemDescription) + '</textarea>' +
                                                    '</div>' +
                                                    '<div class="form-group mb-0">' +
                                                        '<label for="bulkReturnStatus_' + escapeHtml(assignmentId) + '">Status</label>' +
                                                        '<select class="form-control bulk-return-status-input" id="bulkReturnStatus_' + escapeHtml(assignmentId) + '" name="statuses[' + escapeHtml(assignmentId) + ']" required>' +
                                                            '<option value="">Select status</option>' +
                                                            statusOptions +
                                                        '</select>' +
                                                    '</div>' +
                                                '</div>' +
                                            '</div>' +
                                        '</div>';
                                });

                                $('#multipleReturnReviewCards').html(cardsHtml);
                                $('#multipleReturnReviewCount').text($('#multipleReturnSelectedInputs input[name="assigned_item_ids[]"]').length);
                                $('#multipleReturnConfirmCount').text($('#multipleReturnSelectedInputs input[name="assigned_item_ids[]"]').length);
                            }

                            function buildMultipleReturnConfirmationSummary() {
                                var summaryHtml = '';

                                $('#multipleReturnReviewForm input[name="assigned_item_ids[]"]').each(function() {
                                    var assignmentId = String($(this).val());
                                    var $row = $('#multipleReturnsTableBody tr[data-assignment-id="' + assignmentId + '"]');
                                    var employeeName = $row.data('employee-name') || '';
                                    var itemCode = $row.data('item-code-display') || '-';
                                    var itemName = $row.data('item-name') || '';
                                    var description = $('#bulkReturnDescription_' + assignmentId).val() || '';
                                    var status = $('#bulkReturnStatus_' + assignmentId).val() || '';

                                    summaryHtml += '' +
                                        '<div class="card mb-3 shadow-sm">' +
                                            '<div class="card-body">' +
                                                '<div class="row">' +
                                                    '<div class="col-md-6 mb-2"><strong>Returned from:</strong> ' + escapeHtml(employeeName) + '</div>' +
                                                    '<div class="col-md-6 mb-2"><strong>Item code:</strong> ' + escapeHtml(itemCode) + '</div>' +
                                                    '<div class="col-md-6 mb-2"><strong>Name:</strong> ' + escapeHtml(itemName) + '</div>' +
                                                    '<div class="col-md-6 mb-2"><strong>Status:</strong> ' + escapeHtml(status) + '</div>' +
                                                    '<div class="col-12"><strong>Description:</strong> ' + escapeHtml(description || '-') + '</div>' +
                                                '</div>' +
                                            '</div>' +
                                        '</div>';
                                });

                                $('#multipleReturnConfirmSummary').html(summaryHtml);
                            }

                            function queueAssignment($row, sourceLabel) {
                                var assignmentId = String($row.data('assignment-id'));
                                var existingInput = $('#multipleReturnSelectedInputs input[name="assigned_item_ids[]"][value="' + assignmentId + '"]');
                                if (existingInput.length) {
                                    return false;
                                }

                                $('#multipleReturnSelectedInputs').append('<input type="hidden" name="assigned_item_ids[]" value="' + assignmentId + '">');
                                $row.addClass('table-success').attr('data-scanned', '1');
                                $row.find('.multi-return-status').html('<span class="badge badge-success">Queued (' + sourceLabel + ')</span>');
                                $row.find('.multi-return-checkbox').prop('checked', true);
                                refreshMultiReturnCount();
                                return true;
                            }

                            function unqueueAssignment($row) {
                                var assignmentId = String($row.data('assignment-id'));
                                $('#multipleReturnSelectedInputs input[name="assigned_item_ids[]"][value="' + assignmentId + '"]').remove();
                                $row.removeClass('table-success').attr('data-scanned', '0');
                                $row.find('.multi-return-status').html('<span class="badge badge-secondary">Pending Scan</span>');
                                $row.find('.multi-return-checkbox').prop('checked', false);
                                refreshMultiReturnCount();
                            }

                            function addScannedAssignmentByCode(rawCode) {
                                var code = normalizeMultiReturnCode(rawCode);
                                if (!code) {
                                    return;
                                }

                                if (!/^ITM[0-9A-Z-]+$/i.test(code)) {
                                    showNotify('Invalid item code format scanned.', 'warning');
                                    return;
                                }

                                var $row = $('#multipleReturnsTableBody tr[data-item-code="' + code + '"]');
                                if (!$row.length) {
                                    showNotify('Scanned code not found in active assigned items: ' + code, 'warning');
                                    return;
                                }

                                if (!queueAssignment($row, 'Scan')) {
                                    showNotify('Item already queued for return.', 'info');
                                    return;
                                }

                                $('#multipleReturnLastScan').text(code);
                                showNotify('Added to return queue: ' + code, 'success');
                            }

                            var multiReturnScanBuffer = '';
                            var multiReturnScanTimer = null;
                            function flushMultiReturnScanBuffer() {
                                if (multiReturnScanTimer) {
                                    clearTimeout(multiReturnScanTimer);
                                    multiReturnScanTimer = null;
                                }
                                var code = multiReturnScanBuffer;
                                multiReturnScanBuffer = '';
                                addScannedAssignmentByCode(code);
                            }

                            $(document).on('keydown', function(e) {
                                if (!$('#multipleReturnsModal').hasClass('show')) {
                                    return;
                                }

                                var isPrintable = e.key && e.key.length === 1;
                                var isTerminator = (e.key === 'Enter' || e.key === 'Tab');
                                var isBackspace = (e.key === 'Backspace');

                                if (!isPrintable && !isTerminator && !isBackspace) {
                                    return;
                                }

                                if (isTerminator) {
                                    if (multiReturnScanBuffer.length > 0) {
                                        e.preventDefault();
                                        flushMultiReturnScanBuffer();
                                    }
                                    return;
                                }

                                if (isBackspace) {
                                    multiReturnScanBuffer = multiReturnScanBuffer.slice(0, -1);
                                } else {
                                    multiReturnScanBuffer += e.key;
                                }

                                if (multiReturnScanTimer) {
                                    clearTimeout(multiReturnScanTimer);
                                }
                                multiReturnScanTimer = setTimeout(function() {
                                    flushMultiReturnScanBuffer();
                                }, 150);
                            });

                            $('#multipleReturnsModal').on('shown.bs.modal', function() {
                                multiReturnScanBuffer = '';
                            });

                            $(document).on('change', '.multi-return-checkbox', function() {
                                var $row = $(this).closest('tr');
                                if ($(this).is(':checked')) {
                                    queueAssignment($row, 'Check');
                                } else {
                                    unqueueAssignment($row);
                                }
                            });

                            $('#selectAllMultipleReturns').on('change', function() {
                                var checked = $(this).is(':checked');
                                $('.multi-return-checkbox').each(function() {
                                    $(this).prop('checked', checked).trigger('change');
                                });
                            });

                            $('#multipleReturnsModal').on('hidden.bs.modal', function() {
                                multiReturnScanBuffer = '';
                                if (multiReturnScanTimer) {
                                    clearTimeout(multiReturnScanTimer);
                                    multiReturnScanTimer = null;
                                }
                            });

                            $('#multipleReturnsForm').on('submit', function(e) {
                                e.preventDefault();

                                if ($('#multipleReturnSelectedInputs input[name="assigned_item_ids[]"]').length === 0) {
                                    showNotify('Scan at least one assigned item to return.', 'warning');
                                    return false;
                                }

                                buildMultipleReturnReviewCards();
                                $('#multipleReturnsModal').modal('hide');
                                $('#multipleReturnReviewModal').modal('show');
                            });

                            $('#openMultipleReturnConfirmBtn').on('click', function() {
                                var hasInvalidStatus = false;

                                $('#multipleReturnReviewForm .bulk-return-status-input').each(function() {
                                    if (!$(this).val()) {
                                        hasInvalidStatus = true;
                                        $(this).focus();
                                        return false;
                                    }
                                });

                                if (hasInvalidStatus) {
                                    showNotify('Select a status for each item before continuing.', 'warning');
                                    return;
                                }

                                buildMultipleReturnConfirmationSummary();
                                $('#multipleReturnReviewModal').modal('hide');
                                $('#multipleReturnConfirmModal').modal('show');
                            });

                            $('#backToMultipleReturnSelectionBtn').on('click', function() {
                                $('#multipleReturnReviewModal').modal('hide');
                                $('#multipleReturnsModal').modal('show');
                            });

                            $('#cancelMultipleReturnConfirmBtn').on('click', function() {
                                $('#multipleReturnConfirmModal').modal('hide');
                                $('#multipleReturnReviewModal').modal('show');
                            });

                            $('#confirmMultipleReturnBtn').on('click', function() {
                                $('#multipleReturnConfirmModal').modal('hide');
                                $('#multipleReturnReviewForm')[0].submit();
                            });

                            $('#multipleReturnReviewModal').on('hidden.bs.modal', function() {
                                if (!$('#multipleReturnConfirmModal').hasClass('show')) {
                                    $('#multipleReturnReviewCards').empty();
                                    $('#multipleReturnReviewCount').text('0');
                                    $('#multipleReturnConfirmCount').text('0');
                                    $('#multipleReturnConfirmSummary').empty();
                                }
                            });

                            $('#multipleReturnConfirmModal').on('hidden.bs.modal', function() {
                                if (!$('#multipleReturnReviewModal').hasClass('show')) {
                                    $('#multipleReturnReviewCards').empty();
                                    $('#multipleReturnReviewCount').text('0');
                                    $('#multipleReturnConfirmCount').text('0');
                                    $('#multipleReturnConfirmSummary').empty();
                                }
                            });
                        });

                        // Multiple Borrow Returns Logic
                        $(function() {

                        function escapeHtmlBorrow(value) {
                            return $('<div>').text(value || '').html();
                        }

                        function refreshMultiBorrowReturnCount() {
                            var selected = $('#multipleBorrowReturnSelectedInputs input[name="borrowed_item_ids[]"]').length;
                            $('#multipleBorrowReturnSelectedCount').text(selected);
                        }

                        function buildMultipleBorrowReturnReviewCards() {
                            var cardsHtml = '';

                            $('#multipleBorrowReturnSelectedInputs input[name="borrowed_item_ids[]"]').each(function() {
                                var borrowedId = String($(this).val());
                                var $row = $('#multipleBorrowReturnsTableBody tr[data-borrowed-id="' + borrowedId + '"]');
                                var employeeName = $row.data('employee-name') || '';
                                var itemCode = $row.data('item-code-display') || '-';
                                var itemName = $row.data('item-name') || '';
                                var itemDescription = $row.data('item-description') || '';
                                var itemStatus = $row.data('item-status') || 'Working';
                                var statusOptions = [
                                    'Working',
                                    'Not Working',
                                    'For Return',
                                    'For Donation',
                                    'For Disposal'
                                ].map(function(status) {
                                    var selected = status === itemStatus ? ' selected' : '';
                                    return '<option value="' + escapeHtmlBorrow(status) + '"' + selected + '>' + escapeHtmlBorrow(status) + '</option>';
                                }).join('');

                                cardsHtml += '' +
                                    '<div class="col-12 mb-3">' +
                                        '<div class="card h-100 shadow-sm">' +
                                            '<div class="card-body">' +
                                                '<input type="hidden" name="borrowed_item_ids[]" value="' + escapeHtmlBorrow(borrowedId) + '">' +
                                                '<div class="form-group mb-3">' +
                                                    '<label class="font-weight-bold mb-1">Employee Name</label>' +
                                                    '<div>' + escapeHtmlBorrow(employeeName) + '</div>' +
                                                '</div>' +
                                                '<div class="form-group mb-3">' +
                                                    '<label class="font-weight-bold mb-1">Item</label>' +
                                                    '<div>' + escapeHtmlBorrow(itemCode) + ' - ' + escapeHtmlBorrow(itemName) + '</div>' +
                                                '</div>' +
                                                '<div class="form-group">' +
                                                    '<label for="bulkBorrowReturnDescription_' + escapeHtmlBorrow(borrowedId) + '">Description</label>' +
                                                    '<textarea class="form-control" id="bulkBorrowReturnDescription_' + escapeHtmlBorrow(borrowedId) + '" name="descriptions[' + escapeHtmlBorrow(borrowedId) + ']" rows="3">' + escapeHtmlBorrow(itemDescription) + '</textarea>' +
                                                '</div>' +
                                                '<div class="form-group mb-0">' +
                                                    '<label for="bulkBorrowReturnStatus_' + escapeHtmlBorrow(borrowedId) + '">Status</label>' +
                                                    '<select class="form-control bulk-borrow-return-status-input" id="bulkBorrowReturnStatus_' + escapeHtmlBorrow(borrowedId) + '" name="statuses[' + escapeHtmlBorrow(borrowedId) + ']" required>' +
                                                        '<option value="">Select status</option>' +
                                                        statusOptions +
                                                    '</select>' +
                                                '</div>' +
                                            '</div>' +
                                        '</div>' +
                                    '</div>';
                            });

                            $('#multipleBorrowReturnReviewCards').html(cardsHtml);
                            $('#multipleBorrowReturnReviewCount').text($('#multipleBorrowReturnSelectedInputs input[name="borrowed_item_ids[]"]').length);
                            $('#multipleBorrowReturnConfirmCount').text($('#multipleBorrowReturnSelectedInputs input[name="borrowed_item_ids[]"]').length);
                        }

                        function buildMultipleBorrowReturnConfirmationSummary() {
                            var summaryHtml = '';

                            $('#multipleBorrowReturnReviewForm input[name="borrowed_item_ids[]"]').each(function() {
                                var borrowedId = String($(this).val());
                                var $row = $('#multipleBorrowReturnsTableBody tr[data-borrowed-id="' + borrowedId + '"]');
                                var employeeName = $row.data('employee-name') || '';
                                var itemCode = $row.data('item-code-display') || '-';
                                var itemName = $row.data('item-name') || '';
                                var description = $('#bulkBorrowReturnDescription_' + borrowedId).val() || '';
                                var status = $('#bulkBorrowReturnStatus_' + borrowedId).val() || '';

                                summaryHtml += '' +
                                    '<div class="card mb-3 shadow-sm">' +
                                        '<div class="card-body">' +
                                            '<div class="row">' +
                                                '<div class="col-md-6 mb-2"><strong>Returned from:</strong> ' + escapeHtmlBorrow(employeeName) + '</div>' +
                                                '<div class="col-md-6 mb-2"><strong>Item code:</strong> ' + escapeHtmlBorrow(itemCode) + '</div>' +
                                                '<div class="col-md-6 mb-2"><strong>Name:</strong> ' + escapeHtmlBorrow(itemName) + '</div>' +
                                                '<div class="col-md-6 mb-2"><strong>Status:</strong> ' + escapeHtmlBorrow(status) + '</div>' +
                                                '<div class="col-12"><strong>Description:</strong> ' + escapeHtmlBorrow(description || '-') + '</div>' +
                                            '</div>' +
                                        '</div>' +
                                    '</div>';
                            });

                            $('#multipleBorrowReturnConfirmSummary').html(summaryHtml);
                        }

                        function queueBorrowedItem($row, sourceLabel) {
                            var borrowedId = String($row.data('borrowed-id'));
                            var existingInput = $('#multipleBorrowReturnSelectedInputs input[name="borrowed_item_ids[]"][value="' + borrowedId + '"]');
                            if (existingInput.length) {
                                return false;
                            }

                            $('#multipleBorrowReturnSelectedInputs').append('<input type="hidden" name="borrowed_item_ids[]" value="' + borrowedId + '">');
                            $row.addClass('table-success').attr('data-scanned', '1');
                            $row.find('.multi-borrow-return-status').html('<span class="badge badge-success">Queued (' + sourceLabel + ')</span>');
                            $row.find('.multi-borrow-return-checkbox').prop('checked', true);
                            refreshMultiBorrowReturnCount();
                            return true;
                        }

                        function unqueueBorrowedItem($row) {
                            var borrowedId = String($row.data('borrowed-id'));
                            $('#multipleBorrowReturnSelectedInputs input[name="borrowed_item_ids[]"][value="' + borrowedId + '"]').remove();
                            $row.removeClass('table-success').attr('data-scanned', '0');
                            $row.find('.multi-borrow-return-status').html('<span class="badge badge-secondary">Pending Scan</span>');
                            $row.find('.multi-borrow-return-checkbox').prop('checked', false);
                            refreshMultiBorrowReturnCount();
                        }

                        function normalizeMultiBorrowReturnCode(rawCode) {
                            return (rawCode || '').replace(/[\r\n\t]/g, '').trim().toUpperCase();
                        }

                        function addScannedBorrowedItemByCode(rawCode) {
                            var code = normalizeMultiBorrowReturnCode(rawCode);
                            if (!code) {
                                return;
                            }

                            if (!/^ITM[0-9A-Z-]+$/i.test(code)) {
                                showNotify('Invalid item code format scanned.', 'warning');
                                return;
                            }

                            var $row = $('#multipleBorrowReturnsTableBody tr[data-item-code="' + code + '"]');
                            if (!$row.length) {
                                showNotify('Scanned code not found in active borrowed items: ' + code, 'warning');
                                return;
                            }

                            if (!queueBorrowedItem($row, 'Scan')) {
                                showNotify('Item already queued for return.', 'info');
                                return;
                            }

                            $('#multipleBorrowReturnLastScan').text(code);
                            showNotify('Added to return queue: ' + code, 'success');
                        }

                        var multiBorrowReturnScanBuffer = '';
                        var multiBorrowReturnScanTimer = null;
                        function flushMultiBorrowReturnScanBuffer() {
                            if (multiBorrowReturnScanTimer) {
                                clearTimeout(multiBorrowReturnScanTimer);
                                multiBorrowReturnScanTimer = null;
                            }
                            var code = multiBorrowReturnScanBuffer;
                            multiBorrowReturnScanBuffer = '';
                            addScannedBorrowedItemByCode(code);
                        }

                        $(document).on('keydown', function(e) {
                            if (!$('#multipleBorrowReturnsModal').hasClass('show')) {
                                return;
                            }

                            var isPrintable = e.key && e.key.length === 1;
                            var isTerminator = (e.key === 'Enter' || e.key === 'Tab');
                            var isBackspace = (e.key === 'Backspace');

                            if (!isPrintable && !isTerminator && !isBackspace) {
                                return;
                            }

                            if (isTerminator) {
                                if (multiBorrowReturnScanBuffer.length > 0) {
                                    e.preventDefault();
                                    flushMultiBorrowReturnScanBuffer();
                                }
                                return;
                            }

                            if (isBackspace) {
                                multiBorrowReturnScanBuffer = multiBorrowReturnScanBuffer.slice(0, -1);
                                scannerKeyTimestamps = scannerKeyTimestamps.slice(0, -1);
                                clearScannerBufferTimer();
                                scannerBufferTimer = setTimeout(function() {
                                    flushMultiBorrowReturnScanBuffer();
                                }, scannerBurstTimeout);
                                return;
                            }

                            scannerKeyBuffer += e.key;
                            scannerKeyTimestamps.push(Date.now());
                            clearScannerBufferTimer();
                            scannerBufferTimer = setTimeout(function() {
                                flushMultiBorrowReturnScanBuffer();
                            }, scannerBurstTimeout);
                        });

                        $('#multipleBorrowReturnsModal').on('shown.bs.modal', function() {
                            multiBorrowReturnScanBuffer = '';
                        });

                        $(document).on('change', '.multi-borrow-return-checkbox', function() {
                            var $row = $(this).closest('tr');
                            if ($(this).is(':checked')) {
                                queueBorrowedItem($row, 'Check');
                            } else {
                                unqueueBorrowedItem($row);
                            }
                        });

                        $('#selectAllMultipleBorrowReturns').on('change', function() {
                            var checked = $(this).is(':checked');
                            $('.multi-borrow-return-checkbox').each(function() {
                                $(this).prop('checked', checked).trigger('change');
                            });
                        });

                        $('#multipleBorrowReturnsModal').on('hidden.bs.modal', function() {
                            multiBorrowReturnScanBuffer = '';
                            if (multiBorrowReturnScanTimer) {
                                clearTimeout(multiBorrowReturnScanTimer);
                                multiBorrowReturnScanTimer = null;
                            }
                        });

                        $('#multipleBorrowReturnsForm').on('submit', function(e) {
                            e.preventDefault();

                            if ($('#multipleBorrowReturnSelectedInputs input[name="borrowed_item_ids[]"]').length === 0) {
                                showNotify('Scan at least one borrowed item to return.', 'warning');
                                return false;
                            }

                            buildMultipleBorrowReturnReviewCards();
                            $('#multipleBorrowReturnsModal').modal('hide');
                            $('#multipleBorrowReturnReviewModal').modal('show');
                        });

                        $('#openMultipleBorrowReturnConfirmBtn').on('click', function() {
                            var hasInvalidStatus = false;

                            $('#multipleBorrowReturnReviewForm .bulk-borrow-return-status-input').each(function() {
                                if (!$(this).val()) {
                                    hasInvalidStatus = true;
                                    $(this).focus();
                                    return false;
                                }
                            });

                            if (hasInvalidStatus) {
                                showNotify('Select a status for each item before continuing.', 'warning');
                                return;
                            }

                            buildMultipleBorrowReturnConfirmationSummary();
                            $('#multipleBorrowReturnReviewModal').modal('hide');
                            $('#multipleBorrowReturnConfirmModal').modal('show');
                        });

                        $('#backToMultipleBorrowReturnSelectionBtn').on('click', function() {
                            $('#multipleBorrowReturnReviewModal').modal('hide');
                            $('#multipleBorrowReturnsModal').modal('show');
                        });

                        $('#cancelMultipleBorrowReturnConfirmBtn').on('click', function() {
                            $('#multipleBorrowReturnConfirmModal').modal('hide');
                            $('#multipleBorrowReturnReviewModal').modal('show');
                        });

                        $('#confirmMultipleBorrowReturnBtn').on('click', function() {
                            $('#multipleBorrowReturnConfirmModal').modal('hide');
                            $('#multipleBorrowReturnReviewForm')[0].submit();
                        });

                        $('#multipleBorrowReturnReviewModal').on('hidden.bs.modal', function() {
                            if (!$('#multipleBorrowReturnConfirmModal').hasClass('show')) {
                                $('#multipleBorrowReturnReviewCards').empty();
                                $('#multipleBorrowReturnReviewCount').text('0');
                                $('#multipleBorrowReturnConfirmCount').text('0');
                                $('#multipleBorrowReturnConfirmSummary').empty();
                            }
                        });

                        $('#multipleBorrowReturnConfirmModal').on('hidden.bs.modal', function() {
                            if (!$('#multipleBorrowReturnReviewModal').hasClass('show')) {
                                $('#multipleBorrowReturnReviewCards').empty();
                                $('#multipleBorrowReturnReviewCount').text('0');
                                $('#multipleBorrowReturnConfirmCount').text('0');
                                $('#multipleBorrowReturnConfirmSummary').empty();
                            }
                        });

                        }); // end Multiple Borrow Returns Logic
                        
                        // QR Scanner Logic (New)
                        const qrReaderElement = document.getElementById('qr-reader');
                        const startScannerBtn = document.getElementById('start-qr-scanner');
                        const usbScannerBtn = document.getElementById('usb-scanner-btn');
                        const qrReaderOptions = document.getElementById('qr-reader-options');
                        const qrAssignmentView = document.getElementById('qr-assignment-view');
                        const scanModeIndicator = document.getElementById('scan-mode-indicator');
                        const scanInstructionText = document.getElementById('scan-instruction-text');
                        let html5QrCode;
                        let activeScanSource = null;
                        let scannerKeyBuffer = '';
                        let scannerKeyTimestamps = [];
                        let scannerBufferTimer = null;
                        var lastScanMap = {};
                        var scanCooldown = 5000; // ms cooldown per scanned code
                        const scannerBurstTimeout = 120;
                        const scannerMinLength = 6;
                        const scannerMaxAvgInterval = 70;
                        const scannerMaxDuration = 650;

                        function normalizeScannedText(text) {
                            return (text || '').replace(/[\r\n\t]/g, '').trim();
                        }

                        function clearScannerBufferTimer() {
                            if (scannerBufferTimer) {
                                clearTimeout(scannerBufferTimer);
                                scannerBufferTimer = null;
                            }
                        }

                        function flushScannerKeyBuffer(source) {
                            clearScannerBufferTimer();
                            const value = normalizeScannedText(scannerKeyBuffer);
                            const timestamps = scannerKeyTimestamps.slice();
                            scannerKeyBuffer = '';
                            scannerKeyTimestamps = [];
                            if (!value) {
                                return;
                            }

                            const hasPrefix = /^(ITEM|EMPLOYEE):/i.test(value);
                            const duration = timestamps.length > 1 ? (timestamps[timestamps.length - 1] - timestamps[0]) : 0;
                            const avgInterval = timestamps.length > 1 ? (duration / (timestamps.length - 1)) : 0;
                            const likelyScannerBySpeed = value.length >= scannerMinLength && avgInterval > 0 && avgInterval <= scannerMaxAvgInterval;
                            const likelyScannerByDuration = value.length >= scannerMinLength && duration <= scannerMaxDuration;
                            const likelyScannerByPrefix = hasPrefix && (avgInterval <= 110 || duration <= 900);

                            if (!(likelyScannerBySpeed || likelyScannerByDuration || likelyScannerByPrefix)) {
                                return;
                            }

                            processScannedCode(value, { source: source || 'usb-buffer' });
                        }

                        function stopCameraScannerIfRunning() {
                            if (html5QrCode && html5QrCode.isScanning) {
                                html5QrCode.stop().catch(err => console.error("Error stopping scanner:", err));
                            }
                        }

                        function initializeScannerAssignmentView() {
                            qrReaderOptions.style.display = 'none';
                            qrAssignmentView.style.display = 'block';

                            if (!$('#qr_assign_user_id').data('select2')) {
                                $('#qr_assign_user_id').select2({
                                    placeholder: "Select an employee",
                                    allowClear: true,
                                    dropdownParent: $('#qrScannerModal')
                                });
                            }
                        }

                        function setScanMode(mode) {
                            activeScanSource = mode;

                            if (mode === 'usb') {
                                scanModeIndicator.textContent = 'Scan Mode: USB Barcode Scanner (waiting for scan)';
                                scanInstructionText.textContent = '';
                                qrReaderElement.style.display = 'none';
                                stopCameraScannerIfRunning();
                                scannerKeyBuffer = '';
                                scannerKeyTimestamps = [];
                                clearScannerBufferTimer();
                                showNotify('USB mode selected. If your scanner is connected, scan an employee or item barcode.', 'info');
                                setTimeout(function() {
                                    const modal = document.getElementById('qrScannerModal');
                                    if (modal) {
                                        modal.focus();
                                    }
                                }, 100);
                            } else {
                                scanModeIndicator.textContent = 'Scan Mode: Camera';
                                scanInstructionText.textContent = 'Point your camera at a QR code or barcode.';
                                qrReaderElement.style.display = 'block';
                                scannerKeyBuffer = '';
                                scannerKeyTimestamps = [];
                                clearScannerBufferTimer();
                            }
                        }

                        function addItemToTable(item) {
                            const itemId = item.id.toString();

                            // Block non-borrowable items (consumable=2) and consumable items (consumable=1) when borrowing
                            if (qrScanContext === 'borrow' && (parseInt(item.consumable) === 2 || parseInt(item.consumable) === 1)) {
                                showNotify('Consumable and Requestable Items cannot be borrowed.', 'danger');
                                return;
                            }
                            // Block non-assignable items (consumable=0 or consumable=1) when assigning
                            if (qrScanContext === 'assign' && parseInt(item.consumable) !== 2) {
                                showNotify('Consumable and Non-Consumable items cannot be assigned.', 'danger');
                                return;
                            }

                            // Check if item is working
                            if (item.status !== 'Working') {
                                showNotify('Cannot assign/borrow item: ' + item.name + ' (' + (item.item_code || item.id) + ') — status: ' + item.status, 'warning');
                                return;
                            }

                            if (qrScanContext === 'assign' && (item.description || '').toLowerCase().indexOf('not working') !== -1) {
                                showNotify('Cannot assign item: ' + item.name + ' is marked as not working.', 'warning');
                                return;
                            }

                            if (scannedItems.includes(itemId)) {
                                showNotify('Item "' + item.name + '" has already been scanned.', 'warning');
                                console.warn(`Item with ID ${itemId} already scanned.`);
                                return;
                            }

                            // Check if the item is already assigned to an employee
                            var existingAssignment = mrAssignedItems.find(function(a) {
                                return a.item_id == item.id && !a.return_date;
                            });
                            if (existingAssignment && existingAssignment.user) {
                                var empName = existingAssignment.user.name || 'Unknown';
                                var code = item.item_code || item.id;
                                showNotify('"' + code + ' - ' + item.name + '" is already assigned to ' + empName + '.', 'warning');
                                return;
                            }

                            scannedItems.push(itemId);
                            const tableBody = $('#scanned-items-table-body');
                            const newRow = `
                                <tr id="scanned-item-${itemId}">
                                    <td>${item.item_code || item.id}</td>
                                    <td>${item.name}</td>
                                    <td>${item.description || '-'}</td>
                                    <td><button type="button" class="btn btn-danger btn-sm" onclick="removeScannedItem('${itemId}')">&times;</button></td>
                                </tr>
                            `;
                            tableBody.append(newRow);
                            $('#scanned-items-placeholder').hide();

                            if (activeScanSource === 'usb') {
                                const actionLabel = qrScanContext === 'borrow' ? 'borrowing' : 'assignment';
                                const itemLabel = scannedItems.length === 1 ? 'item' : 'items';
                                showNotify(scannedItems.length + ' ' + itemLabel + ' queued for ' + actionLabel + '.', 'info');
                            } else {
                                showNotify('Added: ' + item.name, 'success');
                            }
                        }

                        function processScannedCode(decodedText, decodedResult) {
                            decodedText = normalizeScannedText(decodedText);
                            if (!decodedText) {
                                return;
                            }

                            var now = Date.now();
                            if (lastScanMap[decodedText] && (now - lastScanMap[decodedText]) < scanCooldown) {
                                return; // ignore repeated scans within cooldown
                            }
                            lastScanMap[decodedText] = now;

                            console.log(`Scan result: ${decodedText}`, decodedResult);

                            if (navigator.vibrate) {
                                navigator.vibrate(100);
                            }

                            const parts = decodedText.split(':');

                            // Handle TYPE:ID format (likely from QR codes)
                            if (parts.length === 2) {
                                const type = parts[0].toUpperCase();
                                const id = parts[1];

                                if (type === 'EMPLOYEE') {
                                    $('#qr_assign_user_id').val(id).trigger('change');
                                    showNotify('Employee selected.', 'info');
                                    return;
                                } else if (type === 'ITEM') {
                                    const item = allItemsForQR.find(i => i.id == id);
                                    if (item) {
                                        addItemToTable(item);
                                    } else {
                                        var assigned = mrAssignedItems.find(function(a) { return a.item && a.item.id == id && !a.return_date; });
                                        if (assigned && assigned.item && assigned.user) {
                                            var code = assigned.item.item_code || id;
                                            showNotify('"' + code + ' - ' + assigned.item.name + '" is already assigned to ' + (assigned.user.name || (assigned.user.fname + ' ' + assigned.user.lname)) + '.', 'warning');
                                        } else {
                                            showNotify('Item with ID "' + id + '" not found.', 'danger');
                                        }
                                        console.warn(`Item with ID ${id} not found in scannable items.`);
                                    }
                                    return;
                                }
                            }

                            // If not TYPE:ID, assume it's a raw item_code (from linear barcode)
                            const item = allItemsForQR.find(i => i.item_code == decodedText);
                            if (item) {
                                addItemToTable(item);
                            } else {
                                var assigned = mrAssignedItems.find(function(a) { return a.item && a.item.item_code == decodedText && !a.return_date; });
                                if (assigned && assigned.item && assigned.user) {
                                    showNotify('"' + decodedText + ' - ' + assigned.item.name + '" is already assigned to ' + (assigned.user.name || (assigned.user.fname + ' ' + assigned.user.lname)) + '.', 'warning');
                                } else {
                                    showNotify('Item with code "' + decodedText + '" not found.', 'danger');
                                }
                                console.warn(`Item with code "${decodedText}" not found in scannable items.`);
                            }
                        }

                        function onScanSuccess(decodedText, decodedResult) {
                            processScannedCode(decodedText, decodedResult);
                        }

                        function removeScannedItem(itemId) {
                            scannedItems = scannedItems.filter(id => id !== itemId);
                            $(`#scanned-item-${itemId}`).remove();
                            if (scannedItems.length === 0) {
                                $('#scanned-items-placeholder').show();
                            }
                        }

                        // Set context when QR button is clicked
                        $('.qr-open-btn').on('click', function() {
                            qrScanContext = $(this).data('context') || 'assign';
                        });

                        $('#qrScannerModal').on('show.bs.modal', function() {
                            scannedItems = [];
                            lastScanMap = {};
                            scannerKeyBuffer = '';
                            scannerKeyTimestamps = [];
                            clearScannerBufferTimer();
                            $('#scanned-items-table-body').empty();
                            $('#scanned-items-placeholder').show();
                            $('#qr_assign_user_id').val('').trigger('change');
                            qrReaderOptions.style.display = 'block';
                            qrAssignmentView.style.display = 'none';
                            $('#mobile-qr-view').hide();
                            $('#mobile-qr-code').empty();

                            // Update modal title and button text based on context
                            if (qrScanContext === 'borrow') {
                                $('#qrScannerModalLabel').text('Barcode Scanner - Borrow');
                                $('#qr-assign-btn').text('Borrow Items');
                            } else {
                                $('#qrScannerModalLabel').text('Barcode Scanner - Assign');
                                $('#qr-assign-btn').text('Assign Items');
                            }

                            if (!html5QrCode) {
                                html5QrCode = new Html5Qrcode("qr-reader");
                            }
                        });

                        // Mobile scanner button click - generate QR code
                        document.getElementById('mobile-scanner').addEventListener('click', function() {
                            stopCameraScannerIfRunning();
                            qrReaderOptions.style.display = 'none';
                            $('#mobile-qr-view').show();
                            $('#mobile-qr-loading').show();
                            $('#mobile-qr-content').hide();
                            $('#mobile-qr-code').empty();

                            $.ajax({
                                url: '{{ route("mobile.scanner.create") }}',
                                method: 'GET',
                                data: { context: qrScanContext },
                                success: function(res) {
                                    $('#mobile-qr-loading').hide();
                                    $('#mobile-qr-content').show();
                                    // Use backend-provided scanner URL (set APP_URL to an HTTPS endpoint for mobile camera access).
                                    let url = res.url;
                                    new QRCode(document.getElementById('mobile-qr-code'), {
                                        text: url,
                                        width: 256,
                                        height: 256,
                                        colorDark: '#000000',
                                        colorLight: '#ffffff',
                                        correctLevel: QRCode.CorrectLevel.M
                                    });
                                },
                                error: function() {
                                    $('#mobile-qr-loading').hide();
                                    showNotify('Failed to generate mobile scanner link.', 'danger');
                                    qrReaderOptions.style.display = 'block';
                                    $('#mobile-qr-view').hide();
                                }
                            });
                        });

                        // Mobile QR back button
                        $('#mobile-qr-back').on('click', function() {
                            $('#mobile-qr-view').hide();
                            $('#mobile-qr-code').empty();
                            qrReaderOptions.style.display = 'block';
                        });

                        if (startScannerBtn) {
                            startScannerBtn.addEventListener('click', function() {
                                initializeScannerAssignmentView();
                                setScanMode('camera');

                                const config = {
                                    fps: 10, 
                                    qrbox: { width: 250, height: 250 },
                                    formatsToSupport: [
                                        Html5QrcodeSupportedFormats.QR_CODE,
                                        Html5QrcodeSupportedFormats.CODE_128,
                                        Html5QrcodeSupportedFormats.EAN_13,
                                        Html5QrcodeSupportedFormats.UPC_A
                                    ]
                                };

                                html5QrCode.start(
                                    { facingMode: "environment" },
                                    config,
                                    onScanSuccess
                                ).catch(err => showNotify("Unable to start QR scanner. Please ensure you've granted camera permissions.", 'danger'));
                            });
                        }

                        usbScannerBtn.addEventListener('click', function() {
                            initializeScannerAssignmentView();
                            setScanMode('usb');
                        });

                        $(document).on('keydown', function(e) {
                            if (!$('#qrScannerModal').hasClass('show') || activeScanSource !== 'usb') {
                                return;
                            }

                            const isPrintable = e.key && e.key.length === 1;
                            const isTerminator = (e.key === 'Enter' || e.key === 'Tab');
                            const isBackspace = (e.key === 'Backspace');

                            if (!isPrintable && !isTerminator && !isBackspace) {
                                return;
                            }

                            if (isTerminator) {
                                if (scannerKeyBuffer.length > 0) {
                                    e.preventDefault();
                                    flushScannerKeyBuffer('usb-global-terminator');
                                }
                                return;
                            }

                            if (isBackspace) {
                                scannerKeyBuffer = scannerKeyBuffer.slice(0, -1);
                                scannerKeyTimestamps = scannerKeyTimestamps.slice(0, -1);
                                clearScannerBufferTimer();
                                scannerBufferTimer = setTimeout(function() {
                                    flushScannerKeyBuffer('usb-global-timeout');
                                }, scannerBurstTimeout);
                                return;
                            }

                            scannerKeyBuffer += e.key;
                            scannerKeyTimestamps.push(Date.now());
                            clearScannerBufferTimer();
                            scannerBufferTimer = setTimeout(function() {
                                flushScannerKeyBuffer('usb-global-timeout');
                            }, scannerBurstTimeout);
                        });

                        $('#qr-assign-btn').on('click', function() {
                            const userId = $('#qr_assign_user_id').val();
                            const employeeName = $('#qr_assign_user_id option:selected').text();
                            if (!userId) {
                                showNotify('Please select an employee.', 'warning');
                                return;
                            }
                            if (scannedItems.length === 0) {
                                showNotify('Please scan at least one item.', 'warning');
                                return;
                            }

                            if (qrScanContext === 'borrow') {
                                // Borrow flow
                                const borrowPromises = scannedItems.map(itemId => {
                                    const item = allItemsForQR.find(i => i.id == itemId);
                                    const formData = new FormData();
                                    formData.append('_token', '{{ csrf_token() }}');
                                    formData.append('user_id', userId);
                                    formData.append('item_name', item ? item.name : '');
                                    formData.append('item_brand', item ? (item.brand || '') : '');
                                    formData.append('quantity', 1);
                                    return fetch('{{ route("items.borrow") }}', { method: 'POST', body: formData }).then(async response => {
                                        const data = await response.json().catch(() => ({}));
                                        return { ok: response.ok, data: data, item: item };
                                    });
                                });

                                Promise.all(borrowPromises)
                                    .then(results => {
                                        const allOk = results.every(res => res.ok);
                                        if (allOk) {
                                            // Show notification for each borrowed item
                                            results.forEach(result => {
                                                if (result.item) {
                                                    const itemCode = result.item.item_code || 'N/A';
                                                    const itemName = result.item.name || 'Unknown';
                                                    const itemDesc = result.item.description || 'N/A';
                                                    const message = `<strong>${itemCode}</strong> - ${itemName}<br/>${itemDesc}<br/>Borrowed to: <strong>${employeeName}</strong>`;
                                                    showNotify(message, 'success');
                                                }
                                            });
                                            $('#qrScannerModal').modal('hide');
                                            reloadWithActiveTab(1200);
                                        } else {
                                            showNotify('An error occurred. Some items may not have been borrowed.', 'danger');
                                        }
                                    })
                                    .catch(error => {
                                        console.error('Borrow error:', error);
                                        showNotify('A critical error occurred. Please check the console.', 'danger');
                                    });
                            } else {
                                // Assign flow
                                const assignPromises = scannedItems.map(itemId => {
                                    const item = allItemsForQR.find(i => i.id == itemId);
                                    const formData = new FormData();
                                    formData.append('_token', '{{ csrf_token() }}');
                                    formData.append('user_id', userId);
                                    formData.append('item_id[]', itemId);
                                    return fetch('{{ route("items.assign.store") }}', {
                                        method: 'POST',
                                        body: formData,
                                        headers: {
                                            'Accept': 'application/json',
                                            'X-Requested-With': 'XMLHttpRequest'
                                        }
                                    }).then(async response => {
                                        const data = await response.json().catch(() => ({}));
                                        return { ok: response.ok, data: data, item: item };
                                    });
                                });

                                Promise.all(assignPromises)
                                    .then(results => {
                                        const allOk = results.every(result => result.ok && result.data && result.data.success);
                                        if (allOk) {
                                            // Show notification for each assigned item
                                            results.forEach(result => {
                                                if (result.item) {
                                                    const itemCode = result.item.item_code || 'N/A';
                                                    const itemName = result.item.name || 'Unknown';
                                                    const itemDesc = result.item.description || 'N/A';
                                                    const message = `<strong>${itemCode}</strong> - ${itemName}<br/>${itemDesc}<br/>Assigned to: <strong>${employeeName}</strong>`;
                                                    showNotify(message, 'success');
                                                }
                                            });
                                            $('#qrScannerModal').modal('hide');
                                            reloadWithActiveTab(1200);
                                        } else {
                                            const messages = results
                                                .filter(result => !result.ok || !result.data || !result.data.success)
                                                .map(result => result.data && (result.data.message || result.data.error))
                                                .filter(Boolean);
                                            showNotify(messages[0] || 'An error occurred. Some items may not have been assigned.', 'danger');
                                        }
                                    })
                                    .catch(error => {
                                        console.error('Assignment error:', error);
                                        showNotify('A critical error occurred. Please check the console.', 'danger');
                                    });
                            }
                        });

                        $('#qrScannerModal').on('hidden.bs.modal', function() {
                            stopCameraScannerIfRunning();
                            scannerKeyBuffer = '';
                            scannerKeyTimestamps = [];
                            clearScannerBufferTimer();
                        });

                        // History Pagination
                        let currentHistoryPage = 1;
                        let totalHistoryPages = 1;
                        let currentHistoryPageGroup = 0; // Track which group of 8 pages we're showing
                        const PAGES_PER_GROUP = 8;

                        function loadHistoryPage(page) {
                            const historyType = $('#history_type').val() || 'all';
                            const employeeId = $('#history_employee').val() || '';
                            const month = $('#history_month').val() || '';
                            const year = $('#history_year').val() || '';

                            $.ajax({
                                url: '{{ route("items.history_pagination") }}',
                                method: 'GET',
                                data: {
                                    page: page,
                                    history_type: historyType,
                                    history_employee: employeeId,
                                    history_month: month,
                                    history_year: year,
                                },
                                success: function(response) {
                                    currentHistoryPage = response.page;
                                    totalHistoryPages = response.totalPages;
                                    
                                    const tbody = $('#history-table-body');
                                    tbody.empty();

                                    if (response.items.length === 0) {
                                        tbody.html('<tr><td colspan="7" class="text-center">No history found.</td></tr>');
                                    } else {
                                        response.items.forEach(function(item) {
                                            let returnDateText = 'Not Returned';
                                            if (item.return_date && item.next_user) {
                                                returnDateText = 'Transferred to ' + item.next_user + ' on ' + item.return_date;
                                            } else if (item.return_date) {
                                                returnDateText = item.return_date;
                                            }

                                            const row = `
                                                <tr>
                                                    <td>${item.item_code}</td>
                                                    <td>${item.item_name}</td>
                                                    <td>${item.brand}</td>
                                                    <td>${item.employee_name}</td>
                                                    <td>${item.quantity}</td>
                                                    <td>${item.date}</td>
                                                    <td>${returnDateText}</td>
                                                </tr>
                                            `;
                                            tbody.append(row);
                                        });
                                    }

                                    updateHistoryPaginationUI();
                                },
                                error: function() {
                                    showNotify('Failed to load history items.', 'danger');
                                }
                            });
                        }

                        function updateHistoryPaginationUI() {
                            const container = $('#history-pagination-container');
                            const pageNumbersContainer = $('#history-page-numbers-container');

                            if (totalHistoryPages <= 1) {
                                container.hide();
                                return;
                            }

                            container.show();
                            pageNumbersContainer.empty();

                            // Calculate page group range
                            const startPage = currentHistoryPageGroup * PAGES_PER_GROUP + 1;
                            const endPage = Math.min(startPage + PAGES_PER_GROUP - 1, totalHistoryPages);

                            // Create page number buttons (8 at a time)
                            for (let i = startPage; i <= endPage; i++) {
                                const li = $('<li class="page-item" style="margin: 0;"></li>');
                                if (i === currentHistoryPage) {
                                    li.addClass('active');
                                    li.append(`<span class="page-link" style="border-radius: 0;">${i}</span>`);
                                } else {
                                    li.append(`<a class="page-link" href="#" data-page="${i}" style="border-radius: 0;">${i}</a>`);
                                }
                                pageNumbersContainer.append(li);
                            }

                            // Update prev/next buttons
                            const prevBtn = $('#history-prev-page-btn');
                            const nextBtn = $('#history-next-page-btn');

                            prevBtn.toggleClass('disabled', currentHistoryPage === 1);
                            nextBtn.toggleClass('disabled', currentHistoryPage === totalHistoryPages);

                            // Attach click handlers for page numbers
                            pageNumbersContainer.find('a[data-page]').on('click', function(e) {
                                e.preventDefault();
                                const page = $(this).data('page');
                                loadHistoryPage(page);
                                $('html, body').animate({ scrollTop: $('#history').offset().top - 300 }, 500);
                            });

                            // Previous button handler
                            prevBtn.find('a').off('click').on('click', function(e) {
                                e.preventDefault();
                                if (currentHistoryPage > 1) {
                                    loadHistoryPage(currentHistoryPage - 1);
                                    $('html, body').animate({ scrollTop: $('#history').offset().top - 300 }, 500);
                                }
                            });

                            // Next button handler
                            nextBtn.find('a').off('click').on('click', function(e) {
                                e.preventDefault();
                                if (currentHistoryPage < totalHistoryPages) {
                                    loadHistoryPage(currentHistoryPage + 1);
                                    $('html, body').animate({ scrollTop: $('#history').offset().top - 300 }, 500);
                                }
                            });

                            // Update page group if needed
                            const newPageGroup = Math.floor((currentHistoryPage - 1) / PAGES_PER_GROUP);
                            if (newPageGroup !== currentHistoryPageGroup) {
                                currentHistoryPageGroup = newPageGroup;
                                updateHistoryPaginationUI();
                            }
                        }

                        // Load first page when page loads or filters change
                        $(document).ready(function() {
                            loadHistoryPage(1);
                        });

                        // Reload history when filters change
                        $('#history_type, #history_employee, #history_month, #history_year').on('change', function() {
                            currentHistoryPage = 1;
                            currentHistoryPageGroup = 0;
                            loadHistoryPage(1);
                        });

                        $('#historyFilterForm').on('submit', function(e) {
                            e.preventDefault();
                            currentHistoryPage = 1;
                            currentHistoryPageGroup = 0;
                            loadHistoryPage(1);
                        });
                    </script>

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

    <!-- Transfer Modal -->
    <div class="modal fade" id="transferModal" tabindex="-1" role="dialog" aria-labelledby="transferModalLabel" aria-hidden="true">
        <div class="modal-dialog" role="document">
            <div class="modal-content">
                <div class="modal-header" style="background-color: #6420AA; color: white;">
                    <h5 class="modal-title" id="transferModalLabel">Transfer Item</h5>
                    <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                        <span aria-hidden="true">&times;</span>
                    </button>
                </div>
                <form id="transferForm" method="POST">
                    @csrf
                    @method('PATCH')
                    <div class="modal-body">
                        <div class="form-group">
                            <label for="transfer_user_id">Select Employee to Transfer To</label>
                            <select name="user_id" id="transfer_user_id" class="form-control select2" required style="width: 100%;">
                                <option value="">Select an employee</option>
                                @foreach($employees as $employee)
                                    @if($employee->is_approved > 0)
                                        <option value="{{ $employee->id }}">{{ $employee->fname }} {{ $employee->lname }}</option>
                                    @endif
                                @endforeach
                            </select>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancel</button>
                        <button type="submit" class="btn btn-primary">Transfer</button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <!-- Multiple Returns Modal -->
    <div class="modal fade" id="multipleReturnsModal" tabindex="-1" role="dialog" aria-labelledby="multipleReturnsModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-xl" role="document">
            <div class="modal-content">
                <div class="modal-header" style="background-color: #6420AA; color: white;">
                    <h5 class="modal-title" id="multipleReturnsModalLabel">Multiple Returns</h5>
                    <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                        <span aria-hidden="true">&times;</span>
                    </button>
                </div>
                <form id="multipleReturnsForm" action="{{ route('items.returnAssignedMultiple') }}" method="POST">
                    @csrf
                    <div class="modal-body">
                        <div class="alert alert-info py-2">
                            Scan item code(s) to queue returns. Manual checking is disabled.
                            <span class="ml-2">Last scan: <strong id="multipleReturnLastScan">-</strong></span>
                            <span class="ml-3">Queued: <strong id="multipleReturnSelectedCount">0</strong></span>
                        </div>
                        <div id="multipleReturnSelectedInputs"></div>
                        <div class="table-responsive">
                            <table class="table table-bordered table-hover table-striped full-width-table">
                                <thead class="thead-light">
                                    <tr>
                                        <th style="width: 56px;" class="text-center">
                                            <input type="checkbox" id="selectAllMultipleReturns">
                                        </th>
                                        <th>Item Code</th>
                                        <th>Item Name</th>
                                        <th>Description</th>
                                        <th>Employee Name</th>
                                        <th>Assigned Date</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody id="multipleReturnsTableBody">
                                    @php $activeAssigned = ($assignedItems ?? collect())->whereNull('return_date'); @endphp
                                    @forelse ($activeAssigned as $assignment)
                                    <tr data-assignment-id="{{ $assignment->id }}" data-item-code="{{ strtoupper($assignment->item->item_code ?? '') }}" data-item-code-display="{{ $assignment->item->item_code ?? '-' }}" data-item-name="{{ $assignment->item->name }}" data-item-description="{{ $assignment->item->description ?? '' }}" data-item-status="{{ $assignment->item->status ?? 'Working' }}" data-employee-name="{{ $assignment->user->fname }} {{ $assignment->user->lname }}" data-scanned="0">
                                        <td class="text-center align-middle">
                                            <input type="checkbox" class="multi-return-checkbox">
                                        </td>
                                        <td>{{ $assignment->item->item_code ?? '-' }}</td>
                                        <td>{{ $assignment->item->name }}</td>
                                        <td>{{ $assignment->item->description }}</td>
                                        <td>{{ $assignment->user->fname }} {{ $assignment->user->lname }}</td>
                                        <td>{{ $assignment->assign_date->format('Y-m-d') }}</td>
                                        <td class="multi-return-status"><span class="badge badge-secondary">Pending Scan</span></td>
                                    </tr>
                                    @empty
                                    <tr>
                                        <td colspan="7" class="text-center">No active assigned items available for return.</td>
                                    </tr>
                                    @endforelse
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-dismiss="modal">Close</button>
                        <button type="submit" class="btn btn-success">Return Selected Items</button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <div class="modal fade" id="multipleReturnReviewModal" tabindex="-1" role="dialog" aria-labelledby="multipleReturnReviewModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-xl modal-dialog-scrollable" role="document">
            <div class="modal-content">
                <form id="multipleReturnReviewForm" action="{{ route('items.returnAssignedMultiple') }}" method="POST">
                    @csrf
                    <div class="modal-header">
                        <h5 class="modal-title" id="multipleReturnReviewModalLabel">For Return</h5>
                        <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                            <span aria-hidden="true">&times;</span>
                        </button>
                    </div>
                    <div class="modal-body" style="max-height: 70vh; overflow-y: auto;">
                        <div class="alert alert-info py-2">
                            Review the queued items before continuing.
                            <span class="ml-3">Queued: <strong id="multipleReturnReviewCount">0</strong></span>
                        </div>
                        <div class="row" id="multipleReturnReviewCards"></div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" id="backToMultipleReturnSelectionBtn">Back</button>
                        <button type="button" class="btn btn-success" id="openMultipleReturnConfirmBtn">Continue</button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <div class="modal fade" id="multipleReturnConfirmModal" tabindex="-1" role="dialog" aria-labelledby="multipleReturnConfirmModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-scrollable" role="document">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="multipleReturnConfirmModalLabel">For Return</h5>
                    <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                        <span aria-hidden="true">&times;</span>
                    </button>
                </div>
                <div class="modal-body">
                    <p class="mb-3">Summary of <strong id="multipleReturnConfirmCount">0</strong> selected item(s) for return.</p>
                    <div id="multipleReturnConfirmSummary"></div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" id="cancelMultipleReturnConfirmBtn">Cancel</button>
                    <button type="button" class="btn btn-success" id="confirmMultipleReturnBtn">Confirm Return</button>
                </div>
            </div>
        </div>
    </div>

    <!-- Multiple Borrow Returns Modal -->
    <div class="modal fade" id="multipleBorrowReturnsModal" tabindex="-1" role="dialog" aria-labelledby="multipleBorrowReturnsModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-xl" role="document">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="multipleBorrowReturnsModalLabel">Multiple Returns (Non-Consumable Items)</h5>
                    <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                        <span aria-hidden="true">&times;</span>
                    </button>
                </div>
                <form id="multipleBorrowReturnsForm" action="{{ route('items.returnBorrowedMultiple') }}" method="POST">
                    @csrf
                    <div class="modal-body">
                        <div class="alert alert-info py-2">
                            Scan item code(s) to queue returns. Manual checking is disabled.
                            <span class="ml-2">Last scan: <strong id="multipleBorrowReturnLastScan">-</strong></span>
                            <span class="ml-3">Queued: <strong id="multipleBorrowReturnSelectedCount">0</strong></span>
                        </div>
                        <div id="multipleBorrowReturnSelectedInputs"></div>
                        <div class="table-responsive">
                            <table class="table table-bordered table-hover table-striped full-width-table">
                                <thead class="thead-light">
                                    <tr>
                                        <th style="width: 56px;" class="text-center">
                                            <input type="checkbox" id="selectAllMultipleBorrowReturns">
                                        </th>
                                        <th>Item Code</th>
                                        <th>Item Name</th>
                                        <th>Description</th>
                                        <th>Employee Name</th>
                                        <th>Borrow Date</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody id="multipleBorrowReturnsTableBody">
                                    @php $activeBorrowedNonConsumable = ($borrowedItems ?? collect())->whereNull('return_date')->filter(function($b) { return isset($b->item) && isset($b->item->consumable) && (int)$b->item->consumable === 0; }); @endphp
                                    @forelse ($activeBorrowedNonConsumable as $borrowedItem)
                                    <tr data-borrowed-id="{{ $borrowedItem->id }}" data-item-code="{{ strtoupper($borrowedItem->item->item_code ?? '') }}" data-item-code-display="{{ $borrowedItem->item->item_code ?? '-' }}" data-item-name="{{ $borrowedItem->item->name }}" data-item-description="{{ $borrowedItem->item->description ?? '' }}" data-item-status="{{ $borrowedItem->item->status ?? 'Working' }}" data-employee-name="{{ $borrowedItem->user->fname }} {{ $borrowedItem->user->lname }}" data-scanned="0">
                                        <td class="text-center align-middle">
                                            <input type="checkbox" class="multi-borrow-return-checkbox">
                                        </td>
                                        <td>{{ $borrowedItem->item->item_code ?? '-' }}</td>
                                        <td>{{ $borrowedItem->item->name }}</td>
                                        <td>{{ $borrowedItem->item->description }}</td>
                                        <td>{{ $borrowedItem->user->fname }} {{ $borrowedItem->user->lname }}</td>
                                        <td>{{ $borrowedItem->borrow_date->format('Y-m-d') }}</td>
                                        <td class="multi-borrow-return-status"><span class="badge badge-secondary">Pending Scan</span></td>
                                    </tr>
                                    @empty
                                    <tr>
                                        <td colspan="7" class="text-center">No active non-consumable borrowed items available for return.</td>
                                    </tr>
                                    @endforelse
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-dismiss="modal">Close</button>
                        <button type="submit" class="btn btn-success">Return Selected Items</button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <div class="modal fade" id="multipleBorrowReturnReviewModal" tabindex="-1" role="dialog" aria-labelledby="multipleBorrowReturnReviewModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-xl modal-dialog-scrollable" role="document">
            <div class="modal-content">
                <form id="multipleBorrowReturnReviewForm" action="{{ route('items.returnBorrowedMultiple') }}" method="POST">
                    @csrf
                    <div class="modal-header">
                        <h5 class="modal-title" id="multipleBorrowReturnReviewModalLabel">For Return</h5>
                        <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                            <span aria-hidden="true">&times;</span>
                        </button>
                    </div>
                    <div class="modal-body" style="max-height: 70vh; overflow-y: auto;">
                        <div class="alert alert-info py-2">
                            Review the queued items before continuing.
                            <span class="ml-3">Queued: <strong id="multipleBorrowReturnReviewCount">0</strong></span>
                        </div>
                        <div class="row" id="multipleBorrowReturnReviewCards"></div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" id="backToMultipleBorrowReturnSelectionBtn">Back</button>
                        <button type="button" class="btn btn-success" id="openMultipleBorrowReturnConfirmBtn">Continue</button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <div class="modal fade" id="multipleBorrowReturnConfirmModal" tabindex="-1" role="dialog" aria-labelledby="multipleBorrowReturnConfirmModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-scrollable" role="document">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="multipleBorrowReturnConfirmModalLabel">For Return</h5>
                    <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                        <span aria-hidden="true">&times;</span>
                    </button>
                </div>
                <div class="modal-body">
                    <p class="mb-3">Summary of <strong id="multipleBorrowReturnConfirmCount">0</strong> selected item(s) for return.</p>
                    <div id="multipleBorrowReturnConfirmSummary"></div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" id="cancelMultipleBorrowReturnConfirmBtn">Cancel</button>
                    <button type="button" class="btn btn-success" id="confirmMultipleBorrowReturnBtn">Confirm Return</button>
                </div>
            </div>
        </div>
    </div>

</body>

</html>
