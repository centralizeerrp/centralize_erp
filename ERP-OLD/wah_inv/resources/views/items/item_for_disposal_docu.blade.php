<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>Items For Disposal</title>
	<style>
		* {
			margin: 0;
			padding: 0;
			box-sizing: border-box;
		}

		body {
			font-family: "Arial", sans-serif;
			background: #fff;
			color: #000;
			font-size: 12px;
		}

		.doc-container {
			width: 100%;
			max-width: 850px;
			margin: 0 auto;
			padding: 20px;
		}

		.header-box {
			border: 2px solid #000;
			padding: 15px;
			text-align: center;
			position: relative;
			display: flex;
			align-items: center;
			justify-content: center;
			min-height: 120px;
			margin-bottom: 20px;
		}

		.header-logo {
			position: absolute;
			left: 15px;
			top: 50%;
			transform: translateY(-50%);
		}

		.header-logo img {
			height: 120px;
			width: auto;
			display: block;
		}

		.header-text {
			text-align: center;
		}

		.header-box h1 {
			font-size: 14px;
			font-weight: normal;
			margin-bottom: 5px;
		}

		.header-box h2 {
			font-size: 16px;
			font-weight: bold;
			margin: 0;
		}

		.description-text {
			font-size: 11px;
			margin-bottom: 20px;
			line-height: 1.4;
		}

		.section-title {
			font-weight: bold;
			font-size: 13px;
			margin-bottom: 10px;
			margin-top: 15px;
		}

		.equipment-table {
			width: 100%;
			border-collapse: collapse;
			margin-bottom: 20px;
			border: 1px solid #000;
		}

		.equipment-table th {
			border: 1px solid #000;
			padding: 8px;
			font-weight: bold;
			text-align: left;
			background-color: #f5f5f5;
			font-size: 11px;
		}

		.equipment-table td {
			border: 1px solid #000;
			padding: 12px 8px;
			height: 35px;
			vertical-align: top;
			font-size: 11px;
		}

		.print-only-copy-layout {
			display: none;
		}

		.print-copy-separator {
			display: none;
		}

		.signature-table {
			width: 100%;
			border-collapse: collapse;
			margin-bottom: 20px;
			border: 1px solid #000;
		}

		.signature-table th,
		.signature-table td {
			border: 1px solid #000;
			padding: 4px 8px;
			font-size: 11px;
			vertical-align: middle;
		}

		.signature-table th {
			font-weight: bold;
			text-align: center;
			background-color: #fff;
			text-transform: uppercase;
		}

		.sig-row {
			display: flex;
			align-items: center;
			gap: 6px;
		}

		.sig-label {
			width: 85px;
			font-weight: bold;
			flex-shrink: 0;
		}

		.sig-line {
			flex: 1;
			border-bottom: 1px solid #000;
			min-height: 18px;
		}

		.sig-line .editable-field,
		.sig-line select {
			width: 100%;
			border: none;
			background: transparent;
			padding: 0;
			font-size: 11px;
		}

		.editable-field {
			width: 100%;
			border: 1px dotted #999;
			background: #f9f9f9;
			font-size: 11px;
			font-family: Arial, sans-serif;
			padding: 2px 3px;
			cursor: text;
		}

		.editable-field:hover {
			background: #efefef;
		}

		.editable-field:focus {
			outline: none;
			background: #fff;
			border-color: #333;
		}

		.print-value {
			display: none;
		}

		.print-btn-wrap {
			display: flex;
			justify-content: center;
			gap: 10px;
			margin-top: 20px;
		}

		.print-btn {
			background-color: #007bff;
			color: white;
			border: none;
			padding: 8px 16px;
			font-size: 14px;
			cursor: pointer;
			border-radius: 4px;
		}

		.print-btn:hover {
			background-color: #0056b3;
		}

		.pdf-btn {
			background-color: #d03737;
			color: white;
			border: none;
			padding: 8px 16px;
			font-size: 14px;
			cursor: pointer;
			border-radius: 4px;
		}

		.pdf-btn:hover {
			background-color: #a41919;
		}

		.export-pdf .editable-field {
			display: none !important;
		}

		.doc-container.export-pdf-mode .editable-field {
			display: none !important;
		}

		.export-pdf select {
			display: none !important;
		}

		.doc-container.export-pdf-mode select {
			display: none !important;
		}

		.export-pdf .print-value {
			display: inline !important;
		}

		.doc-container.export-pdf-mode .print-value {
			display: inline !important;
		}

		.export-pdf .print-btn-wrap {
			display: none !important;
		}

		.doc-container.export-pdf-mode .print-btn-wrap {
			display: none !important;
		}

		.export-pdf .print-only-copy-layout {
			display: block !important;
		}

		.doc-container.export-pdf-mode .print-only-copy-layout {
			display: block !important;
		}

		.export-pdf .print-copy-separator {
			display: block !important;
			border-top: 1px solid #000;
			margin: 10px 0 12px;
		}

		.doc-container.export-pdf-mode .print-copy-separator {
			display: block !important;
			border-top: 1px solid #000;
			margin: 10px 0 12px;
		}

		.export-pdf .equipment-table th,
		.export-pdf .equipment-table td {
			padding: 4px 6px;
			height: auto;
			font-size: 10px;
		}

		.doc-container.export-pdf-mode .equipment-table th,
		.doc-container.export-pdf-mode .equipment-table td {
			padding: 4px 6px;
			height: auto;
			font-size: 10px;
		}

		@media print {
			@page {
				size: A4 portrait;
				margin: 0.11in 0.06in 0.11in 0.06in;
			}

			body {
				width: 100%;
				margin: 0;
				padding: 0;
				background: white;
			}

			.doc-container {
				width: 100%;
				max-width: 100%;
				margin: 0;
				padding: 0;
			}

			.equipment-table th,
			.equipment-table td {
				padding: 4px 6px;
				height: auto;
				font-size: 10px;
			}

			.print-only-copy-layout {
				display: block;
			}

			.print-copy-separator {
				display: block;
				border-top: 1px solid #000;
				margin: 10px 0 12px;
			}

			.print-btn-wrap {
				display: none;
			}

			.editable-field {
				display: none;
			}

			select {
				display: none !important;
			}

			.print-value {
				display: inline !important;
			}
		}
	</style>
</head>
<body>
	@php
		$disposalItems = collect($disposalItems ?? ($itemsForDisposal ?? []));
		$rowCount = max(1, $disposalItems->count());
		$signatoryUsers = collect($signatoryUsers ?? [])->filter(function($user) { return ($user->is_approved ?? 0) > 1 && !empty($user->position); });

		$office = $office ?? 'WAH Office';
		$assignedTo = $assignedTo ?? 'WAH Office';
		$dateText = $dateText ?? now()->format('m/d/Y');
		$timeText = $timeText ?? now()->format('h:iA');
		$defaultApprovedName = $approvedByName ?? null;
		$defaultCheckedName = $checkedByName ?? null;
		$defaultApprovedDesignation = $approvedByDesignation ?? null;
		$defaultCheckedDesignation = $checkedByDesignation ?? null;
	@endphp

	@if(session('item_status_notification'))
		<div style="background: #d4edda; color: #155724; padding: 12px; border: 1px solid #c3e6cb; border-radius: 4px; text-align: center; margin-bottom: 15px;">
			{{ session('item_status_notification') }}
		</div>
	@endif

	<div class="doc-container">
		<div class="print-layout" id="printLayoutPrimary">
			<!-- Header -->
			<div class="header-box">
				<div class="header-logo">
					<img src="{{ asset('logo.png') }}" alt="Company Logo">
				</div>
				<div class="header-text">
					<h1>Wireless Access for Health</h1>
					<h2>Items For Disposal</h2>
				</div>
			</div>

			<!-- Description -->
			<div class="description-text">
				Office: <strong>{{ $office }}</strong> | Assigned to: <strong>{{ $assignedTo }}</strong> | Date: <strong>{{ $dateText }}</strong> | Time: <strong>{{ $timeText }}</strong>
			</div>

			<!-- Equipment Section -->
			<div class="section-title">Items</div>

		<table class="equipment-table">
			<thead>
				<tr>
					<th style="width: 5%;">#</th>
					<th style="width: 15%;">Equipment</th>
					<th style="width: 10%;">From</th>
					<th style="width: 15%;">Property #</th>
					<th style="width: 15%;">Brand</th>
					<th style="width: 20%;">Marked For Disposal</th>
					<th style="width: 12%;">Status</th>
					<th style="width: 8%;">Checked</th>
				</tr>
			</thead>
			<tbody>
				@for ($i = 0; $i < $rowCount; $i++)
					@php
						$row = $disposalItems[$i] ?? null;

						if (is_array($row)) {
							$itemNo = $row['item_no'] ?? ($i + 1);
							$equipment = $row['equipment'] ?? '';
							$from = $row['from'] ?? 'WAH';
							$propertyNo = $row['property_no'] ?? '';
							$brand = $row['brand'] ?? '';
							$acquired = $row['acquired_date'] ?? '';
							$markedAt = $row['marked_for_disposal_at'] ?? '';
							$status = $row['status'] ?? '';
							$checked = $row['checked'] ?? '';
						} else {
							$itemNo = $row->item_no ?? ($row ? ($i + 1) : '');
							$equipment = $row->equipment ?? ($row->name ?? ($row->item->name ?? ''));
							$from = $row->from ?? 'WAH';
							$propertyNo = $row->property_no ?? ($row->property_number ?? ($row->item_code ?? ($row->item->item_code ?? '')));
							$brand = $row->brand ?? ($row->item->brand ?? '');
							$acquired = $row->acquired_date ?? ($row->purchased_at ?? '');
							$markedAt = $row->updated_at ? $row->updated_at->format('m/d/Y h:i A') : '';
							$status = $row->status ?? ($row->item->status ?? '');
							$checked = $row->checked ?? '';
						}
					@endphp
					<tr>
						<td>{{ $itemNo }}</td>
						<td>{{ $equipment }}</td>
						<td>{{ $from }}</td>
						<td>{{ $propertyNo }}</td>
						<td>{{ $brand }}</td>
						<td>{{ $markedAt }}</td>
						<td>{{ $status }}</td>
						<td>{{ $checked }}</td>
					</tr>
				@endfor
			</tbody>
		</table>

			<!-- Signature Table -->
			<table class="signature-table">
			<thead>
				<tr>
					<th style="width: 50%;">Approved By:</th>
					<th style="width: 50%;">Checked By:</th>
				</tr>
			</thead>
			<tbody>
				<tr>
					<td>
						<div class="sig-row">
							<span class="sig-label">Signature:</span>
							<span class="sig-line"></span>
						</div>
					</td>
					<td>
						<div class="sig-row">
							<span class="sig-label">Signature:</span>
							<span class="sig-line"></span>
						</div>
					</td>
				</tr>
				<tr>
					<td>
						<div class="sig-row">
							<span class="sig-label">Printed Name:</span>
							<span class="sig-line">
								<span id="approvedByPrint" class="print-value">{{ $defaultApprovedName }}</span>
						<select id="approvedBySelect" class="editable-field" data-print-target="approvedByPrint" data-designation-target="approvedDesignation" style="width: 100%;">
							<option value="">Select an Employee</option>
									@foreach($signatoryUsers as $user)
										@php
											$fullName = trim(($user->fname ?? '') . ' ' . ($user->lname ?? ''));
										@endphp
										<option value="{{ $fullName }}" data-position="{{ $user->position }}">
											{{ $fullName }}
										</option>
									@endforeach
									@if($signatoryUsers->isEmpty())
										<option disabled>No signatories available</option>
									@endif
								</select>
							</span>
						</div>
					</td>
					<td>
						<div class="sig-row">
							<span class="sig-label">Printed Name:</span>
							<span class="sig-line">
								<span id="checkedByPrint" class="print-value">{{ $defaultCheckedName }}</span>
						<select id="checkedBySelect" class="editable-field" data-print-target="checkedByPrint" data-designation-target="checkedDesignation" style="width: 100%;">
							<option value="">Select an Employee</option>
									@foreach($signatoryUsers as $user)
										@php
											$fullName = trim(($user->fname ?? '') . ' ' . ($user->lname ?? ''));
										@endphp
										<option value="{{ $fullName }}" data-position="{{ $user->position }}" {{ $fullName === $defaultCheckedName ? 'selected' : '' }}>
											{{ $fullName }}
										</option>
									@endforeach
									@if($signatoryUsers->isEmpty())
										<option value="{{ $defaultCheckedName }}" data-position="{{ $defaultCheckedDesignation }}" selected>{{ $defaultCheckedName }}</option>
									@endif
								</select>
							</span>
						</div>
					</td>
				</tr>
				<tr>
					<td>
						<div class="sig-row">
							<span class="sig-label">Designation:</span>
							<span class="sig-line">
								<span id="approvedDesignation">{{ $defaultApprovedDesignation }}</span>
							</span>
						</div>
					</td>
					<td>
						<div class="sig-row">
							<span class="sig-label">Designation:</span>
							<span class="sig-line">
								<span id="checkedDesignation">{{ $defaultCheckedDesignation }}</span>
							</span>
						</div>
					</td>
				</tr>
				<tr>
					<td>
						<div class="sig-row">
							<span class="sig-label">Date:</span>
							<span class="sig-line">{{ $approvedDate ?? $dateText }}</span>
						</div>
					</td>
					<td>
						<div class="sig-row">
							<span class="sig-label">Date:</span>
							<span class="sig-line">{{ $checkedDate ?? $dateText }}</span>
						</div>
					</td>
				</tr>
			</tbody>
			</table>
		</div>

		<div class="print-copy-separator" aria-hidden="true"></div>
		<div class="print-only-copy-layout" id="printLayoutCopy"></div>

		<!-- Print and PDF Buttons -->
		<div class="print-btn-wrap">
			<button type="button" class="print-btn" id="printFirstBtn">Print</button>
			<button type="button" class="pdf-btn" id="savePdfBtn">Save as PDF</button>
		</div>
	</div>

	<!-- Modal -->
	<div id="confirmDisposalModal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000;">
		<div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; padding: 30px; border-radius: 4px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); min-width: 350px;">
			<h5 style="margin: 0 0 15px; font-size: 18px; font-weight: bold;">Confirm Disposal</h5>
			<p style="margin: 0 0 25px; font-size: 14px;">Are you sure you want to mark this item as <strong>disposed</strong>?</p>
			<div style="display: flex; gap: 10px; justify-content: flex-end;">
				<button id="cancelDisposalBtn" style="padding: 8px 16px; border: 1px solid #ccc; background: #f5f5f5; border-radius: 4px; cursor: pointer;">Cancel</button>
				<button id="confirmDisposalBtn" style="padding: 8px 16px; background: #d03737; color: white; border: none; border-radius: 4px; cursor: pointer;">Confirm Disposal</button>
			</div>
		</div>
	</div>

	<script src="https://code.jquery.com/jquery-3.5.1.min.js"></script>
	<script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
	<script>
		$(document).ready(function () {
			const primaryLayoutSelector = '#printLayoutPrimary';

			function buildPrintLayoutCopy() {
				const primaryLayout = document.getElementById('printLayoutPrimary');
				const copyLayout = document.getElementById('printLayoutCopy');
				if (!primaryLayout || !copyLayout) {
					return;
				}

				const clonedLayout = primaryLayout.cloneNode(true);
				clonedLayout.removeAttribute('id');
				clonedLayout.querySelectorAll('[id]').forEach(function (element) {
					element.removeAttribute('id');
				});

				copyLayout.innerHTML = '';
				copyLayout.appendChild(clonedLayout);

				copyLayout.querySelectorAll('img').forEach(function (img) {
					img.setAttribute('loading', 'eager');
				});
			}

			function waitForCopyImages() {
				const copyLayout = document.getElementById('printLayoutCopy');
				if (!copyLayout) {
					return Promise.resolve();
				}

				const images = Array.from(copyLayout.querySelectorAll('img'));
				if (!images.length) {
					return Promise.resolve();
				}

				return Promise.all(images.map(function (img) {
					if (img.complete) {
						return Promise.resolve();
					}

					return new Promise(function (resolve) {
						img.addEventListener('load', resolve, { once: true });
						img.addEventListener('error', resolve, { once: true });
					});
				}));
			}

			function syncDesignationValues() {
				document.querySelectorAll(primaryLayoutSelector + ' select[data-designation-target]').forEach(function(field) {
					const screenId = field.getAttribute('data-designation-target');
					const selectedOption = field.options[field.selectedIndex];
					const position = selectedOption ? (selectedOption.getAttribute('data-position') || '') : '';
					const screenTarget = document.getElementById(screenId);
					if (screenTarget) {
						screenTarget.textContent = position;
					}
				});
			}

			function syncEditablePrintValues() {
				document.querySelectorAll(primaryLayoutSelector + ' .editable-field[data-print-target]').forEach(function(field) {
					const targetId = field.getAttribute('data-print-target');
					const target = document.getElementById(targetId);
					if (target) {
						if (field.tagName === 'SELECT') {
							const selectedOption = field.options[field.selectedIndex];
							target.textContent = selectedOption && field.value !== '' ? selectedOption.text : '';
						} else {
							target.textContent = field.value || '';
						}
					}
				});
			}

			document.querySelectorAll(primaryLayoutSelector + ' .editable-field[data-print-target]').forEach(function(field) {
				field.addEventListener('input', syncEditablePrintValues);
				field.addEventListener('change', function () {
					syncEditablePrintValues();
					syncDesignationValues();
				});
			});

			syncDesignationValues();
			syncEditablePrintValues();

			$('#printFirstBtn').on('click', async function () {
				syncDesignationValues();
				syncEditablePrintValues();
				buildPrintLayoutCopy();
				await waitForCopyImages();
				window.print();
			});

			// Save as PDF
			$('#savePdfBtn').on('click', async function () {
				syncDesignationValues();
				syncEditablePrintValues();
				buildPrintLayoutCopy();
				await waitForCopyImages();
				document.body.classList.add('export-pdf');
				const element = document.querySelector('.doc-container');
				element.classList.add('export-pdf-mode');
				const options = {
					margin: [2.79, 1.52, 2.79, 1.52],
					filename: 'items-for-disposal.pdf',
					jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
				};
				html2pdf().from(element).set(options).save()
					.finally(function () {
						document.body.classList.remove('export-pdf');
						element.classList.remove('export-pdf-mode');
					});
			});

			// Modal functions
			function showModal() {
				document.getElementById('confirmDisposalModal').style.display = 'block';
			}

			function hideModal() {
				document.getElementById('confirmDisposalModal').style.display = 'none';
			}

			// After print dialog closes, show modal
			if (window.matchMedia) {
				var mediaQueryList = window.matchMedia('print');
				mediaQueryList.addListener(function(mql) {
					if (!mql.matches) {
						setTimeout(showModal, 500);
					}
				});
			}
			window.onafterprint = showModal;

			document.getElementById('cancelDisposalBtn').addEventListener('click', hideModal);

			$('#confirmDisposalBtn').on('click', function () {
				// Send all unique IDs in a single request
				var itemIds = @json($disposalItems->pluck('id')->unique()->values());
				console.log('Disposal itemIds (unique):', itemIds);
				if (!itemIds.length) {
					alert('No items selected for disposal.');
					return;
				}
				var payload = {
					item_id: itemIds,
					status: 'disposed',
					_token: '{{ csrf_token() }}'
				};
				console.log('Disposal AJAX payload:', payload);
				$.ajax({
					url: '{{ route('items.updateStatus') }}',
					type: 'POST',
					data: payload,
					success: function (response) {
						hideModal();
						// Auto-refresh /documents tab before closing
						if (window.opener && !window.opener.closed) {
							window.opener.location.reload();
						}
						window.close();
					},
					error: function (xhr) {
						let msg = 'Failed to update item status.';
						if (xhr.responseJSON && xhr.responseJSON.message) {
							msg = xhr.responseJSON.message;
						}
						alert(msg);
					}
				});
			});
		});
	</script>
</body>
</html>
