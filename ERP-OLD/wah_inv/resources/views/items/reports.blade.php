<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Stock Reports 📊 | WAHIS</title>
    <link rel="icon" href="{{ asset('TAAS.png') }}" type="image/x-icon">
    <link href="https://maxcdn.bootstrapcdn.com/bootstrap/4.5.2/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        :root {
            --primary-color: #6420AA;
            --secondary-color: #9B6AD6;
            --bg-color: #f4f6f9;
            --card-bg: #ffffff;
            --text-color: #333;
            --text-muted: #6c757d;
        }

        body {
            background-color: var(--bg-color);
            font-family: 'Poppins', sans-serif;
            color: var(--text-color);
        }

        .navbar {
            height: 60px;
        }

        .sidebar {
            position: fixed;
            top: 60px;
            left: 0;
            width: 220px;
            height: calc(100vh - 60px); /* Full height minus navbar */
            background-color: var(--primary-color);
            padding: 20px 8px 20px 20px;
            overflow-y: auto;
            z-index: 1000;
        }
        .sidebar img {
            width: 100%;
        }
        .sidebar a {
            color: white;
            font-size: 18px;
            margin-bottom: 2px;
            display: block;
            padding: 5px 3px 5px 6px;
            text-decoration: none;
            transition: background 0.3s, padding-left 0.3s;
            border-radius: 8px;
        }
        .sidebar a:hover {
            background-color: rgba(255, 255, 255, 0.1);
            padding-left: 10px;
        }
        .main-content {
            margin: 80px 20px 20px 230px;
        }

        /* Modern Card Styles */
        .card {
            background-color: var(--card-bg);
            border: none;
            border-radius: 16px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
            margin-bottom: 24px;
            transition: transform 0.3s ease, box-shadow 0.3s ease;
            overflow: hidden;
        }
        .card:hover {
            transform: translateY(-5px);
            box-shadow: 0 15px 35px rgba(0, 0, 0, 0.1);
        }
        .card-header {
            background-color: #fff;
            border-bottom: 1px solid rgba(0,0,0,0.05);
            padding: 20px 25px;
            font-weight: 700;
            color: var(--primary-color);
            font-size: 1.1rem;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        .card-body {
            padding: 25px;
        }

        /* Chart Container */
        .chart-container {
            position: relative;
            height: 350px;
            width: 100%;
            display: flex;
            justify-content: center;
            align-items: center;
        }

        /* Modern Table Styles */
        .table-responsive {
            border-radius: 12px;
        }
        .table thead th {
            border-top: none;
            border-bottom: none;
            background-color: rgba(100, 32, 170, 0.05);
            color: var(--primary-color);
            font-weight: 600;
            text-transform: uppercase;
            font-size: 0.8rem;
            letter-spacing: 0.5px;
            padding: 15px 20px;
            position: sticky;
            top: 0;
            background-color: #F7F4FB; 
            z-index: 1;
        }
        .table tbody td {
            padding: 15px 20px;
            vertical-align: middle;
            border-top: 1px solid #f4f4f4;
            color: #555;
            font-size: 0.9rem;
        }
        .table-hover tbody tr:hover {
            background-color: rgba(100, 32, 170, 0.02);
        }

        /* Inputs */
        .form-control {
            border-radius: 50px;
            border: 1px solid #e0e0e0;
            padding: 10px 20px;
            background-color: #f8f9fa;
            font-size: 0.9rem;
            transition: all 0.3s;
        }
        .form-control:focus {
            background-color: #fff;
            border-color: var(--secondary-color);
            box-shadow: 0 0 0 3px rgba(100, 32, 170, 0.1);
        }

        /* Scrollbar */
        .table-responsive::-webkit-scrollbar {
            width: 6px;
            height: 6px;
        }
        .table-responsive::-webkit-scrollbar-track {
            background: #f1f1f1;
            border-radius: 4px;
        }
        .table-responsive::-webkit-scrollbar-thumb {
            background: #d1d1d1;
            border-radius: 4px;
        }
        .table-responsive::-webkit-scrollbar-thumb:hover {
            background: #b0b0b0;
        }

        /* Utilities */
        .clickable {
            cursor: pointer;
        }
        .badge-soft {
            background-color: rgba(100, 32, 170, 0.1);
            color: var(--primary-color);
            padding: 5px 10px;
            border-radius: 6px;
            font-weight: 500;
            font-size: 0.8rem;
        }
        .text-primary-custom {
            color: var(--primary-color) !important;
        }

        #itemsByCategoryTable {
            width: 100% !important;
        }

        @media (max-width: 768px) {
            .main-content {
                margin: 80px 10px 20px 10px;
            }
            .sidebar {
                display: none; 
            }
        }
    </style>
</head>
<body>
    <x-app-layout>
        @include('components.sidebar')

        <div class="main-content">
            <div class="row">
                <div class="col-lg-12">
                    <div class="card">
                        <div class="card-header">
                            <span>Total Consumptions by Category</span>
                            <a href="{{ route('year_to_date.export') }}" class="btn btn-outline-primary btn-sm ml-2">YearToDate Report</a>
                        </div>
                        <div class="card-body">
                            <div class="row align-items-center">
                                <div class="col-md-4">
                                    <div class="chart-container"><canvas id="categoryStockChart"></canvas></div>
                                </div>
                                <div class="col-md-8">
                                    <h5 id="items-table-title" class="mb-3 text-primary-custom">Items by Category</h5>
                                    <div class="mb-3 d-flex justify-content-between align-items-center">
                                        <input type="text" id="itemsTableSearch" class="form-control form-control-sm mr-2" style="flex: 1;" placeholder="Search items in selected category...">
                                        <button class="btn btn-sm btn-success shadow-sm text-nowrap" onclick="exportTableToCSV('items_by_category.csv')">
                                            Export to Excel
                                        </button>
                                    </div>
                                    <div class="table-responsive" style="max-height: 280px; overflow-y: auto;">
                                        <table class="table table-hover mb-0" id="itemsByCategoryTable">
                                            <thead>
                                                <tr>
                                                    <th>Item Name</th>
                                                    <th class="text-center">Consumption {{ $lastYear }}</th>
                                                    <th class="text-center">Consumption {{ $currentYear }}</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <!-- Data will be populated by JavaScript -->
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="row mt-4">
                <!-- Employee Requests Table -->
                <div class="col-lg-6">
                    <div class="card">
                        <div class="card-header"><span>Employee Requests ({{$currentYear}})</span></div>
                        <div class="card-body p-0">
                            <div class="p-3">
                                <input type="text" id="employeeTableSearch" class="form-control" placeholder="Search employees...">
                            </div>
                            <div class="table-responsive" style="max-height: 400px; overflow-y: auto;">
                                <table class="table table-hover mb-0" id="employeeRequestsTable">
                                    <thead>
                                        <tr>
                                            <th>Employee Name</th>
                                            <th class="text-center">Approved Request</th>
                                            <th class="text-center">Rejected Request</th>
                                            <th class="text-center">Total Requests</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        @forelse($employeeRequests as $employee)
                                            <tr>
                                                <td class="font-weight-500 clickable" onclick="openEmployeeModal({{ $employee->id }}, 'approved')">{{ $employee->fname }} {{ $employee->lname }}</td>
                                                <td class="text-center">
                                                    <span class="badge badge-success clickable" onclick="openEmployeeModal({{ $employee->id }}, 'approved')">{{ $employee->approved_requests_count ?? 0 }}</span>
                                                </td>
                                                <td class="text-center">
                                                    <span class="badge badge-danger clickable" onclick="openEmployeeModal({{ $employee->id }}, 'rejected')">{{ $employee->rejected_requests_count ?? 0 }}</span>
                                                </td>
                                                <td class="text-center">
                                                    <span class="badge badge-soft">{{ $employee->item_requests_count }}</span>
                                                </td>
                                            </tr>
                                        @empty
                                            <tr>
                                                <td colspan="4" class="text-center py-4 text-muted">No employee requests this year.</td>
                                            </tr>
                                        @endforelse
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Most Requested Approved Items Table -->
                <div class="col-lg-6">
                    <div class="card">
                        <div class="card-header">
                            <span>Most Requested Approved Items ({{$currentYear}})</span>
                        </div>
                        <div class="card-body p-0">
                            <div class="p-3 d-flex justify-content-between align-items-center">
                                <input type="text" id="approvedItemsSearch" class="form-control mr-2" style="flex: 1;" placeholder="Search items...">
                                <a href="{{ route('reports.export.requests') }}" class="btn btn-sm btn-success shadow-sm text-nowrap">
                                    Export to Excel
                                </a>
                            </div>
                            <div class="table-responsive" style="max-height: 400px; overflow-y: auto;">
                                <table class="table table-hover mb-0" id="approvedItemsTable">
                                    <thead>
                                        <tr>
                                            <th>Item Name</th>
                                            <th>Category</th>
                                            <th class="text-center">Total Approved Qty</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        @forelse($mostRequestedApproved as $req)
                                            <tr>
                                                <td class="font-weight-bold text-dark">{{ $req->item->name ?? 'Unknown Item' }} ({{ $req->item->unit ?? '-' }})</td>
                                                <td><span class="badge badge-soft">{{ $req->item->category ?? '-' }}</span></td>
                                                <td class="text-center text-primary-custom font-weight-bold">{{ $req->total_quantity }}</td>
                                            </tr>
                                        @empty
                                            <tr>
                                                <td colspan="3" class="text-center py-4 text-muted">No approved requests found.</td>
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

        <!-- Employee Details Modal -->
        <div class="modal fade" id="employeeDetailsModal" tabindex="-1" role="dialog" aria-hidden="true">
            <div class="modal-dialog modal-dialog-centered modal-lg" role="document">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Request Details: <span id="modalEmployeeName" class="text-primary-custom font-weight-bold"></span></h5>
                        <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                            <span aria-hidden="true">&times;</span>
                        </button>
                    </div>
                    <div class="modal-body">
                        <ul class="nav nav-tabs" id="requestTabs" role="tablist">
                            <li class="nav-item">
                                <a class="nav-link active" id="approved-tab" data-toggle="tab" href="#approvedRequests" role="tab">Approved Requests</a>
                            </li>
                            <li class="nav-item">
                                <a class="nav-link" id="rejected-tab" data-toggle="tab" href="#rejectedRequests" role="tab">Rejected Requests</a>
                            </li>
                        </ul>
                        <div class="tab-content mt-3">
                            <div class="tab-pane fade show active" id="approvedRequests" role="tabpanel">
                                <div class="table-responsive">
                                    <table class="table table-sm table-hover" id="modalApprovedTable">
                                        <thead>
                                            <tr><th>Item</th><th>Qty</th><th>Date</th></tr>
                                        </thead>
                                        <tbody></tbody>
                                    </table>
                                </div>
                                <div class="d-flex justify-content-center align-items-center mt-3" id="approvedPaginationControl" style="display: none; gap: 5px; flex-wrap: wrap;">
                                    <button class="btn btn-sm btn-outline-primary" id="approvedPrevBtn" onclick="previousPage('approved')">←</button>
                                    <div id="approvedPageNumbers" style="display: flex; gap: 3px;"></div>
                                    <button class="btn btn-sm btn-outline-primary" id="approvedNextBtn" onclick="nextPage('approved')">→</button>
                                </div>
                            </div>
                            <div class="tab-pane fade" id="rejectedRequests" role="tabpanel">
                                <div class="table-responsive">
                                    <table class="table table-sm table-hover" id="modalRejectedTable">
                                        <thead>
                                            <tr><th>Item</th><th>Qty</th><th>Date</th><th>Reason</th></tr>
                                        </thead>
                                        <tbody></tbody>
                                    </table>
                                </div>
                                <div class="d-flex justify-content-center align-items-center mt-3" id="rejectedPaginationControl" style="display: none; gap: 5px; flex-wrap: wrap;">
                                    <button class="btn btn-sm btn-outline-primary" id="rejectedPrevBtn" onclick="previousPage('rejected')">←</button>
                                    <div id="rejectedPageNumbers" style="display: flex; gap: 3px;"></div>
                                    <button class="btn btn-sm btn-outline-primary" id="rejectedNextBtn" onclick="nextPage('rejected')">→</button>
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

            const ctx = document.getElementById('categoryStockChart').getContext('2d');
            const stockByCategory = @json($stockByCategory);
            const allItems = @json($allItems);
            window.employeeData = @json($employeeRequests); // Make data available for modal

            // Filter to only categories where either year has consumption > 0
            const filteredStockByCategory = stockByCategory.filter(item => item.current_year_total > 0 || item.previous_year_total > 0);

            const baseColors = [
                '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40', '#C9CBCF', '#E7E9ED', '#76D7C4', '#FFB1C1'
            ];

            const labels = filteredStockByCategory.map(item => item.category);
            const currentYearData = filteredStockByCategory.map(item => item.current_year_total);
            const previousYearData = filteredStockByCategory.map(item => item.previous_year_total);

            const categoryStockChart = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: labels,
                    datasets: [
                        {
                            label: '{{ $currentYear }} Consumption',
                            data: currentYearData,
                            backgroundColor: baseColors.map((c, i) => baseColors[i % baseColors.length]),
                            borderColor: '#ffffff',
                            borderWidth: 2
                        },
                        {
                            label: '{{ $lastYear }} Consumption',
                            data: previousYearData,
                            backgroundColor: baseColors.map((c, i) => baseColors[i % baseColors.length] + '80'), // Add transparency
                            borderColor: '#ffffff',
                            borderWidth: 2
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom'
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    let datasetLabel = context.dataset.label || '';
                                    let value = context.raw;
                                    let category = context.chart.data.labels[context.dataIndex];
                                    return `${category} (${datasetLabel}): ${value} items`;
                                }
                            }
                        },
                        // Removed title from chart as it is in card header
                    },
                    onClick: (event, elements) => {
                        if (elements.length > 0) {
                            const chartElement = elements[0];
                            const category = labels[chartElement.index];
                            updateItemsTable(category);
                        }
                    }
                }
            });

            function updateItemsTable(category) {
                const tableBody = document.querySelector('#itemsByCategoryTable tbody');
                const tableTitle = document.getElementById('items-table-title');
                tableBody.innerHTML = '';
                tableTitle.textContent = `Items in '${category}'`;

                const filteredItems = allItems.filter(item => item.category === category && (item.consumption_current_year > 0 || item.consumption_last_year > 0));
                // Sort by current year consumption in descending order
                filteredItems.sort((a, b) => b.consumption_current_year - a.consumption_current_year);

                if (filteredItems.length > 0) {
                    filteredItems.forEach(item => {
                        const row = `
                            <tr>
                                <td class="font-weight-500">${item.name}</td>
                                <td class="text-center text-muted">${item.consumption_last_year}</td>
                                <td class="text-center font-weight-bold text-primary-custom">${item.consumption_current_year}</td>
                            </tr>
                        `;
                        tableBody.innerHTML += row;
                    });
                } else {
                    tableBody.innerHTML = '<tr><td colspan="3" class="text-center py-4 text-muted">No items found for this category.</td></tr>';
                }
            }

            function showAllItems() {
                const tableBody = document.querySelector('#itemsByCategoryTable tbody');
                const tableTitle = document.getElementById('items-table-title');
                tableBody.innerHTML = '';
                tableTitle.textContent = 'All Items';

                // Only show items with nonzero consumption for either year
                const filteredItems = allItems.filter(item => item.consumption_current_year > 0 || item.consumption_last_year > 0);
                // Sort items by current year consumption in descending order
                filteredItems.sort((a, b) => b.consumption_current_year - a.consumption_current_year);

                if (filteredItems.length > 0) {
                    filteredItems.forEach(item => {
                        const row = `
                            <tr>
                                <td class="font-weight-500">${item.name}</td>
                                <td class="text-center text-muted">${item.consumption_last_year}</td>
                                <td class="text-center font-weight-bold text-primary-custom">${item.consumption_current_year}</td>
                            </tr>
                        `;
                        tableBody.innerHTML += row;
                    });
                } else {
                    tableBody.innerHTML = '<tr><td colspan="3" class="text-center py-4 text-muted">No items found.</td></tr>';
                }
            }

            // Generic search function for tables
            function addTableSearch(inputId, tableId) {
                document.getElementById(inputId).addEventListener('keyup', function() {
                    const value = this.value.toLowerCase();
                    const rows = document.querySelectorAll(`#${tableId} tbody tr`);
                    
                    rows.forEach(row => {
                        const text = row.textContent.toLowerCase();
                        row.style.display = text.includes(value) ? '' : 'none';
                    });
                });
            }

            addTableSearch('itemsTableSearch', 'itemsByCategoryTable');
            addTableSearch('employeeTableSearch', 'employeeRequestsTable');
            addTableSearch('approvedItemsSearch', 'approvedItemsTable');

            // Load all items by default
            showAllItems();
        });

        function exportTableToCSV(filename) {
            var csv = [];
            var rows = document.querySelectorAll("#itemsByCategoryTable tr");
            
            for (var i = 0; i < rows.length; i++) {
                var row = [], cols = rows[i].querySelectorAll("td, th");
                
                for (var j = 0; j < cols.length; j++) 
                    row.push('"' + cols[j].innerText + '"');
                
                csv.push(row.join(","));        
            }

            var csvFile = new Blob([csv.join("\n")], {type: "text/csv"});
            var downloadLink = document.createElement("a");
            downloadLink.download = filename;
            downloadLink.href = window.URL.createObjectURL(csvFile);
            downloadLink.style.display = "none";
            document.body.appendChild(downloadLink);
            downloadLink.click();
        }

        const ITEMS_PER_PAGE = 10;
        let modalPaginationState = {
            approved: { currentPage: 1, totalPages: 1, data: [] },
            rejected: { currentPage: 1, totalPages: 1, data: [] }
        };

        function renderApprovedPage() {
            const state = modalPaginationState.approved;
            const startIdx = (state.currentPage - 1) * ITEMS_PER_PAGE;
            const endIdx = startIdx + ITEMS_PER_PAGE;
            const pageData = state.data.slice(startIdx, endIdx);
            
            const approvedBody = document.querySelector('#modalApprovedTable tbody');
            approvedBody.innerHTML = '';
            
            if (pageData.length > 0) {
                pageData.forEach(req => {
                    approvedBody.innerHTML += `
                        <tr>
                            <td>${req.item ? req.item.name : 'Unknown Item'}</td>
                            <td>${req.quantity}</td>
                            <td>${new Date(req.created_at).toLocaleDateString()}</td>
                        </tr>`;
                });
            } else {
                approvedBody.innerHTML = '<tr><td colspan="3" class="text-center text-muted">No approved requests.</td></tr>';
            }

            updatePaginationControls('approved');
        }

        function renderRejectedPage() {
            const state = modalPaginationState.rejected;
            const startIdx = (state.currentPage - 1) * ITEMS_PER_PAGE;
            const endIdx = startIdx + ITEMS_PER_PAGE;
            const pageData = state.data.slice(startIdx, endIdx);
            
            const rejectedBody = document.querySelector('#modalRejectedTable tbody');
            rejectedBody.innerHTML = '';
            
            if (pageData.length > 0) {
                pageData.forEach(req => {
                    rejectedBody.innerHTML += `
                        <tr>
                            <td>${req.item ? req.item.name : 'Unknown Item'}</td>
                            <td>${req.quantity}</td>
                            <td>${new Date(req.created_at).toLocaleDateString()}</td>
                            <td class="text-danger small">${req.reason || '-'}</td>
                        </tr>`;
                });
            } else {
                rejectedBody.innerHTML = '<tr><td colspan="4" class="text-center text-muted">No rejected requests.</td></tr>';
            }

            updatePaginationControls('rejected');
        }

        function updatePaginationControls(type) {
            const state = modalPaginationState[type];
            const paginationControl = document.getElementById(`${type}PaginationControl`);
            const pageNumbersContainer = document.getElementById(`${type}PageNumbers`);
            const prevBtn = document.getElementById(`${type}PrevBtn`);
            const nextBtn = document.getElementById(`${type}NextBtn`);

            if (state.totalPages > 1) {
                paginationControl.style.display = 'flex';
                
                // Generate page numbers
                pageNumbersContainer.innerHTML = '';
                for (let i = 1; i <= state.totalPages; i++) {
                    const btn = document.createElement('button');
                    btn.className = `btn btn-sm ${i === state.currentPage ? 'btn-primary' : 'btn-outline-primary'}`;
                    btn.textContent = i;
                    btn.onclick = () => goToPage(type, i);
                    pageNumbersContainer.appendChild(btn);
                }
                
                prevBtn.disabled = state.currentPage === 1;
                nextBtn.disabled = state.currentPage === state.totalPages;
            } else {
                paginationControl.style.display = 'none';
            }
        }

        window.goToPage = function(type, pageNum) {
            modalPaginationState[type].currentPage = pageNum;
            if (type === 'approved') renderApprovedPage();
            else renderRejectedPage();
        };

        window.nextPage = function(type) {
            const state = modalPaginationState[type];
            if (state.currentPage < state.totalPages) {
                state.currentPage++;
                if (type === 'approved') renderApprovedPage();
                else renderRejectedPage();
            }
        };

        window.previousPage = function(type) {
            const state = modalPaginationState[type];
            if (state.currentPage > 1) {
                state.currentPage--;
                if (type === 'approved') renderApprovedPage();
                else renderRejectedPage();
            }
        };

        // Function to open Employee Modal
        window.openEmployeeModal = function(employeeId, activeTab) {
            const employee = window.employeeData.find(e => e.id === employeeId);
            if (!employee) return;

            document.getElementById('modalEmployeeName').textContent = `${employee.fname} ${employee.lname}`;
            
            // Prepare approved requests data
            const approvedReqs = (employee.item_requests || []).filter(r => r.status === 'approved');
            modalPaginationState.approved = {
                currentPage: 1,
                totalPages: Math.ceil(approvedReqs.length / ITEMS_PER_PAGE) || 1,
                data: approvedReqs
            };
            
            // Prepare rejected requests data
            const rejectedReqs = (employee.item_requests || []).filter(r => r.status === 'rejected');
            modalPaginationState.rejected = {
                currentPage: 1,
                totalPages: Math.ceil(rejectedReqs.length / ITEMS_PER_PAGE) || 1,
                data: rejectedReqs
            };

            // Render initial pages
            renderApprovedPage();
            renderRejectedPage();

            // Show Modal and activate correct tab
            $('#employeeDetailsModal').modal('show');
            if (activeTab === 'approved') {
                $('#requestTabs a[href="#approvedRequests"]').tab('show');
            } else {
                $('#requestTabs a[href="#rejectedRequests"]').tab('show');
            }
        };
    </script>
</body>
</html>