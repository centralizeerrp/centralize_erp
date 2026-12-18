@php
    $showModal = session('show_admin_setup_modal', false);
@endphp
@if($showModal)
<div style="position: fixed; top: 0; left: 0; width: 100%; height: 100vh; background: rgba(0,0,0,0.6); z-index: 9999; display: flex; align-items: center; justify-content: center;">
    <div style="background: white; border-radius: 8px; box-shadow: 0 10px 40px rgba(0,0,0,0.2); width: 90%; max-width: 500px;">
        <div style="background: #6420AA; color: white; padding: 24px; border-radius: 8px 8px 0 0;">
            <h3 style="margin: 0 0 8px 0; font-size: 18px; font-weight: bold;">Please Enter your Position</h3>
            <p style="margin: 0; font-size: 14px;">Please select your admin position to proceed</p>
        </div>

        <form id="adminSetupForm" method="POST" action="{{ route('admin.setup.update') }}" style="padding: 24px;">
            @csrf
            <div style="margin-bottom: 24px;">
                <select id="positionInput" name="position" style="width: 100%; padding: 12px; border: 1px solid #d1d5db; border-radius: 4px; font-size: 14px; box-sizing: border-box;" required>
                    <option value="">Select Position</option>
                    @foreach(Spatie\Permission\Models\Role::whereNotIn('name', ['admin', 'staff'])->get() as $role)
                        <option value="{{ $role->name }}">{{ $role->name }}</option>
                    @endforeach
                </select>
                <small style="color: #6b7280; display: block; margin-top: 4px;">Select your admin position</small>
            </div>
            <button type="submit" id="submitBtn" style="width: 100%; background: #6420AA; color: white; font-weight: bold; padding: 10px 16px; border: none; border-radius: 4px; cursor: pointer; font-size: 14px;">Complete Setup</button>
        </form>
    </div>
</div>

document.getElementById('adminSetupForm').addEventListener('submit', function(e) {
    var position = document.getElementById('positionInput').value;
    if (!position) {
        e.preventDefault();
        alert('Please select a position');
        return;
    }
    if (!confirm('Are you sure you want to select the position: "' + position + '"?\n\nThis will set your admin privileges.')) {
        e.preventDefault();
    }
});
<script>
// Notification helper (copied from employee.blade.php)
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
// Notification styles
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

document.getElementById('adminSetupForm').addEventListener('submit', function(e) {
    var position = document.getElementById('positionInput').value;
    if (!position) {
        e.preventDefault();
        showErrorNotification('Validation Error', 'Please select a position');
        return;
    }
    if (!confirm('Are you sure you want to select the position: "' + position + '"?\n\nThis will set your admin privileges.')) {
        e.preventDefault();
    } else {
        // Show success notification after confirmation (form will submit)
        showSuccessNotification('Position Selected', 'You have selected: ' + position);
    }
});
</script>
@endif
