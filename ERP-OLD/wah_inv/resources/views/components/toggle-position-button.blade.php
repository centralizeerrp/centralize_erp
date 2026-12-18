@props(['employee', 'positions' => [], 'firstTwoAdmins' => []])

@php
    $modalId = 'positionModal-' . $employee->id;
@endphp

@if ($employee->id !== auth()->id())
    @if ($employee->is_approved == 3 && auth()->user()->is_approved == 3)
        {{-- Super admins cannot access each other's role access --}}
    @else
    <!-- Trigger Button -->
    <button type="button"
            class="btn btn-primary"
            data-toggle="modal"
            data-target="#{{ $modalId }}" style="width: 130px; font-size: 12px; white-space: nowrap;">
        <svg style="margin: 0 4px 2px 0;" xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" class="bi bi-shield" viewBox="0 0 16 16">
            <path d="M5.338 1.59a61.44 61.44 0 0 0-2.837.856.481.481 0 0 0-.328.39c-.554 4.157.726 7.19 2.253 9.188a10.725 10.725 0 0 0 2.287 2.233c.346.244.652.42.893.533.12.057.218.095.293.118a.55.55 0 0 0 .101.025.615.615 0 0 0 .1-.025c.076-.023.174-.061.294-.118.24-.113.547-.29.893-.533a10.726 10.726 0 0 0 2.287-2.233c1.527-1.997 2.807-5.031 2.253-9.188a.48.48 0 0 0-.328-.39c-.651-.213-1.75-.56-2.837-.856C9.552 1.29 8.531 1.067 8 1.067c-.53 0-1.552.223-2.662.524zM5.072.56C6.157.265 7.31 0 8 0s1.843.265 2.928.56c1.11.3 2.229.655 2.887.87a1.54 1.54 0 0 1 1.044 1.262c.596 4.477-.787 7.795-2.465 9.99a11.775 11.775 0 0 1-2.517 2.453 7.159 7.159 0 0 1-1.048.625c-.28.132-.581.134-.857 0a7.158 7.158 0 0 1-1.048-.625 11.777 11.777 0 0 1-2.517-2.453C1.928 10.487.545 7.169 1.141 2.692A1.54 1.54 0 0 1 2.185 1.43 62.456 62.456 0 0 1 5.072.56z"/>
        </svg>
        Role Access
    </button>
    @endif
@else
    <div><small class="text-muted">(You)</small></div>
@endif

<style>
    .position-modal-header {
        background-color: #6420AA;
        color: white;
        border: none;
    }

    .position-modal-body {
        padding: 16px;
        background-color: #f8f9fa;
    }

    .position-modal-content {
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }

    .position-modal-info {
        margin: 0 0 12px 0;
        padding: 10px;
        background-color: white;
        border-left: 4px solid #6420AA;
        border-radius: 4px;
        font-size: 13px;
    }

    .position-modal-info strong {
        color: #6420AA;
    }

    .position-modal-footer {
        background-color: #f8f9fa;
        border-top: 1px solid #dee2e6;
        padding: 16px;
        display: flex;
        justify-content: flex-end;
        gap: 8px;
    }

    .position-form-group {
        margin-bottom: 12px;
    }

    .position-form-group label {
        font-weight: 600;
        color: #333;
        margin-bottom: 8px;
        display: block;
    }

    .position-form-group select,
    .position-form-group input {
        width: 100%;
        padding: 8px 12px;
        border: 1px solid #ddd;
        border-radius: 4px;
        font-size: 14px;
    }

    .position-form-group select:focus,
    .position-form-group input:focus {
        outline: none;
        border-color: #6420AA;
        box-shadow: 0 0 0 2px rgba(100, 32, 170, 0.1);
    }

    .admin-access-wrapper {
        display: flex;
        align-items: center;
        padding: 10px;
        background-color: white;
        border-radius: 4px;
        border-left: 4px solid #28a745;
    }

    .admin-access-wrapper input[type="checkbox"] {
        width: auto;
        margin-right: 10px;
        cursor: pointer;
    }

    .admin-access-wrapper label {
        margin: 0;
        cursor: pointer;
        font-weight: 500;
        color: #333;
    }

    .super-admin-wrapper {
        display: flex;
        align-items: center;
        padding: 10px;
        background-color: white;
        border-radius: 4px;
        border-left: 4px solid #ffc107;
        margin-top: 10px;
    }

    .super-admin-wrapper input[type="checkbox"] {
        width: auto;
        margin-right: 10px;
        cursor: pointer;
    }

    .super-admin-wrapper label {
        margin: 0;
        cursor: pointer;
        font-weight: 500;
        color: #333;
    }
</style>

<!-- Modal -->
<div class="modal fade" id="{{ $modalId }}" tabindex="-1" role="dialog"
    aria-labelledby="{{ $modalId }}Label" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered" role="document">
        <form method="POST" action="{{ route('employees.togglePosition', $employee->id) }}" class="modal-content position-modal-content">
            @csrf
            <div class="modal-header position-modal-header">
                <h5 class="modal-title" id="{{ $modalId }}Label">Update Employee Position</h5>
                <button type="button" class="close" data-dismiss="modal" aria-label="Close" style="color: white; opacity: 0.8;">
                    <span aria-hidden="true">&times;</span>
                </button>
            </div>

            <div class="modal-body position-modal-body">
                <div class="position-modal-info">
                    <div><strong>Employee Name:</strong> {{ $employee->fname }} {{ $employee->lname }}</div>
                    <div style="margin-top: 8px;"><strong>Current Position:</strong> {{ ucfirst($employee->position) }}</div>
                </div>

                <div class="position-form-group">
                    <label for="position-{{ $employee->id }}">Select New Position</label>
                    <select name="position" id="position-{{ $employee->id }}" class="form-control" required>
                        <option value="">-- Choose a position --</option>
                        @if(!empty($positions))
                            @foreach($positions as $pos)
                                @if($pos !== 'staff' && $pos !== 'admin')
                                    <option value="{{ $pos }}" {{ $employee->position === $pos ? 'selected' : '' }}>{{ ucfirst($pos) }}</option>
                                @endif
                            @endforeach
                        @endif
                    </select>
                </div>

                <div class="admin-access-wrapper">
                    @if(auth()->user()->is_approved == 3)
                        <input type="checkbox" id="admin_access-{{ $employee->id }}" name="admin_access" value="1" 
                            {{ $employee->is_approved == 2 ? 'checked' : '' }}>
                        <label for="admin_access-{{ $employee->id }}">Admin Access</label>
                    @else
                        <small class="text-muted">Admin Access (Super Admin Only)</small>
                    @endif
                </div>

                <div class="super-admin-wrapper">
                    @if(auth()->user()->is_approved == 3)
                        <input type="checkbox" id="super_admin-{{ $employee->id }}" name="super_admin" value="1" 
                            {{ $employee->is_approved == 3 ? 'checked' : '' }}>
                        <label for="super_admin-{{ $employee->id }}">Super Admin</label>
                    @else
                        <small class="text-muted">Super Admin (Super Admin Only)</small>
                    @endif
                </div>
            </div>

            {{-- Inline password confirmation section (hidden by default) --}}
            <div id="passwordConfirmSection-{{ $employee->id }}" style="display: none;">
                <div style="background-color: #fff3cd; padding: 12px; border-radius: 4px; margin-bottom: 16px; border-left: 4px solid #ffc107;">
                    <strong style="color: #856404;">&#9888;&#65039; Important:</strong>
                    <p style="margin-top: 8px; margin-bottom: 0; color: #856404;">
                        You are promoting <strong>{{ $employee->fname }} {{ $employee->lname }}</strong> to Super Admin status.
                    </p>
                    <p style="margin-top: 8px; margin-bottom: 0; color: #856404;">
                        You will be demoted from Super Admin to Admin. Enter your password to confirm this action.
                    </p>
                </div>

                <div class="form-group">
                    <label for="confirmPassword-{{ $employee->id }}">Your Password</label>
                    <input type="password" id="confirmPassword-{{ $employee->id }}" class="form-control" placeholder="Enter your password" style="border-radius: 4px;">
                </div>
                <small class="text-muted d-block mb-3">Your password will be verified before confirming this action.</small>
                <div id="passwordError-{{ $employee->id }}" class="alert alert-danger" style="display: none;"></div>
            </div>

            <div class="modal-footer position-modal-footer">
                <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancel</button>
                <button type="button" class="btn btn-outline-secondary" id="backBtn-{{ $employee->id }}" style="display: none;">Back</button>
                <button type="submit" class="btn btn-success" id="submitBtn-{{ $employee->id }}">
                    <svg style="margin: 0 6px 2px 0;" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-check-circle" viewBox="0 0 16 16">
                        <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16"/>
                        <path d="m10.97 4.97-.02.02-3.6 3.85-1.74-1.885a.5.5 0 0 0-.712.712l2.55 2.75a.5.5 0 0 0 .73-.02l4.17-4.487a.5.5 0 1 0-.739-.657"/>
                    </svg>
                    Update Position
                </button>
                <button type="button" class="btn btn-warning" id="confirmPromoBtn-{{ $employee->id }}" style="display: none; color: black; font-weight: 600;">
                    Confirm Promotion
                </button>
            </div>
            <input type="hidden" id="promoEmployee-{{ $employee->id }}" value="{{ $employee->id }}">
        </form>
    </div>
</div>

<script>
(function() {
    var employeeId = {{ $employee->id }};
    var modalId = 'positionModal-' + employeeId;
    var superAdminCheckbox = document.getElementById('super_admin-' + employeeId);
    var adminAccessCheckbox = document.getElementById('admin_access-' + employeeId);
    var submitBtn = document.getElementById('submitBtn-' + employeeId);
    var confirmBtn = document.getElementById('confirmPromoBtn-' + employeeId);
    var backBtn = document.getElementById('backBtn-' + employeeId);
    var passwordInput = document.getElementById('confirmPassword-' + employeeId);
    var passwordError = document.getElementById('passwordError-' + employeeId);
    var passwordSection = document.getElementById('passwordConfirmSection-' + employeeId);
    var modalBody = submitBtn ? submitBtn.closest('.modal-content').querySelector('.modal-body') : null;
    
    @if(auth()->user()->is_approved == 3)
        if (!superAdminCheckbox || !submitBtn) return;

        var superAdminCheckboxWasChecked = {{ $employee->is_approved == 3 ? 'true' : 'false' }};
        var modalTitle = document.getElementById(modalId + 'Label');

        // Make checkboxes mutually exclusive
        if (adminAccessCheckbox) {
            superAdminCheckbox.addEventListener('change', function() {
                if (this.checked) {
                    adminAccessCheckbox.checked = false;
                }
            });
            adminAccessCheckbox.addEventListener('change', function() {
                if (this.checked) {
                    superAdminCheckbox.checked = false;
                }
            });
        }

        function showPasswordStep() {
            // Hide the normal form fields, show password section
            var formFields = modalBody.querySelectorAll('.position-modal-info, .position-form-group, .admin-access-wrapper, .super-admin-wrapper');
            formFields.forEach(function(el) { el.style.display = 'none'; });
            passwordSection.style.display = 'block';
            submitBtn.style.display = 'none';
            confirmBtn.style.display = '';
            backBtn.style.display = '';
            if (modalTitle) modalTitle.textContent = 'Confirm Super Admin Promotion';
            if (passwordInput) { passwordInput.value = ''; passwordInput.focus(); }
            if (passwordError) passwordError.style.display = 'none';
        }

        function showFormStep() {
            // Show normal form fields, hide password section
            var formFields = modalBody.querySelectorAll('.position-modal-info, .position-form-group, .admin-access-wrapper, .super-admin-wrapper');
            formFields.forEach(function(el) { el.style.display = ''; });
            passwordSection.style.display = 'none';
            submitBtn.style.display = '';
            confirmBtn.style.display = 'none';
            backBtn.style.display = 'none';
            if (modalTitle) modalTitle.textContent = 'Update Employee Position';
            if (passwordInput) passwordInput.value = '';
            if (passwordError) passwordError.style.display = 'none';
        }

        // Reset to form step when modal is closed
        document.getElementById(modalId).addEventListener('hidden.bs.modal', showFormStep);

        // Back button returns to form step
        if (backBtn) {
            backBtn.addEventListener('click', function() {
                showFormStep();
            });
        }

        // Intercept the submit button click
        submitBtn.addEventListener('click', function(e) {
            if (superAdminCheckbox.checked && !superAdminCheckboxWasChecked) {
                e.preventDefault();
                e.stopImmediatePropagation();
                showPasswordStep();
                return false;
            }
        });

        if (confirmBtn) {
            confirmBtn.addEventListener('click', async function() {
                var password = passwordInput ? passwordInput.value.trim() : '';
                
                if (!password) {
                    if (passwordError) {
                        passwordError.textContent = 'Please enter your password.';
                        passwordError.style.display = 'block';
                    }
                    return;
                }

                confirmBtn.disabled = true;
                confirmBtn.innerHTML = '<span class="spinner-border spinner-border-sm mr-2" role="status" aria-hidden="true"></span>Verifying...';

                try {
                    var response = await fetch('{{ route('employees.verifySuperAdminPromotion', $employee->id) }}', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content
                        },
                        body: JSON.stringify({
                            current_user_password: password
                        })
                    });

                    var data = await response.json();

                    if (data.success) {
                        $('#' + modalId).modal('hide');
                        alert('Promotion successful!\n\n' + data.message);
                        window.location.reload();
                    } else {
                        if (passwordError) {
                            passwordError.textContent = data.message || 'Invalid password or error occurred.';
                            passwordError.style.display = 'block';
                        }
                        confirmBtn.disabled = false;
                        confirmBtn.innerHTML = 'Confirm Promotion';
                    }
                } catch (error) {
                    if (passwordError) {
                        passwordError.textContent = 'An error occurred. Please try again.';
                        passwordError.style.display = 'block';
                    }
                    confirmBtn.disabled = false;
                    confirmBtn.innerHTML = 'Confirm Promotion';
                    console.error('Error:', error);
                }
            });
        }

        // Clear error when user starts typing
        if (passwordInput) {
            passwordInput.addEventListener('input', function() {
                if (passwordError) passwordError.style.display = 'none';
            });
        }
    @endif
})();
</script>
