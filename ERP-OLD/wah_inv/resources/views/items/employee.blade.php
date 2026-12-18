<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Employees 🧑‍💻 | WAHIS</title>
    <link rel="icon" href="{{ asset('TAAS.png') }}" type="image/x-icon">
    <link href="https://maxcdn.bootstrapcdn.com/bootstrap/4.5.2/css/bootstrap.min.css" rel="stylesheet">
</head>

<body>
    <x-app-layout>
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
                transition: transform 0.3s ease;
            }

            .rotate {
                transform: rotate(-90deg);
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

            .navbar{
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
                height: calc(100vh - 60px); /* Full height minus navbar */
                background-color: #6420AA;
                padding: 20px 20px 20px 20px;
                overflow-y: auto;
                z-index: 1000;
            }

            .sidebar img {
                width: 100%;
            }

            .sidebar a, .sidebar .dropbtn{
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

            /* Archive Button Animation */
            .archive-btn {
                width: 130px;
                height: 38px;
                cursor: pointer;
                display: flex;
                align-items: center;
                background: #e62222;
                border: none;
                border-radius: 5px;
                box-shadow: 1px 1px 3px rgba(0,0,0,0.15);
                overflow: hidden;
                position: relative;
                white-space: nowrap;
                flex-shrink: 0;
            }

            .archive-btn,
            .archive-btn span {
                transition: 200ms;
            }

            .archive-btn .text {
                transform: translateX(30px);
                color: white;
                font-weight: 700;
                font-size: 12px;
                line-height: 1;
            }

            .archive-btn .icon {
                position: absolute;
                border-left: 1px solid #c41b1b;
                transform: translateX(90px);
                height: 38px;
                width: 38px;
                display: flex;
                align-items: center;
                justify-content: center;
            }

            .archive-btn .icon svg {
                width: 15px;
                fill: #eee;
            }

            .delete-btn {
                width: 40px;
                height: 40px;
                border-radius: 50%;
                background-color: rgb(220, 53, 69);
                border: none;
                font-weight: 600;
                display: flex;
                align-items: center;
                justify-content: center;
                box-shadow: 0px 0px 20px rgba(0, 0, 0, 0.164);
                cursor: pointer;
                transition-duration: .3s;
                overflow: hidden;
                position: relative;
            }

            .svgIcon {
                width: 16px;
                transition-duration: .3s;
            }

            .svgIcon path {
                fill: white;
            }

            .archive-btn:hover {
                background: #ff3636;
            }

            .delete-btn:hover {
                width: 110px;
                border-radius: 50px;
                transition-duration: .3s;
                background-color: rgb(200, 40, 60);
                align-items: center;
            }

            .archive-btn:hover .text {
                color: transparent;
            }

            .archive-btn:hover .icon {
                width: 130px;
                border-left: none;
                transform: translateX(0);
            }

            .archive-btn:focus {
                outline: none;
            }

            .archive-btn:active .icon svg {
                transform: scale(0.8);
            }

            .delete-btn:hover .svgIcon {
                width: 40px;
                transition-duration: .3s;
                transform: translateY(60%);
            }

            .delete-btn::before {
                position: absolute;
                top: -20px;
                content: "Delete";
                color: white;
                transition-duration: .3s;
                font-size: 2px;
            }

            .delete-btn:hover::before {
                font-size: 13px;
                opacity: 1;
                transform: translateY(30px);
                transition-duration: .3s;
            }
        </style>

        <div class="container-fluid">
            <div class="row">
                <!-- Main -->
                <div class="main-content">
                    <div class="card">
                        <div class="card-header mt-2 position-relative">
                            <div style="position: absolute; left: 20px; top: 50%; transform: translateY(-50%);">
                                <a href="#" data-toggle="modal" data-target="#addRoleModal" style="color: #6420AA; font-weight: bold; text-decoration: none;">
                                    Manage Positions
                                </a>
                            </div>
                            <h3 class="text-center">Employee List</h3>
                            <div style="position: absolute; right: 20px; top: 50%; transform: translateY(-50%);">
                                @if($inactiveCount > 0)
                                <a href="{{ request('position') == 'inactive' ? route('employees.index') : route('employees.index', ['position' => 'inactive']) }}" style="color: #6420AA; font-weight: bold; text-decoration: none;">
                                    {{ request('position') == 'inactive' ? 'Show Active' : 'Show Inactive' }}
                                </a>
                                @endif
                            </div>
                        </div>
                        <div class="card-body">
                            @if(session('success'))
                            <div class="alert alert-success">
                                {{ session('success') }}
                            </div>
                            @endif
                            @if(session('error'))
                            <div class="alert alert-danger">
                                {{ session('error') }}
                            </div>
                            @endif
                            <table class="table table-bordered table-hover full-width-table mb-20" style="max-width:100%;">
                                <thead class="thead-light full-width-section">
                                    <tr>
                                        <th class="text-truncate">First Name</th>
                                        <th class="text-truncate">Last Name</th>
                                        <th class="text-truncate">Middle Name</th>
                                        <th class="text-truncate" style="width: 50px;">Suffix</th>
                                        <th class="text-truncate" style="width: 180px;">Email</th>
                                        <th class="text-truncate" colspan="2" style="width: 430px;">Position</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    @foreach ($employees as $employee)
                                    <tr>
                                        <td>{{ $employee->fname }}</td>
                                        <td>{{ $employee->lname }}</td>
                                        <td>{{ $employee->mname }}</td>
                                        <td style="width: 50px;">{{ $employee->suffix }}</td>
                                        <td style="width: 180px;">{{ $employee->email }}</td>
                                        <td class="text-muted text-center" style="width: 120px; font-size: 12px;">
                                            {{ ucfirst($employee->position) }}
                                            @if($employee->is_approved == 3)
                                                <br><span class="badge badge-warning" style="font-size: 10px;">Super Admin</span>
                                            @elseif($employee->is_approved == 2)
                                                <br><span class="badge badge-info" style="font-size: 10px;">Admin</span>
                                            @endif
                                        </td>
                                        <td class="text-left" style="width: 280px;">
                                            <div class="d-flex justify-content-start align-items-center" style="gap: 5px;">
                                                <x-toggle-position-button :employee="$employee" :positions="$positions" :firstTwoAdmins="$firstTwoAdmins" />
                                                @if($employee->is_approved != -1 && $employee->id != auth()->id())
                                                    @if($employee->is_approved == 3)
                                                        {{-- Super admins cannot be archived --}}
                                                    @elseif($employee->is_approved == 2 && auth()->user()->is_approved != 3)
                                                        {{-- Only super admins can archive regular admins --}}
                                                    @else
                                                        <button type="button" class="archive-btn" onclick="attemptArchive({{ $employee->id }}, '{{ $employee->fname . ' ' . $employee->lname }}', '{{ ucfirst($employee->position) }}')">
                                                            <span class="text">Archive</span>
                                                            <span class="icon">
                                                                <svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-9l-1 1H5v2h14V4z"></path></svg>
                                                            </span>
                                                        </button>
                                                    @endif
                                                @elseif($employee->is_approved == -1 && $employee->id != auth()->id())
                                                    <button type="button" class="delete-btn" onclick="confirmDelete('{{ route('employees.destroy', $employee->id) }}', {{ json_encode($employee->fname . ' ' . $employee->lname) }})">
                                                        <svg class="svgIcon" viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-9l-1 1H5v2h14V4z"></path></svg>
                                                    </button>
                                                @endif
                                            </div>
                                        </td>
                                    </tr>
                                    @endforeach
                                </tbody>
                            </table>
                        </div>
                    </div>

                    
                </div>

                <!-- Archive Confirmation Modal -->
                <div class="modal fade" id="archiveModal" tabindex="-1" role="dialog" aria-labelledby="archiveModalLabel" aria-hidden="true">
                    <div class="modal-dialog" role="document">
                        <div class="modal-content">
                            <div class="modal-header" style="background-color: #dc3545; color: white;">
                                <h5 class="modal-title" id="archiveModalLabel">Confirm Archive</h5>
                                <button type="button" class="close" data-dismiss="modal" aria-label="Close" style="color: white;">
                                    <span aria-hidden="true">&times;</span>
                                </button>
                            </div>
                            <div class="modal-body">
                                <p>Are you sure you want to archive the account for <strong id="archiveUserName"></strong>?</p>
                                <p class="text-muted"><small>This action will move the user to the inactive list.</small></p>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancel</button>
                                <form id="archiveForm" method="POST" action="">
                                    @csrf
                                    @method('PATCH')
                                    <button type="submit" class="btn btn-danger">Archive</button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Delete Confirmation Modal -->
                <div class="modal fade" id="deleteModal" tabindex="-1" role="dialog" aria-labelledby="deleteModalLabel" aria-hidden="true">
                    <div class="modal-dialog" role="document">
                        <div class="modal-content">
                            <div class="modal-header" style="background-color: #dc3545; color: white;">
                                <h5 class="modal-title" id="deleteModalLabel">Confirm Delete</h5>
                                <button type="button" class="close" data-dismiss="modal" aria-label="Close" style="color: white;">
                                    <span aria-hidden="true">&times;</span>
                                </button>
                            </div>
                            <div class="modal-body">
                                <p>Are you sure you want to permanently delete the account for <strong id="deleteUserName"></strong>?</p>
                                <p class="text-muted"><small>This action cannot be undone.</small></p>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancel</button>
                                <form id="deleteForm" method="POST" action="">
                                    @csrf
                                    @method('DELETE')
                                    <button type="submit" class="btn btn-danger">Delete</button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Archive Blocked Modal -->
                <div class="modal fade" id="archiveBlockedModal" tabindex="-1" role="dialog" aria-labelledby="archiveBlockedModalLabel" aria-hidden="true">
                    <div class="modal-dialog modal-lg" role="document">
                        <div class="modal-content">
                            <div class="modal-header" style="background-color: #dc3545; color: white;">
                                <h5 class="modal-title" id="archiveBlockedModalLabel">Cannot Archive User</h5>
                                <button type="button" class="close" data-dismiss="modal" aria-label="Close" style="color: white;">
                                    <span aria-hidden="true">&times;</span>
                                </button>
                            </div>
                            <div class="modal-body">
                                <p>This user has assigned or borrowed items. Please resolve these before archiving.</p>
                                <div id="archiveBlockedItems"></div>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" data-dismiss="modal">Close</button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Manage Roles Modal -->
                <div class="modal fade" id="addRoleModal" tabindex="-1" role="dialog" aria-labelledby="addRoleModalLabel" aria-hidden="true">
                    <div class="modal-dialog" role="document">
                        <div class="modal-content">
                            <div class="modal-header" style="background-color: #6420AA; color: white;">
                                <h5 class="modal-title" id="addRoleModalLabel">Manage Positions</h5>
                                <button type="button" class="close" data-dismiss="modal" aria-label="Close" style="color: white;">
                                    <span aria-hidden="true">&times;</span>
                                </button>
                            </div>
                            <div class="modal-body">
                                @php
                                    // Exclude system roles that should not be edited here
                                    $roles = \Spatie\Permission\Models\Role::select('id','name')
                                        ->whereNotIn('name', ['staff', 'admin'])
                                        ->orderBy('name')
                                        ->get();
                                @endphp

                                <div class="form-group">
                                    <label for="roleSelect">Select Position</label>
                                    <div style="display:flex; gap:8px; align-items:center;">
                                        <select id="roleSelect" class="form-control">
                                            <option value="">-- New / Select position --</option>
                                            @foreach($roles as $r)
                                                <option value="{{ $r->id }}" data-name="{{ $r->name }}">{{ ucfirst($r->name) }}</option>
                                            @endforeach
                                        </select>
                                        <button type="button" id="addNewRoleBtn" class="btn btn-outline-primary" title="Add new position">+</button>
                                    </div>
                                </div>

                                <div class="form-group">
                                    <label for="roleNameInput">Position Name</label>
                                    <input type="text" id="roleNameInput" class="form-control" placeholder="Enter position name">
                                </div>

                                <div class="d-flex" style="gap:8px;">
                                    <button type="button" id="saveRoleBtn" class="btn btn-primary" style="background-color: #6420AA; border-color: #6420AA;">Save</button>
                                    <button type="button" id="deleteRoleBtn" class="btn btn-danger" style="display:none;">Delete</button>
                                </div>

                                <input type="hidden" id="roleCsrfToken" value="{{ csrf_token() }}">
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </x-app-layout>
    <script src="https://code.jquery.com/jquery-3.5.1.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/@popperjs/core@2.9.2/dist/umd/popper.min.js"></script>
    <script src="https://maxcdn.bootstrapcdn.com/bootstrap/4.5.2/js/bootstrap.min.js"></script>
    <script>
        document.addEventListener('DOMContentLoaded', function() {
            var dropdowns = document.getElementsByClassName("dropdown");

            for (var i = 0; i < dropdowns.length; i++) {
                dropdowns[i].addEventListener('click', function(event) {
                    var dropdownContent = this.getElementsByClassName("dropdown-content")[0];
                    var arrow = this.getElementsByClassName("arrow-right")[0];
                    if (dropdownContent.classList.contains('show')) {
                        dropdownContent.classList.remove('show');
                        arrow.classList.remove('rotate');
                    } else {
                        var openDropdowns = document.getElementsByClassName("dropdown-content");
                        var allArrows = document.getElementsByClassName("arrow-right");
                        for (var j = 0; j < openDropdowns.length; j++) {
                            var openDropdown = openDropdowns[j];
                            if (openDropdown.classList.contains('show')) {
                                openDropdown.classList.remove('show');
                                allArrows[j].classList.remove('rotate');
                            }
                        }
                        dropdownContent.classList.add('show');
                        arrow.classList.add('rotate');
                    }
                    event.stopPropagation();
                });
            }
            window.onclick = function(event) {
                if (!event.target.matches('.dropbtn')) {
                    var dropdowns = document.getElementsByClassName("dropdown-content");
                    var arrows = document.getElementsByClassName("arrow-right");
                    for (var i = 0; i < dropdowns.length; i++) {
                        var openDropdown = dropdowns[i];
                        if (openDropdown.classList.contains('show')) {
                            openDropdown.classList.remove('show');
                            arrows[i].classList.remove('rotate');
                        }
                    }
                }
            }
        });

        /* Notification styles (same as dashboard) */
        const notificationStyle = document.createElement('style');
        notificationStyle.textContent = `
        .notification-container { position: fixed; top: 80px; right: 20px; z-index: 9999; max-width: 400px; }
        .notification { background: white; border-left: 4px solid #28a745; border-radius: 4px; padding: 16px; margin-bottom: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.15); animation: slideIn 0.3s ease; }
        .notification.success { border-left-color: #28a745; }
        .notification.error { border-left-color: #dc3545; }
        .notification-title { font-weight: 600; margin-bottom: 4px; color: #333; }
        .notification-text { font-size: 14px; color: #666; }
        @keyframes slideIn { from { transform: translateX(10px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes fadeOut { from { opacity: 1; } to { opacity: 0; } }
        `;
        document.head.appendChild(notificationStyle);

        let warningNotificationActive = false;

        function confirmArchive(url, name, isApproved) {
            // Super admins can archive anyone except other super admins
            // Regular admins can only archive staff
            var currentUserApproved = {{ auth()->user()->is_approved }};
            
            if (isApproved == 3) {
                showWarningNotification('Cannot Archive Super Admin', 'Super admins cannot archive each other.');
                return;
            }
            
            if (isApproved == 2 && currentUserApproved != 3) {
                showWarningNotification('Cannot Archive Admin', 'Only super admins can archive admin accounts.');
                return;
            }
            
            document.getElementById('archiveForm').action = url;
            document.getElementById('archiveUserName').textContent = name;
            $('#archiveModal').modal('show');
        }

        function confirmDelete(url, name) {
            document.getElementById('deleteForm').action = url;
            document.getElementById('deleteUserName').textContent = name;
            $('#deleteModal').modal('show');
        }

        function showWarningNotification(title, message) {
            // Check if a warning notification is already active
            if (warningNotificationActive) {
                return;
            }

            warningNotificationActive = true;
            
            const alertDiv = document.createElement('div');
            alertDiv.style.cssText = `
                position: fixed;
                top: 100px;
                right: 20px;
                z-index: 9999;
                min-width: 300px;
                background: white;
                border-left: 4px solid #ffc107;
                border-radius: 4px;
                padding: 16px;
                box-shadow: 0 2px 8px rgba(0,0,0,0.15);
                animation: slideIn 0.3s ease, fadeOut 0.5s ease 5.5s forwards;
            `;
            
            alertDiv.innerHTML = `
                <div style="display: flex; align-items: flex-start; gap: 12px;">
                    <svg style="margin-top: 2px; flex-shrink: 0;" xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="#856404" class="bi bi-exclamation-triangle" viewBox="0 0 16 16">
                        <path d="M7.938 2.016A.13.13 0 0 1 8.002 2a.13.13 0 0 1 .063.016.146.146 0 0 1 .054.057l6.857 11.667c.036.06.035.124.002.183a.163.163 0 0 1-.054.057.107.107 0 0 1-.066.01H1.146a.107.107 0 0 1-.066-.01.163.163 0 0 1-.054-.057.176.176 0 0 1 .002-.183L7.884 2.073a.147.147 0 0 1 .054-.057zm1.044-.45a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566z"/>
                        <path d="M7.002 12a1 1 0 1 1 2 0 1 1 0 0 1-2 0zM7.1 5.995a.905.905 0 1 1 1.8 0l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995z"/>
                    </svg>
                    <div style="flex: 1;">
                        <strong style="display: block; color: #856404; font-size: 14px;">${title}</strong>
                        <div style="color: #856404; font-size: 13px; margin-top: 4px;">${message}</div>
                    </div>
                </div>
            `;
            
            document.body.appendChild(alertDiv);
            
            // Reset flag and remove after animation completes
            setTimeout(() => {
                warningNotificationActive = false;
                alertDiv.remove();
            }, 6000);
        }
        // Manage Roles modal behavior
        document.addEventListener('DOMContentLoaded', function() {
            const roleSelect = document.getElementById('roleSelect');
            const roleNameInput = document.getElementById('roleNameInput');
            const addNewRoleBtn = document.getElementById('addNewRoleBtn');
            const saveRoleBtn = document.getElementById('saveRoleBtn');
            const deleteRoleBtn = document.getElementById('deleteRoleBtn');
            const csrfToken = document.getElementById('roleCsrfToken') ? document.getElementById('roleCsrfToken').value : '';

            let mode = 'create'; // create or edit
            let currentRoleId = null;

            if (roleSelect) {
                roleSelect.addEventListener('change', function() {
                    const val = this.value;
                    if (!val) {
                        mode = 'create';
                        currentRoleId = null;
                        roleNameInput.value = '';
                        deleteRoleBtn.style.display = 'none';
                        return;
                    }
                    const option = this.options[this.selectedIndex];
                    const name = option.dataset.name || option.text;
                    mode = 'edit';
                    currentRoleId = val;
                    roleNameInput.value = name;
                    deleteRoleBtn.style.display = '';
                });
            }

            if (addNewRoleBtn) {
                addNewRoleBtn.addEventListener('click', function() {
                    roleSelect.value = '';
                    currentRoleId = null;
                    mode = 'create';
                    roleNameInput.value = '';
                    roleNameInput.focus();
                    deleteRoleBtn.style.display = 'none';
                });
            }

                    if (saveRoleBtn) {
                saveRoleBtn.addEventListener('click', function() {
                    const name = (roleNameInput.value || '').trim();
                    if (!name) return showErrorNotification('Validation','Please enter a role name.');

                    if (mode === 'create') {
                        fetch('{{ route('roles.store') }}', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'X-CSRF-TOKEN': csrfToken,
                                'Accept': 'application/json'
                            },
                            body: JSON.stringify({ name })
                        })
                        .then(r => r.json())
                        .then(data => {
                            if (data.success && data.role) {
                                // add option to select
                                const opt = document.createElement('option');
                                opt.value = data.role.id;
                                opt.text = data.role.name.charAt(0).toUpperCase() + data.role.name.slice(1);
                                opt.dataset.name = data.role.name;
                                roleSelect.appendChild(opt);
                                roleSelect.value = data.role.id;
                                currentRoleId = data.role.id;
                                mode = 'edit';
                                deleteRoleBtn.style.display = '';
                                showSuccessNotification('Position created', data.role.name + ' created.');
                            } else {
                                showErrorNotification('Error', data.error || 'Unable to create Position.');
                            }
                        })
                        .catch(err => { console.error(err); showErrorNotification('Error','Server error'); });
                    } else if (mode === 'edit' && currentRoleId) {
                        fetch('/roles/' + currentRoleId, {
                            method: 'PUT',
                            headers: {
                                'Content-Type': 'application/json',
                                'X-CSRF-TOKEN': csrfToken,
                                'Accept': 'application/json'
                            },
                            body: JSON.stringify({ name })
                        })
                        .then(r => r.json())
                        .then(data => {
                            if (data.success && data.role) {
                                // update selected option text and data-name
                                const opt = roleSelect.querySelector('option[value="' + currentRoleId + '"]');
                                if (opt) {
                                    opt.text = data.role.name.charAt(0).toUpperCase() + data.role.name.slice(1);
                                    opt.dataset.name = data.role.name;
                                }
                                showSuccessNotification('Position updated', data.role.name + ' updated.');
                            } else {
                                showErrorNotification('Error', data.error || 'Unable to update position.');
                            }
                        })
                        .catch(err => { console.error(err); showErrorNotification('Error','Server error'); });
                    }
                });
            }

            if (deleteRoleBtn) {
                deleteRoleBtn.addEventListener('click', function() {
                    if (!currentRoleId) return;
                    if (!confirm('Delete selected position? This may affect users assigned to it.')) return;

                    fetch('/roles/' + currentRoleId, {
                        method: 'DELETE',
                        headers: {
                            'X-CSRF-TOKEN': csrfToken,
                            'Accept': 'application/json'
                        }
                    })
                    .then(r => r.json())
                    .then(data => {
                            if (data.success) {
                            const opt = roleSelect.querySelector('option[value="' + currentRoleId + '"]');
                            if (opt) opt.remove();
                            roleSelect.value = '';
                            roleNameInput.value = '';
                            currentRoleId = null;
                            mode = 'create';
                            deleteRoleBtn.style.display = 'none';
                            showSuccessNotification('Position deleted','Position removed.');
                        } else {
                            showErrorNotification('Error', data.error || 'Unable to delete position.');
                        }
                    })
                    .catch(err => { console.error(err); showErrorNotification('Error','Server error'); });
                });
            }
        });

        // Notification helper functions
        function showSuccessNotification(title, message) {
            const notification = document.createElement('div');
            notification.className = 'notification success';
            notification.innerHTML = `<div class="notification-title">${title}</div><div class="notification-text">${message}</div>`;
            let container = document.querySelector('.notification-container');
            if (!container) {
                container = document.createElement('div');
                container.className = 'notification-container';
                document.body.appendChild(container);
            }
            container.appendChild(notification);
            setTimeout(() => { notification.classList.add('removing'); setTimeout(() => notification.remove(), 300); }, 5000);
        }

        function showErrorNotification(title, message) {
            const notification = document.createElement('div');
            notification.className = 'notification error';
            notification.innerHTML = `<div class="notification-title">${title}</div><div class="notification-text">${message}</div>`;
            let container = document.querySelector('.notification-container');
            if (!container) {
                container = document.createElement('div');
                container.className = 'notification-container';
                document.body.appendChild(container);
            }
            container.appendChild(notification);
            setTimeout(() => { notification.classList.add('removing'); setTimeout(() => notification.remove(), 300); }, 5000);
        }

        function attemptArchive(userId, userName, userPosition) {
            // First, check if user has assigned/borrowed items
            $.ajax({
                url: `/employees/${userId}/archive`,
                type: 'PATCH',
                headers: { 'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content') },
                success: function(data) {
                    // No assigned/borrowed items, show confirmation modal
                    document.getElementById('archiveUserName').textContent = userName;
                    $('#archiveModal').modal('show');
                    // Set up one-time handler for confirmation
                    const archiveForm = document.getElementById('archiveForm');
                    archiveForm.onsubmit = function(e) {
                        e.preventDefault();
                        $('#archiveModal').modal('hide');
                        // Actually archive the user
                        $.ajax({
                            url: `/employees/${userId}/archive`,
                            type: 'PATCH',
                            headers: { 'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content') },
                            success: function(data) {
                                showSuccessNotification('Archive Successful', `${userName} account was archived.`);
                                setTimeout(() => {
                                    location.reload();
                                }, 1200);
                            },
                            error: function(xhr) {
                                showErrorNotification('Archive Failed', xhr.responseJSON?.error || 'Unable to archive user.');
                            }
                        });
                        archiveForm.onsubmit = null;
                    };
                },
                error: function(xhr) {
                    if (xhr.status === 422 && xhr.responseJSON) {
                        $('#archiveBlockedModalLabel').text('Cannot Archive Employee');
                        const assigned = xhr.responseJSON.assignedItems || [];
                        const borrowed = xhr.responseJSON.borrowedItems || [];
                        let html = '';
                        html += `
                            <div class="text-center mb-4">
                                <h4 class="font-weight-bold text-dark">${userName}</h4>
                                <p class="text-muted text-uppercase mb-0">${userPosition}</p>
                            </div>
                            <div class="row" style="max-height: 400px; overflow-y: auto;">
                        `;
                        const generateCard = (item, typeBadge) => `
                            <div class="col-md-6 mb-3">
                                <div class="card h-100 border shadow-sm">
                                    <div class="card-body p-3">
                                        <div class="d-flex justify-content-between mb-2">
                                            ${typeBadge}
                                            <span class="badge badge-secondary">${item.status}</span>
                                        </div>
                                        <h6 class="card-title font-weight-bold mb-1 text-dark">${item.item_name}</h6>
                                        <div class="text-muted mb-1" style="font-size: 14px;">Code: <strong>${item.item_code}</strong></div>
                                        <p class="mb-0 text-secondary" style="font-size: 14px;">${item.description || 'No description'}</p>
                                    </div>
                                </div>
                            </div>
                        `;
                        assigned.forEach(item => html += generateCard(item, '<span class="badge badge-primary">Assigned</span>'));
                        borrowed.forEach(item => html += generateCard(item, '<span class="badge badge-info">Borrowed</span>'));
                        html += '</div>';
                        $('#archiveBlockedModal .modal-body').html(html);
                        $('#archiveBlockedModal').modal('show');
                    } else {
                        showErrorNotification('Archive Failed', xhr.responseJSON?.error || 'Unable to archive user.');
                    }
                }
            });
        }
    </script>
</body>

</html>