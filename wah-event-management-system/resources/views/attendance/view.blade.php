<!-- Note: doesnt redirect to login/home if accessed through link without auth -->
<x-app-layout>
    <!-- Header -->

    <x-slot name="header">
        <h2 class="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">
            {{ __('Attendance') }}
        </h2>
    </x-slot>

    @php
        $registrationLink = route('events.registration-form', ['eventCode' => $event->code]);
    @endphp
    <x-text-input id="eventCode" class="block mt-1 w-full" type="hidden" value="{{ $registrationLink }}" readonly/>

    <div class="py-12">
        <div class="max-w-9xl mx-auto sm:px-6 lg:px-12">
            <div class="" >
                <!-- Event Header -->
                <div class="flex flex-col lg:flex-row">
                <!-- QR Code -->
                <div class="justify-center w-sm max-w-md w-full bg-white rounded-lg shadow dark:bg-gray-800 hover:bg-blue-800 p-4 md:p-6 "> 
                    <div class="qrcode cursor-pointer h-auto max-w-full" id="qrcode_{{ $event->id }}" onclick="redirectTo('{{$registrationLink}}')"></div>
                </div>
                
                <!-- Event Data -->
                <div class="mt-5 lg:mt-0 lg:mx-7 flex flex-col text-gray-900  dark:text-white">
                <!-- Name of Event -->
                    <div class="flex flex-row justify-center lg:justify-start">
                        <h1 class="text-4xl md:text-4xl lg:text-5xl font-extrabold"> {{$event->name}} </h1>
                    </div>
                <!-- Event Data -->
                    <p class="mt-1"> <x-event-status status="{{ $event->status }}" /> </td> </p>
                    <p class="mt-5"> Facility: {{$event->facility}}</p>
                    <p class="mt-5"> Type: {{$event->type}}</p>
                    <p class="mt-5"> {{$event->start_at}} - {{$event->end_at}}</p>
                    
                    <div class="flex mt-5"> 
                        <x-custom-button class=""  data-modal-target="updateModal-{{ $event->id }}" data-modal-toggle="updateModal-{{ $event->id }}">
                            <svg class="w-[18px] h-[18px] text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M18 2h-2V1a1 1 0 0 0-2 0v1h-3V1a1 1 0 0 0-2 0v1H6V1a1 1 0 0 0-2 0v1H2a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2ZM2 18V7h6.7l.4-.409A4.309 4.309 0 0 1 15.753 7H18v11H2Z"/>
                                <path d="M8.139 10.411 5.289 13.3A1 1 0 0 0 5 14v2a1 1 0 0 0 1 1h2a1 1 0 0 0 .7-.288l2.886-2.851-3.447-3.45ZM14 8a2.463 2.463 0 0 0-3.484 0l-.971.983 3.468 3.468.987-.971A2.463 2.463 0 0 0 14 8Z"/>
                            </svg>
                            <p class="mx-2">Edit</p> 
                        </x-custom-button>
                        <form action="{{ route('events.destroy', $event->id) }}" method="POST" style="display: inline-block;">
                            @csrf
                            @method('DELETE')
                            <x-custom-button  type="submit" onclick="return confirm('Are you sure you want to delete this event?')" class="!bg-red-700 hover:!bg-red-800"> 
                                <svg class="w-[18px] h-[18px] text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 18 20">
                                    <path d="M17 4h-4V2a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v2H1a1 1 0 0 0 0 2h1v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6h1a1 1 0 1 0 0-2ZM7 2h4v2H7V2Zm1 14a1 1 0 1 1-2 0V8a1 1 0 0 1 2 0v8Zm4 0a1 1 0 0 1-2 0V8a1 1 0 0 1 2 0v8Z"/>
                                </svg>
                                <p class="mx-1">Delete</p> 
                            </x-custom-button>
                        </form>
                    </div>
                </div>


            </div>   
            </div>
            

  

                <!-- TABLE -->
                <div class="mt-5 flex flex-col bg-white dark:bg-gray-800 shadow-sm sm:rounded-lg" >
                    @include('attendance.tables.participants')

                    
                </div>            
                

                <!-- Table Pagination -->
                <div class="">
                {{ $participants->links() }}
                </div>


            </div>
            @include('events.partials.update-events-information-form')


        </div>
     </div>


     

</x-app-layout>





<script src="https://cdnjs.cloudflare.com/ajax/libs/dom-to-image/2.6.0/dom-to-image.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/FileSaver.js/2.0.5/FileSaver.min.js"></script>
<script type="text/javascript" src="{{ asset('js/qrcode_generator/qrcode.min.js') }}"></script>
<script type="text/javascript" src="{{ asset('js/qrcode_generator/qrcode.js') }}"></script>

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
        var elText = document.getElementById("eventCode");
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


<script>
    function redirectTo(url) {
        const newTab = window.open(url, '_blank');
            newTab.focus();
    }
</script>