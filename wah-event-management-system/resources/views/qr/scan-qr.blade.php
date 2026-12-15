@extends('layouts.qr')
@section('content')

<style>
    #reader {
        width: 1000px;
    }
    #html5-qrcode-button-camera-start, #html5-qrcode-button-camera-permission{
        color: red;
        border: none;
        cursor: pointer;
        display: inline-block;
        text-align: center;
        text-decoration: underline !important;
        transition: background-color 0.3s;
    }

    #html5-qrcode-anchor-scan-type-change, #html5-qrcode-button-camera-stop {
        color: #fff;
        background-color: #1a5ca1;
        border: none;
        border-radius: 0.25rem;
        padding: 0.5rem 1rem;
        font-size: 0.875rem;
        line-height: 1.25;
        cursor: pointer;
        display: inline-block;
        text-align: center;
        text-decoration: none !important;
        transition: background-color 0.3s;
    }

    #html5-qrcode-anchor-scan-type-change:hover, #html5-qrcode-button-camera-stop:hover, {
        background-color: #1c64b4;
    }

    #html5-qrcode-anchor-scan-type-change:focus, #html5-qrcode-button-camera-stop:focus {
        outline: 2px solid #1c64b4;
        outline-offset: 2px;
    }
</style>

<div class="text-gray-700 dark:text-gray-300 ">

    <div class="flex items-center mt-4 p-6 space-x-2 border-gray-200 rounded-b dark:border-gray-600">
        <div id="result" class="mb-4 text-center text-4xl font-extrabold text-gray-900 md:text-4xl lg:text-5xl dark:text-white">
            <h2>Scan QR Code Here</h2>
        </div>
    </div>

    <div class="mt-5 flex grow justify-center p-6 bg-gray-300 rounded-lg shadow dark:bg-gray-700 ">
        <div id="reader" class="grow flex flex-col items-center relative"> <!-- Add relative class -->
            <!-- Add the QR code scan zone box -->
            <div class="absolute inset-0 border-4 border-green-500 border-opacity-100 pointer-events-none"></div>
        </div>
    </div>

</div>

    <!-- Scripts -->
    <script src="{{ asset('js/qrcode_scanner/html5-qrcode.min.js') }}"></script>
    <script src="{{ asset('js/qrcode_scanner/qrscanner.js') }}"></script>

    <script>
        var html5QrcodeScanner = new Html5QrcodeScanner("reader", { fps: 1, qrbox: 600 });
        html5QrcodeScanner.render(success, error);

        function success(result) {
            document.getElementById('result').innerHTML = `
                <h2>Please Wait...</h2>
            `;

            // Send the QR code result and current date to the server
            var currentDate = new Date().toISOString().split('T')[0];
            var data = { qrResult: result, currentDate: currentDate };

            fetch("{{ route('scan-qr-code') }}", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-CSRF-TOKEN": "{{ csrf_token() }}" // Add CSRF token for Laravel
                },
                body: JSON.stringify(data)
            })
                .then(response => response.json())
                .then(response => {
                    if (response.attendanceChecked && !response.isReapeat) {
                        document.getElementById('result').innerHTML = `
                            <h2>Thank you for attending.</h2>
                            <p>Your attendance has been marked successfully!</p>
                        `;
                    }else if (response.attendanceChecked && response.isReapeat){
                        document.getElementById('result').innerHTML = `
                            <h2>Attendance was already marked.</h2>
                            <p>There is no need to scan the code again</p>
                        `;
                    }else {
                        document.getElementById('result').innerHTML = `
                            <h2>Something went wrong</h2>
                            <p>Failed to mark attendance.</p>
                        `;
                    }
                })
                .catch(error => {
                    console.error('Error:', error);
                    document.getElementById('result').innerHTML = `
                        <h2>Error</h2>
                        <p>Failed to mark attendance. Please try again.</p>
                    `;
                });

            setTimeout(() => {
                document.getElementById('result').innerHTML = `
                    <h2>Scan QR Code Here</h2>
                `;
            }, 5000);
        }

        function error(err) {
            console.error(err);
        }



    </script>
@endsection
