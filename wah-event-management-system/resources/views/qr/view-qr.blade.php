<!-- Main modal -->
<x-popup-modal caller="getLink-{{ $event->id }}" title="{{ $event-> name }}  ( Event Link )">   

            <!-- Modal body -->
            <div class="p-6 space-y-6">

                @php
                    $registrationLink = route('events.registration-form', ['eventCode' => $event->code]);
                @endphp

                <!-- <input type="hidden" id="" value="" readonly/> -->
                <x-text-input id="{{ $event->code }}" class="block mt-1 w-full" type="text" value="{{ $registrationLink }}" readonly/>
                
                <div id="qrcode" class="flex justify-center">
                    <div class="qrcode" id="qrcode_{{ $event->id }}"></div>
                </div>

            </div>
    
            <!-- Modal footer -->
            <div class="flex items-center p-6 space-x-2 border-t border-gray-200 rounded-b dark:border-gray-600">
                <x-custom-button type="button" id="downloadBtn" >Download</x-custom-button>
                <x-custom-button type="button" onclick="redirectTo('{{$registrationLink}}')"> Check Form </x-custom-button>
            </div>
</x-popup-modal>

<script src="https://cdnjs.cloudflare.com/ajax/libs/dom-to-image/2.6.0/dom-to-image.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/FileSaver.js/2.0.5/FileSaver.min.js"></script>
<!-- Include QRCode Generator JS files -->
<script type="text/javascript" src="{{ asset('js/qrcode_generator/qrcode.min.js') }}"></script>
<script type="text/javascript" src="{{ asset('js/qrcode_generator/qrcode.js') }}"></script>
<!-- <script type="text/javascript" src="{{ asset('js/qrcode_generator/qrgen.js') }}"></script> // NOT USED -->
<script type="text/javascript" src="{{ asset('js/qrcode_generator/qrdownload.js') }}"></script>

<!-- TEST QR GENERATION -->
<script>
    var eventCode = "{{ $event->code }}";
    var eventQRCodeElement = document.getElementById("qrcode_{{ $event->id }}");
    console.log();
    // JavaScript function to generate QR code and update HTML element
    var qrcode = new QRCode(eventQRCodeElement, {
        width: 500,
        height: 500
    });

    function makeCode() {
        var elText = document.getElementById("{{ $event->code }}");
        if (!elText.value) {
            alert("Input a text");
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


<!-- Simple redirect script for the button kekw keeping the aesthetics lol -->
<script>
    function redirectTo(url) {
        const newTab = window.open(url, '_blank');
            newTab.focus();
    }
</script>