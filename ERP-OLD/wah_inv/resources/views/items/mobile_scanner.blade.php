<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Mobile Scanner | WAHIS</title>
    <link rel="icon" href="{{ asset('TAAS.png') }}" type="image/x-icon">
    <link href="https://maxcdn.bootstrapcdn.com/bootstrap/4.5.2/css/bootstrap.min.css" rel="stylesheet">
    <style>
        body { background: #f5f5f5; }
        .scanner-container { max-width: 600px; margin: 0 auto; padding: 15px; }
        #camera-permission-panel { border: 1px solid #d8d8d8; border-radius: 8px; padding: 12px; background: #fff; }
        #camera-permission-help { font-size: 0.9rem; }
    </style>
</head>
<body>
    <div class="scanner-container">
        <div class="text-center mb-3">
            <h4>Mobile Scanner</h4>
            <span class="badge badge-{{ $context === 'borrow' ? 'info' : 'primary' }}">
                {{ $context === 'borrow' ? 'Borrow Mode' : 'Assign Mode' }}
            </span>
        </div>

        <div class="card mb-3">
            <div class="card-body">
                <div class="form-group">
                    <label for="mobile_employee">Employee</label>
                    <select name="user_id" id="mobile_employee" class="form-control" required>
                        <option value="">Select an employee</option>
                        @foreach($employees as $employee)
                        <option value="{{ $employee->id }}">{{ trim($employee->full_name) }}</option>
                        @endforeach
                    </select>
                </div>

                <div id="camera-permission-panel" class="mb-3">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <strong>Camera Permission Required</strong>
                        <button type="button" id="camera-permission-btn" class="btn btn-sm btn-primary">Allow Camera Access</button>
                    </div>
                    <div id="camera-permission-help" class="text-muted">
                        Tap "Allow Camera Access" and accept the browser prompt to start scanning.
                    </div>
                    <div class="mt-2">
                        <a href="#" id="toggle-camera-setup" class="small">Show setup steps for Chrome Android and iOS</a>
                    </div>
                    <div id="camera-setup-guide" class="mt-2" style="display:none;">
                        <div class="small text-muted mb-1"><strong>Chrome on Android</strong></div>
                        <ol class="small mb-2 pl-3">
                            <li>Open this page in Chrome.</li>
                            <li>Tap the lock icon in the address bar.</li>
                            <li>Open Site settings then set Camera to Allow.</li>
                            <li>Return to this page and tap Allow Camera Access.</li>
                        </ol>
                        <div class="small text-muted mb-1"><strong>iPhone/iPad (Safari)</strong></div>
                        <ol class="small mb-0 pl-3">
                            <li>Open this page in Safari.</li>
                            <li>Tap aA then Website Settings.</li>
                            <li>Set Camera to Allow.</li>
                            <li>Reload the page and tap Allow Camera Access.</li>
                        </ol>
                    </div>
                </div>

                <div id="mobile-qr-reader" style="width:100%;" class="mb-3"></div>
                <p class="text-muted text-center small">Point your camera at a barcode or QR code.</p>

                <h6>Scanned Items</h6>
                <div class="table-responsive" style="max-height: 200px; overflow-y: auto;">
                    <table class="table table-sm table-bordered" id="mobile-scanned-table">
                        <thead class="thead-light">
                            <tr>
                                <th>Code</th>
                                <th>Name</th>
                                <th>Description</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody id="mobile-scanned-body"></tbody>
                    </table>
                </div>
                <div id="mobile-placeholder" class="text-center text-muted p-2">Scan items to add them to the list.</div>

                <button type="button" id="mobile-submit-btn" class="btn btn-primary btn-block mt-3">
                    {{ $context === 'borrow' ? 'Borrow Items' : 'Assign Items' }}
                </button>
            </div>
        </div>

        <div id="mobile-notify" style="position: fixed; top: 10px; left: 10px; right: 10px; z-index: 9999;"></div>
    </div>

    <script src="https://code.jquery.com/jquery-3.5.1.min.js"></script>
    <script src="https://maxcdn.bootstrapcdn.com/bootstrap/4.5.2/js/bootstrap.min.js"></script>
    <script src="https://unpkg.com/html5-qrcode" type="text/javascript"></script>
    <script>
        var allItemsForQR = @json($allScannableItems);
        var assignedItemsList = @json($assignedItems);
        var context = @json($context);
        var token = @json($token);
        var assignUrl = @json($assignUrl);
        var borrowUrl = @json($borrowUrl);
        var csrfToken = document.querySelector('meta[name="csrf-token"]').getAttribute('content');
        var scannedItems = [];
        var lastScanMap = {};
        var scanCooldown = 5000;
        var html5QrCode = null;
        var scannerStarted = false;

        function showMobileNotify(msg, type) {
            type = type || 'success';
            var alertClass = 'alert-success';
            if (type === 'danger' || type === 'error') alertClass = 'alert-danger';
            else if (type === 'warning') alertClass = 'alert-warning';
            else if (type === 'info') alertClass = 'alert-info';
            var id = 'notify-' + Date.now();
            var html = '<div id="' + id + '" class="alert ' + alertClass + ' alert-dismissible fade show" role="alert" style="font-size:0.9rem;">' +
                msg + '<button type="button" class="close" data-dismiss="alert"><span>&times;</span></button></div>';
            $('#mobile-notify').append(html);
            setTimeout(function() { $('#' + id).alert('close'); }, 3000);
        }

        function addMobileItem(item) {
            var itemId = item.id.toString();

            if (item.status !== 'Working') {
                showMobileNotify('Cannot assign/borrow item: ' + item.name + ' (' + (item.item_code || item.id) + ') — status: ' + item.status, 'warning');
                return;
            }

            if (context === 'borrow' && parseInt(item.consumable) === 2) {
                showMobileNotify('"' + item.name + '" is a non-requestable item and cannot be borrowed.', 'danger');
                return;
            }
            if (context === 'assign' && parseInt(item.consumable) !== 2) {
                showMobileNotify('"' + item.name + '" is not an assignable item.', 'danger');
                return;
            }
            if (scannedItems.includes(itemId)) {
                showMobileNotify('"' + item.name + '" has already been scanned.', 'warning');
                return;
            }

            var existing = assignedItemsList.find(function(a) {
                return a.item_id == item.id && !a.return_date;
            });
            if (existing && existing.user) {
                var empName = (existing.user.fname || '') + ' ' + (existing.user.lname || '');
                showMobileNotify('"' + item.name + '" is already assigned to ' + empName + '.', 'warning');
                return;
            }

            scannedItems.push(itemId);
            var row = '<tr id="mobile-item-' + itemId + '">' +
                '<td>' + (item.item_code || item.id) + '</td>' +
                '<td>' + item.name + '</td>' +
                '<td>' + (item.description || '-') + '</td>' +
                '<td><button type="button" class="btn btn-danger btn-sm" onclick="removeMobileItem(\'' + itemId + '\')">&times;</button></td>' +
                '</tr>';
            $('#mobile-scanned-body').append(row);
            $('#mobile-placeholder').hide();
            showMobileNotify('Added: ' + item.name, 'success');
            if (navigator.vibrate) navigator.vibrate(100);
        }

        function removeMobileItem(itemId) {
            scannedItems = scannedItems.filter(function(id) { return id !== itemId; });
            $('#mobile-item-' + itemId).remove();
            if (scannedItems.length === 0) $('#mobile-placeholder').show();
        }

        function getSelectedEmployeeName() {
            return $('#mobile_employee option:selected').text().trim();
        }

        function onMobileScan(decodedText, decodedResult) {
            var now = Date.now();
            if (lastScanMap[decodedText] && (now - lastScanMap[decodedText]) < scanCooldown) return;
            lastScanMap[decodedText] = now;

            if (navigator.vibrate) navigator.vibrate(100);

            var parts = decodedText.split(':');
            if (parts.length === 2) {
                var type = parts[0].toUpperCase();
                var id = parts[1];
                if (type === 'EMPLOYEE') {
                    var $employeeOption = $('#mobile_employee option[value="' + id + '"]');
                    if ($employeeOption.length === 0) {
                        showMobileNotify('Scanned employee was not found in this scanner session.', 'warning');
                        return;
                    }

                    $('#mobile_employee').val(id);
                    showMobileNotify('Employee selected: ' + getSelectedEmployeeName(), 'info');
                    return;
                } else if (type === 'ITEM') {
                    var item = allItemsForQR.find(function(i) { return i.id == id; });
                    if (item) {
                        addMobileItem(item);
                    } else {
                        var assigned = assignedItemsList.find(function(a) { return a.item && a.item.id == id && !a.return_date; });
                        if (assigned && assigned.item && assigned.user) {
                            showMobileNotify('"' + (assigned.item.item_code || id) + ' - ' + assigned.item.name + '" is already assigned to ' + (assigned.user.fname + ' ' + assigned.user.lname) + '.', 'warning');
                        } else {
                            showMobileNotify('Item with ID "' + id + '" not found.', 'danger');
                        }
                    }
                    return;
                }
            }

            // Assume raw barcode (item_code)
            var item = allItemsForQR.find(function(i) { return i.item_code == decodedText; });
            if (item) {
                addMobileItem(item);
            } else {
                var assigned = assignedItemsList.find(function(a) { return a.item && a.item.item_code == decodedText && !a.return_date; });
                if (assigned && assigned.item && assigned.user) {
                    showMobileNotify('"' + decodedText + ' - ' + assigned.item.name + '" is already assigned to ' + (assigned.user.fname + ' ' + assigned.user.lname) + '.', 'warning');
                } else {
                    showMobileNotify('Item with code "' + decodedText + '" not found.', 'danger');
                }
            }
        }

        function canPromptCameraPermission() {
            return !!(
                (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) ||
                navigator.getUserMedia ||
                navigator.webkitGetUserMedia ||
                navigator.mozGetUserMedia
            );
        }

        function hasSecureCameraContext() {
            return window.isSecureContext || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        }

        function requestUserMedia(constraints) {
            if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
                return navigator.mediaDevices.getUserMedia(constraints);
            }

            var legacyGetUserMedia = navigator.getUserMedia || navigator.webkitGetUserMedia || navigator.mozGetUserMedia;
            if (!legacyGetUserMedia) {
                return Promise.reject(new Error('getUserMedia not available'));
            }

            return new Promise(function(resolve, reject) {
                legacyGetUserMedia.call(navigator, constraints, resolve, reject);
            });
        }

        function startMobileScanner() {
            if (scannerStarted) return;

            if (!html5QrCode) {
                html5QrCode = new Html5Qrcode("mobile-qr-reader");
            }

            var config = {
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
                onMobileScan
            ).then(function() {
                scannerStarted = true;
                $('#camera-permission-panel').hide();
            }).catch(function() {
                showMobileNotify("Unable to start scanner. Please grant camera permissions.", 'danger');
            });
        }

        function requestCameraPermissionAndStart() {
            if (!hasSecureCameraContext()) {
                $('#camera-permission-help').html('Camera permission requires HTTPS (or localhost). Open this page using a secure URL, then try again.');
                showMobileNotify('Camera access is blocked on non-secure HTTP pages.', 'warning');
                return;
            }

            if (!canPromptCameraPermission()) {
                $('#camera-permission-help').html('Your browser or in-app webview does not expose camera APIs. Open this page in Chrome (Android) or Safari (iOS).');
                showMobileNotify('Camera API is unavailable in this browser/webview.', 'danger');
                return;
            }

            requestUserMedia({ video: { facingMode: { ideal: 'environment' } } })
                .then(function(stream) {
                    stream.getTracks().forEach(function(track) { track.stop(); });
                    startMobileScanner();
                })
                .catch(function() {
                    $('#camera-permission-help').html('Camera permission was blocked. Please allow camera access in browser/site settings, then tap "Allow Camera Access" again.');
                    showMobileNotify('Camera permission denied or unavailable.', 'danger');
                });
        }

        $(function() {
            $('#toggle-camera-setup').on('click', function(e) {
                e.preventDefault();
                var $guide = $('#camera-setup-guide');
                var isVisible = $guide.is(':visible');
                $guide.toggle(!isVisible);
                $(this).text(isVisible
                    ? 'Show setup steps for Chrome Android and iOS'
                    : 'Hide setup steps');
            });

            $('#camera-permission-btn').on('click', function() {
                requestCameraPermissionAndStart();
            });

            // Attempt to start immediately if permission is already granted.
            if (navigator.permissions && navigator.permissions.query) {
                navigator.permissions.query({ name: 'camera' }).then(function(result) {
                    if (result.state === 'granted') {
                        requestCameraPermissionAndStart();
                    }
                }).catch(function() {
                    // Ignore unsupported permission query behaviors.
                });
            }

            // Submit handler
            $('#mobile-submit-btn').on('click', function() {
                var userId = $('#mobile_employee').val();
                if (!userId) {
                    showMobileNotify('Please select an employee.', 'warning');
                    return;
                }
                if (scannedItems.length === 0) {
                    showMobileNotify('Please scan at least one item.', 'warning');
                    return;
                }

                var $btn = $(this);
                $btn.prop('disabled', true).text('Processing...');

                var endpoint = context === 'borrow' ? borrowUrl : assignUrl;

                var promises = scannedItems.map(function(itemId) {
                    var item = allItemsForQR.find(function(i) { return i.id == itemId; });
                    var formData = new FormData();
                    formData.append('_token', csrfToken);
                    formData.append('user_id', userId);

                    if (context === 'borrow') {
                        formData.append('item_name', item ? item.name : '');
                        formData.append('item_brand', item ? (item.brand || '') : '');
                        formData.append('quantity', 1);
                    } else {
                        formData.append('item_id', itemId);
                    }

                    return fetch(endpoint, {
                        method: 'POST',
                        body: formData,
                        headers: {
                            'Accept': 'application/json',
                            'X-Requested-With': 'XMLHttpRequest'
                        }
                    }).then(async function(response) {
                        var data = await response.json().catch(function() { return {}; });
                        return { ok: response.ok, data: data };
                    });
                });

                Promise.all(promises).then(function(results) {
                    var allOk = results.every(function(result) {
                        return result.ok && result.data && result.data.success;
                    });
                    if (allOk) {
                        showMobileNotify('All items processed successfully!', 'success');
                        scannedItems = [];
                        $('#mobile-scanned-body').empty();
                        $('#mobile-placeholder').show();
                    } else {
                        var messages = results
                            .filter(function(result) { return !result.ok || !result.data || !result.data.success; })
                            .map(function(result) { return result.data && (result.data.message || result.data.error); })
                            .filter(Boolean);
                        showMobileNotify(messages[0] || 'Some items failed to process.', 'danger');
                    }
                    $btn.prop('disabled', false).text(context === 'borrow' ? 'Borrow Items' : 'Assign Items');
                }).catch(function(err) {
                    showMobileNotify('An error occurred. Please try again.', 'danger');
                    $btn.prop('disabled', false).text(context === 'borrow' ? 'Borrow Items' : 'Assign Items');
                });
            });
        });
    </script>
</body>
</html>
