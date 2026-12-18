<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>Equipment Receipt Form</title>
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

		.inline-fill {
			display: inline-block;
			min-width: 180px;
			border-bottom: 1px solid #000;
			vertical-align: baseline;
		}

		.inline-fill .editable-field {
			display: inline-block;
			width: 180px;
			padding: 0 2px;
			border: none;
			background: transparent;
			font-size: 11px;
		}

		.inline-fill .editable-field:hover,
		.inline-fill .editable-field:focus {
			background: transparent;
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

		.signature-table .editable-print {
			min-height: 16px;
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

		.sig-line .editable-field {
			width: 100%;
			border: none;
			background: transparent;
			padding: 0;
		}

		.sig-line .editable-field:hover,
		.sig-line .editable-field:focus {
			background: transparent;
		}

		.two-column-container {
			display: table;
			width: 100%;
			margin-bottom: 20px;
		}

		.two-column {
			display: table-cell;
			width: 50%;
			padding-right: 20px;
			vertical-align: top;
		}

		.two-column:last-child {
			padding-right: 0;
			padding-left: 20px;
		}

		.section-box {
			border: 1px solid #000;
			padding: 10px;
		}

		.section-label {
			font-weight: bold;
			font-size: 12px;
			margin-bottom: 10px;
		}

		.form-row {
			margin-bottom: 10px;
			display: flex;
			align-items: center;
			font-size: 11px;
		}

		.form-row label {
			font-weight: bold;
			width: 100px;
			flex-shrink: 0;
		}

		.form-row .line {
			flex: 1;
			border-bottom: 1px solid #000;
			min-height: 18px;
			margin-left: 8px;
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

		.editable-print {
			display: none;
			white-space: normal;
			word-break: break-word;
		}

		.export-pdf .editable-field {
			display: none !important;
		}

		.doc-container.export-pdf-mode .editable-field {
			display: none !important;
		}

		.export-pdf .inline-fill .editable-field {
			display: none !important;
		}

		.doc-container.export-pdf-mode .inline-fill .editable-field {
			display: none !important;
		}

		.export-pdf .editable-print {
			display: block !important;
		}

		.doc-container.export-pdf-mode .editable-print {
			display: block !important;
		}

		.export-pdf .inline-fill .editable-print {
			display: inline-block !important;
			min-width: 180px;
		}

		.doc-container.export-pdf-mode .inline-fill .editable-print {
			display: inline-block !important;
			min-width: 180px;
		}

		.export-pdf .designation-screen {
			display: none !important;
		}

		.doc-container.export-pdf-mode .designation-screen {
			display: none !important;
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

			.inline-fill .editable-field {
				display: none;
			}

			.editable-print {
				display: block;
			}

			.inline-fill .editable-print {
				display: inline-block;
				min-width: 180px;
			}

			.designation-screen {
				display: none;
			}
		}
	</style>
</head>
<body>
	@php
$returnItems = collect($returnItems ?? ($itemsForReturn ?? []));
$rowCount = max(1, $returnItems->count());
$signatoryUsers = collect($signatoryUsers ?? []);
$adminSignatoryUsers = $signatoryUsers
	->filter(function ($user) {
		$isApproved = is_array($user) ? ($user['is_approved'] ?? 0) : ($user->is_approved ?? 0);
		return (int) $isApproved > 1;
	})
	->values();
if ($adminSignatoryUsers->isEmpty()) {
	$adminSignatoryUsers = $signatoryUsers;
}
$signatoryOptions = $adminSignatoryUsers->map(function ($user) {
	$firstName = is_array($user) ? ($user['fname'] ?? '') : ($user->fname ?? '');
	$lastName = is_array($user) ? ($user['lname'] ?? '') : ($user->lname ?? '');
	$positionRaw = is_array($user) ? ($user['position'] ?? '') : ($user->position ?? '');
	$position = trim(preg_replace('/\s+/u', ' ', (string) $positionRaw));

	$positionWords = preg_split('/\s+/u', $position, -1, PREG_SPLIT_NO_EMPTY);
	if (is_array($positionWords) && count($positionWords) >= 4 && count($positionWords) % 2 === 0) {
		$half = (int) (count($positionWords) / 2);
		$firstHalf = array_slice($positionWords, 0, $half);
		$secondHalf = array_slice($positionWords, $half);
		$normalize = function (array $parts) {
			$joined = strtolower(implode(' ', $parts));
			return preg_replace('/[^a-z0-9]/', '', $joined);
		};

		if ($normalize($firstHalf) === $normalize($secondHalf)) {
			$position = implode(' ', $firstHalf);
		}
	}

	$position = preg_replace('/^(.+?)\s+\1$/u', '$1', $position);
	$fullName = trim($firstName . ' ' . $lastName);
	return [
		'name' => $fullName,
		'position' => $position,
	];
})->filter(function ($option) {
	return $option['name'] !== '';
})->unique('name')->values();
$companyName = $companyName ?? 'Wireless Accesss for Health';
$dateText = $dateText ?? now()->format('m/d/Y');
	@endphp

	<div class="doc-container">
		<div class="print-layout" id="printLayoutPrimary">
			<!-- Header -->
			<div class="header-box">
				<div class="header-logo">
					<img src="{{ asset('logo.png') }}" alt="Company Logo">
				</div>
				<div class="header-text">
					<h1>{{ $companyName }}</h1>
					<h2>Equipment Receipt Form</h2>
				</div>
			</div>

			<!-- Description -->
			<div class="description-text">
				Please complete the following form upon receipt of any company equipment. A copy of this form will be kept on your personnel file and used to monitor the return of any equipment should you leave the Company. Each completed form should be returned to
				<span class="inline-fill">
					<input type="text" value="" class="editable-field" data-print-target="return-to-name">
					<span id="return-to-name" class="editable-print"></span>
				</span>.
			</div>

		<!-- Equipment Section -->
		<div class="section-title">Equipment</div>
		<table class="equipment-table">
			<thead>
				<tr>
					<th style="width: 50%;">Description</th>
					<th style="width: 10%;">WAH Item ID</th>
					<th style="width: 10%;">PGT Item ID</th>
					<th style="width: 30%;">Condition</th>
				</tr>
			</thead>
			<tbody>
				@for ($i = 0; $i < $rowCount; $i++)
					@php
	$row = $returnItems[$i] ?? null;
	if (is_array($row)) {
		$brand = $row['brand'] ?? '';
		$equipment = $row['equipment'] ?? ($row['name'] ?? '');
		$itemDescription = $row['description'] ?? '';
		$itemId = $row['item_id'] ?? ($row['id'] ?? '');
		$pgtItemId = $row['pgt_item_id'] ?? '';
		$condition = $row['condition'] ?? '';
	} else {
		$brand = $row->brand ?? ($row->item->brand ?? '');
		$equipment = $row->equipment ?? ($row->name ?? ($row->item->name ?? ''));
		$itemDescription = $row->description ?? ($row->item->description ?? '');
		$itemId = $row->item_id ?? ($row->id ?? '');
		$pgtItemId = $row->pgt_item_id ?? '';
		$condition = $row->condition ?? '';
	}
	$baseName = trim(collect([$brand, $equipment])->filter()->implode(' '));
	$description = $itemDescription !== ''
		? trim($baseName . ' (' . $itemDescription . ')')
		: $baseName;
					@endphp
					<tr>
						<td>
							@if($i < $returnItems->count())
								{{ $description }}
							@endif
						</td>
						<td>
							@if($i < $returnItems->count())
								{{ $itemId }}
							@endif
						</td>
						<td>
							@if($i < $returnItems->count())
								<input type="text" value="{{ $pgtItemId }}" class="editable-field" data-print-target="pgt-item-id-{{ $i }}">
								<span id="pgt-item-id-{{ $i }}" class="editable-print">{{ $pgtItemId }}</span>
							@endif
						</td>
						<td>
							@if($i < $returnItems->count())
								<input type="text" value="{{ $condition }}" class="editable-field" data-print-target="condition-{{ $i }}">
								<span id="condition-{{ $i }}" class="editable-print">{{ $condition }}</span>
							@endif
						</td>
					</tr>
				@endfor
			</tbody>
		</table>

			<!-- Signature Table -->
			<table class="signature-table">
			<thead>
				<tr>
					<th style="width: 33.33%;">Returned By:</th>
					<th style="width: 33.33%;">Noted By:</th>
					<th style="width: 33.33%;">Received By:</th>
				</tr>
			</thead>
			<tbody>
				<tr>
					<td>
						<div class="sig-row">
							<span class="sig-label">Signature:</span>
							<span class="sig-line">
								<input type="text" value="" class="editable-field" data-print-target="approved-signature">
								<span id="approved-signature" class="editable-print"></span>
							</span>
						</div>
					</td>
					<td>
						<div class="sig-row">
							<span class="sig-label">Signature:</span>
							<span class="sig-line">
								<input type="text" value="" class="editable-field" data-print-target="checked-signature">
								<span id="checked-signature" class="editable-print"></span>
							</span>
						</div>
					</td>
					<td>
						<div class="sig-row">
							<span class="sig-label">Signature:</span>
							<span class="sig-line">
								<input type="text" value="" class="editable-field" data-print-target="received-signature">
								<span id="received-signature" class="editable-print"></span>
							</span>
						</div>
					</td>
				</tr>
				<tr>
					<td>
						<div class="sig-row">
							<span class="sig-label">Printed Name:</span>
							<span class="sig-line">
								<select class="editable-field" data-print-target="approved-name" data-designation-target="approved-designation-screen" data-designation-print-target="approved-designation-print">
							<option value="">Select account</option>
							@foreach ($signatoryOptions as $option)
								<option value="{{ $option['name'] }}" data-position="{{ $option['position'] }}">{{ $option['name'] }}</option>
							@endforeach
						</select>
								<span id="approved-name" class="editable-print"></span>
							</span>
						</div>
					</td>
					<td>
						<div class="sig-row">
							<span class="sig-label">Printed Name:</span>
							<span class="sig-line">
								<select class="editable-field" data-print-target="checked-name" data-designation-target="checked-designation-screen" data-designation-print-target="checked-designation-print">
									<option value="">Select account</option>
									@foreach ($signatoryOptions as $option)
										<option value="{{ $option['name'] }}" data-position="{{ $option['position'] }}">{{ $option['name'] }}</option>
									@endforeach
								</select>
								<span id="checked-name" class="editable-print"></span>
							</span>
						</div>
					</td>
					<td>
						<div class="sig-row">
							<span class="sig-label">Printed Name:</span>
							<span class="sig-line">
								<input type="text" value="" class="editable-field" data-print-target="received-name">
								<span id="received-name" class="editable-print"></span>
							</span>
						</div>
					</td>
				</tr>
				<tr>
					<td>
						<div class="sig-row">
							<span class="sig-label">Designation:</span>
							<span class="sig-line">
								<span id="approved-designation-screen" class="designation-screen"></span>
								<span id="approved-designation-print" class="editable-print"></span>
							</span>
						</div>
					</td>
					<td>
						<div class="sig-row">
							<span class="sig-label">Designation:</span>
							<span class="sig-line">
								<span id="checked-designation-screen" class="designation-screen"></span>
								<span id="checked-designation-print" class="editable-print"></span>
							</span>
						</div>
					</td>
					<td>
						<div class="sig-row">
							<span class="sig-label">Designation:</span>
							<span class="sig-line">
								<input type="text" value="" class="editable-field" data-print-target="received-designation">
								<span id="received-designation" class="editable-print"></span>
							</span>
						</div>
					</td>
				</tr>
			</tbody>
			</table>
		</div>

		<div class="print-copy-separator" aria-hidden="true"></div>
		<div class="print-only-copy-layout" id="printLayoutCopy"></div>

		<!-- Print Button -->
		<div class="print-btn-wrap">
			<button type="button" class="print-btn" id="printBtn">Print</button>
			<button type="button" class="pdf-btn" id="savePdfBtn">Save as PDF</button>
		</div>
	</div>

	<!-- Modal -->
	<div id="confirmReturnModal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000;">
		<div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; padding: 30px; border-radius: 4px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); min-width: 350px;">
			<h5 style="margin: 0 0 15px; font-size: 18px; font-weight: bold;">Confirm Return</h5>
			<p style="margin: 0 0 25px; font-size: 14px;">Are you sure you want to mark this item as <strong>returned</strong>?</p>
			<div style="display: flex; gap: 10px; justify-content: flex-end;">
				<button id="cancelReturnBtn" style="padding: 8px 16px; border: 1px solid #ccc; background: #f5f5f5; border-radius: 4px; cursor: pointer;">Cancel</button>
				<button id="confirmReturnBtn" style="padding: 8px 16px; background: #198754; color: white; border: none; border-radius: 4px; cursor: pointer;">Confirm Return</button>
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
					const printId = field.getAttribute('data-designation-print-target');
					const selectedOption = field.options[field.selectedIndex];
					const position = selectedOption ? (selectedOption.getAttribute('data-position') || '') : '';
					const screenTarget = document.getElementById(screenId);
					const printTarget = document.getElementById(printId);
					if (screenTarget) {
						screenTarget.textContent = position;
					}
					if (printTarget) {
						printTarget.textContent = position;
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

			$('#printBtn').on('click', async function () {
				syncDesignationValues();
				syncEditablePrintValues();
				buildPrintLayoutCopy();
				await waitForCopyImages();
				window.print();
			});

			function showModal() {
				document.getElementById('confirmReturnModal').style.display = 'block';
			}

			function hideModal() {
				document.getElementById('confirmReturnModal').style.display = 'none';
			}

			document.getElementById('cancelReturnBtn').addEventListener('click', hideModal);

			if (window.matchMedia) {
				var mediaQueryList = window.matchMedia('print');
				mediaQueryList.addListener(function(mql) {
					if (!mql.matches) {
						setTimeout(showModal, 500);
					}
				});
			}
			window.onafterprint = showModal;

			$('#confirmReturnBtn').on('click', function () {
				var itemIds = @json($returnItems->map(function ($item) {
					if (is_array($item)) {
						return $item['id'] ?? ($item['item_id'] ?? null);
					}
					return $item->id ?? ($item->item_id ?? null);
				})->filter()->unique()->values());

				if (!itemIds.length) {
					alert('No items selected for return.');
					return;
				}

				var payload = {
					item_id: itemIds,
					status: 'returned',
					_token: '{{ csrf_token() }}'
				};

				$.ajax({
					url: '{{ route('items.updateStatus') }}',
					type: 'POST',
					data: payload,
					success: function () {
						hideModal();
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
					filename: 'equipment-receipt-form.pdf',
					image: { type: 'jpeg', quality: 0.98 },
					html2canvas: { scale: 2, useCORS: true },
					jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
				};

				html2pdf()
					.from(element)
					.set(options)
					.save()
					.finally(function () {
						document.body.classList.remove('export-pdf');
						element.classList.remove('export-pdf-mode');
					});
			});
		});
	</script>
</body>
</html>
