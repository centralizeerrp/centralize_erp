@extends('layouts.qr')
@section('content')
<div>
    <div class="text-gray-700 dark:text-gray-300 text-center">
        <h1 class="text-2xl" > Thanks for Registering! </h1>
        <i class="text-sm">This QR Code will serve as your unique id for the event's daily attendance check</i>
    </div>

    <div class="mt-5 flex items-center p-6 bg-gray-300 rounded-lg shadow dark:bg-gray-700 ">
        <x-text-input id="eventCode" class="block mt-1 w-full" type="hidden" value="{{ $participant->attendance_code }}" />
        <div id="qrcode" class="flex justify-center">
            <div class="qrcode" id="xyz"></div>
        </div>
    </div>

    <div class="flex items-center mt-4 p-6 space-x-2 border-t border-gray-200 rounded-b dark:border-gray-600">
        <x-custom-button class="grow h-12" type="button" id="downloadBtn" >Download</x-custom-button>
    </div>
</div>


    <!-- For Download -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/dom-to-image/2.6.0/dom-to-image.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/FileSaver.js/2.0.5/FileSaver.min.js"></script>

    <!-- Include QRCode Generator JS files -->
    <script type="text/javascript" src="{{ asset('js/qrcode_generator/qrcode.min.js') }}"></script>
    <script type="text/javascript" src="{{ asset('js/qrcode_generator/qrcode.js') }}"></script>
    <script type="text/javascript" src="{{ asset('js/qrcode_generator/qrdownload.js') }}"></script>

    <script>
        var eventQRCodeElement = document.getElementById("xyz");

        // JavaScript function to generate QR code and update HTML element
        var qrcode = new QRCode(eventQRCodeElement, {
            width: 500,
            height: 500
        });

        function makeCode() {
            var elText = document.getElementById("eventCode");
            if (!elText.value) {
                alert("No Value");
                elText.focus();
                return;
            }

            qrcode.makeCode(elText.value);
        }

        makeCode();

        $("#eventCode").on("blur", function () {
            makeCode();
        }).on("keydown", function (e) {
            if (e.keyCode == 13) {
                makeCode();
            }
        });
    </script>

@endsection
