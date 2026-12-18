<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>QR Scanner | WAHIS</title>
	<link href="https://maxcdn.bootstrapcdn.com/bootstrap/4.5.2/css/bootstrap.min.css" rel="stylesheet">
</head>
<body>
	<div class="container mt-5">
		<h2 class="mb-4">QR Scanner</h2>
		<div class="alert alert-info">This is a placeholder for the QR scanner. Integrate a JS QR library here.</div>
		<img src="https://api.qrserver.com/v1/create-qr-code/?data=SampleQR&size=200x200" alt="QR Code Example" class="mb-3" />
		<br>
		<a href="{{ route('items.asset_management') }}" class="btn btn-secondary mt-3">Back to Asset Management</a>
	</div>
</body>
</html>
