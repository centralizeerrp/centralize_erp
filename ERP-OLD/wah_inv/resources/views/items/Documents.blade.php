
<link rel="icon" href="{{ asset('TAAS.png') }}" type="image/x-icon">
<link href="https://maxcdn.bootstrapcdn.com/bootstrap/4.5.2/css/bootstrap.min.css" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">

<x-app-layout>
	<!-- Notification container for fading notifications -->
	<div class="notification-container"></div>
	<style>
		:root {
			--primary-color: #6420AA;
			--secondary-color: #9B6AD6;
			--surface-color: #ffffff;
			--text-color: #1f2937;
			--muted-text: #6b7280;
		}

		body {
			font-family: 'Poppins', sans-serif;
		}

		.navbar {
			height: 60px;
		}

		.navbar .container-fluid {
			height: 100%;
		}

		.documents-page {
			margin: 80px 20px 20px 230px;
			min-height: auto;
			border-radius: 24px;
			padding: 30px;
			display: flex;
			flex-direction: column;
			background:
				radial-gradient(circle at 85% 15%, rgba(155, 106, 214, 0.28) 0%, rgba(155, 106, 214, 0) 40%),
				radial-gradient(circle at 10% 90%, rgba(100, 32, 170, 0.24) 0%, rgba(100, 32, 170, 0) 45%),
				linear-gradient(135deg, #f7f4fc 0%, #f1eef9 50%, #f7f4fc 100%);
			box-shadow: 0 16px 34px rgba(100, 32, 170, 0.1);
			animation: fadeInUp 0.45s ease;
		}

		.documents-title {
			color: var(--primary-color);
			font-size: 1.9rem;
			font-weight: 800;
			margin-bottom: 6px;
		}

		.documents-subtitle {
			color: var(--muted-text);
			font-size: 0.95rem;
			margin-bottom: 24px;
		}

		.overview-cards {
			display: grid;
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: 14px;
			margin-bottom: 18px;
		}

		.overview-card {
			background: #ffffff;
			border: 1px solid rgba(100, 32, 170, 0.14);
			border-radius: 14px;
			padding: 16px 18px;
			box-shadow: 0 8px 20px rgba(100, 32, 170, 0.1);
		}

		.overview-card .label {
			font-size: 0.86rem;
			font-weight: 600;
			text-transform: uppercase;
			letter-spacing: 0.4px;
			color: var(--muted-text);
		}

		.overview-card .value {
			font-size: 1.85rem;
			font-weight: 800;
			line-height: 1.1;
			margin-top: 6px;
		}

		.overview-card .desc {
			font-size: 0.85rem;
			margin-top: 3px;
			color: #6b7280;
		}

		.overview-card.dispose .value {
			color: #f43f5e;
		}

		.overview-card.donate .value {
			color: #22c55e;
		}

		.overview-card.return .value {
			color: #475569;
		}

		.overview-divider {
			height: 1px;
			width: 100%;
			background: linear-gradient(90deg, rgba(100, 32, 170, 0), rgba(100, 32, 170, 0.3), rgba(100, 32, 170, 0));
			margin: 2px 0 18px;
		}

		.cards {
			display: grid;
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: 15px;
			width: 100%;
		}

		.cards .red {
			background: linear-gradient(135deg, #f43f5e, #fb7185);
		}

		.cards .blue {
			background: linear-gradient(135deg, #3b82f6, #60a5fa);
		}

		.cards .green {
			background: linear-gradient(135deg, #22c55e, #4ade80);
		}

		.cards .violet {
			background: linear-gradient(135deg, #6420AA, #9B6AD6);
		}

		.cards .slate {
			background: linear-gradient(135deg, #475569, #64748b);
		}

		.cards .card {
			appearance: none;
			border: 0;
			display: flex;
			align-items: center;
			justify-content: center;
			flex-direction: column;
			text-align: center;
			min-height: 145px;
			width: 100%;
			border-radius: 14px;
			color: white;
			cursor: pointer;
			transition: transform 400ms ease, filter 400ms ease, box-shadow 400ms ease;
			box-shadow: 0 10px 25px rgba(31, 41, 55, 0.22);
			position: relative;
			overflow: hidden;
		}

		.cards .card::before {
			content: '';
			position: absolute;
			inset: 0;
			background: linear-gradient(120deg, rgba(255, 255, 255, 0.24), rgba(255, 255, 255, 0));
			opacity: 0;
			transition: opacity 300ms ease;
		}

		.cards .card p.tip {
			font-size: 1.2rem;
			font-weight: 700;
			margin: 0;
			position: relative;
			z-index: 1;
		}

		.cards .card p.second-text {
			font-size: 0.92rem;
			opacity: 0.95;
			margin: 8px 0 0;
			position: relative;
			z-index: 1;
		}

		.generate-wrap {
			margin-top: 24px;
			text-align: center;
		}

		.generate-btn {
			background: linear-gradient(135deg, #6420AA, #9B6AD6);
			border: none;
			padding: 11px 34px;
			border-radius: 10px;
			font-size: 1rem;
			font-weight: 600;
			color: #fff;
			box-shadow: 0 10px 22px rgba(100, 32, 170, 0.26);
			transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
		}

		.generate-btn:hover {
			transform: translateY(-2px);
			box-shadow: 0 14px 26px rgba(100, 32, 170, 0.3);
		}

		.generate-btn:disabled {
			opacity: 0.6;
			cursor: not-allowed;
			transform: none;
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

		.cards .card:hover,
		.cards .card:focus-visible {
			transform: scale(1.04, 1.04);
			box-shadow: 0 16px 30px rgba(31, 41, 55, 0.28);
			outline: none;
		}

		.cards .card:hover::before,
		.cards .card:focus-visible::before {
			opacity: 1;
		}

		.cards:hover > .card:not(:hover) {
			filter: blur(2px);
			transform: scale(0.96, 0.96);
		}

		.cards .card.active {
			box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.7), 0 0 0 6px rgba(100, 32, 170, 0.38), 0 16px 30px rgba(31, 41, 55, 0.28);
			transform: scale(1.03, 1.03);
		}

		@keyframes fadeInUp {
			from {
				opacity: 0;
				transform: translateY(18px);
			}
			to {
				opacity: 1;
				transform: translateY(0);
			}
		}

		@media (max-width: 992px) {
			.documents-page {
				margin: 80px 12px 20px 12px;
				padding: 20px;
			}

			.cards {
				grid-template-columns: repeat(2, minmax(0, 1fr));
			}
		}

		@media (max-width: 640px) {
			.overview-cards {
				grid-template-columns: 1fr;
			}

			.cards {
				grid-template-columns: 1fr;
			}
		}
	</style>

	@php
		$disposalCount = $disposalCount ?? 0;
		$donationCount = $donationCount ?? 0;
		$returnCount = $returnCount ?? 0;
	@endphp

	<div class="documents-page">
		<h1 class="documents-title">Documents</h1>
		<p class="documents-subtitle">Select a document template to proceed.</p>





		<div class="overview-cards">
			<div class="overview-card dispose">
				<div class="label">For Disposal</div>
				<div class="value">{{ $disposalCount }}</div>
				<div class="desc">Items currently marked as For Disposal</div>
			</div>

			<div class="overview-card donate">
				<div class="label">For Donation</div>
				<div class="value">{{ $donationCount }}</div>
				<div class="desc">Items currently marked as For Donation</div>
			</div>

			<div class="overview-card return">
				<div class="label">For Return</div>
				<div class="value">{{ $returnCount }}</div>
				<div class="desc">Total records prepared for For Return layout</div>
			</div>
		</div>

		<div class="overview-divider"></div>

		<div class="cards" id="documentsCards">
			<button type="button" class="card red" data-document="Disposed Equipment">
				<p class="tip">Disposed Equipment</p>
				<p class="second-text">Track and print disposal details</p>
			</button>

			<button type="button" class="card green" data-document="Donated Equipment">
				<p class="tip">Items for Donation</p>
				<p class="second-text">Create donation record document</p>
			</button>

			<button type="button" class="card slate" data-document="Returned Equipment">
				<p class="tip">Return Equipment</p>
				<p class="second-text">Review and print return report</p>
			</button>
		</div>

		<div class="generate-wrap">
			<button type="button" id="generateBtn" class="generate-btn" disabled>Generate</button>
		</div>
	</div>

	<script>
		// Fading notification logic (copied from dashboard)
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

		// Show session notifications as fading notification
		@if(session('item_status_notification'))
			showSuccessPopup(@json(session('item_status_notification')));
		@endif
		@if(session('warning'))
			showErrorPopup(@json(session('warning')));
		@endif

		(function () {
			const cards = document.querySelectorAll('#documentsCards .card');
			const generateBtn = document.getElementById('generateBtn');
			const generateNotice = document.getElementById('generateNotice');
			const routeMap = {
				'Disposed Equipment': "{{ route('items.documents.disposal') }}",
				'Donated Equipment': "{{ route('items.documents.donation') }}",
				'Returned Equipment': "{{ route('items.documents.return') }}"
			};
			const countMap = {
				'Disposed Equipment': {{ (int) $disposalCount ?? 0 }},
				'Donated Equipment': {{ (int) $donationCount ?? 0 }},
				'Returned Equipment': {{ (int) $returnCount ?? 0 }}
			};
			let selectedDocument = '';

			cards.forEach((card) => {
				card.addEventListener('click', function () {
					if (generateNotice) {
						generateNotice.classList.add('d-none');
						generateNotice.textContent = '';
					}

					cards.forEach((otherCard) => {
						otherCard.classList.remove('active');
						otherCard.setAttribute('aria-pressed', 'false');
					});

					this.classList.add('active');
					this.setAttribute('aria-pressed', 'true');
					selectedDocument = this.getAttribute('data-document') || '';
					generateBtn.disabled = selectedDocument === '';
				});
			});

			generateBtn.addEventListener('click', function () {
				if (!selectedDocument) {
					return;
				}

				if ((countMap[selectedDocument] || 0) === 0) {
					if (generateNotice) {
						generateNotice.textContent = 'There is nothing to be generated at the moment.';
						generateNotice.classList.remove('d-none');
					}
					return;
				}

				const targetRoute = routeMap[selectedDocument];
				if (targetRoute) {
					window.open(targetRoute, '_blank');
					return;
				}

				alert(selectedDocument + ' document is not wired yet.');
			});
		})();
	</script>
</x-app-layout>
