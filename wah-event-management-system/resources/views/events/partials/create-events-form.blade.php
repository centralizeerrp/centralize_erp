

<!-- CREATE EVENT -->
<div id="createModal" tabindex="-1" aria-hidden="true" class="fixed top-0 left-0 right-0 z-50 hidden w-full p-4 overflow-x-hidden overflow-y-auto md:inset-0 h-[calc(100%-1rem)] max-h-full">
    <div class="relative w-full max-w-2xl max-h-full">
            <!-- Modal content -->
            <div class="relative bg-white rounded-lg shadow dark:bg-gray-800">
                <!-- Modal header -->
                <div class="flex items-start justify-between p-4 border-b rounded-t dark:border-gray-600">
                    <h3 class="text-xl font-semibold text-gray-900 dark:text-white">
                        Create Event
                    </h3>
                    <button type="button" class="text-gray-400 bg-transparent 
                    hover:bg-gray-200 hover:text-gray-900 
                    rounded-lg text-sm w-8 h-8 
                    ml-auto inline-flex justify-center items-center 
                    dark:hover:bg-gray-600 dark:hover:text-white" 
                    data-modal-hide="createModal">
                        <svg class="w-3 h-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
                            <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"/>
                        </svg>
                        <span class="sr-only">Close modal</span>
                    </button>
                </div>
                <!-- Modal body -->
                <div class="p-6 space-y-6">
                    
                        <!-- Add the form here -->
                        <form action="{{ route('events.store') }}" method="POST">
                            @csrf
                            @method('post')

                            <div class="mb-3">
                                <label for="name" class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Event Name</label>
                                <input type="text"class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" 
                                placeholder="Sample Events" id="name" name="name" required>
                            </div>


                            <div class="mb-3">
                                <label for="start_at" class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Start Date</label>
                                <x-date-picker id="start_at" name="start_at" required value="{{ now()->format('m-d-Y') }}"/> 
                            </div>
                            <div class="mb-3">
                                <label for="end_at" class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">End Date</label>
                                <x-date-picker id="end_at" name="end_at" required value="{{ now()->format('m-d-Y') }}"/>
                            </div>

  
                            <div class="mb-3">
                                <label for="type" class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Type</label>
                                <x-dropdowns.event-types-dropdown  id="type" name="type" selected="type" required />
                            </div>

                            <!-- FACILITIES -->
                            <div class="mb-3">
                                <label for="facility" class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Facility</label>
                                <input placeholder="Facility Name" type="text" id="facility" name="facility" required class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500  dark:focus:border-blue-500">
                            </div>

                            <div class="flex justify-end modal-footer">

                                <!-- CREATE BUTTON -->
                                <x-custom-button class="mt-4 justify-end" type="submit">
                                {{ __('Create Event') }}
                                </x-custom-button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    </div>


    <script type="text/javascript" src="{{ asset('js/date_auth.js') }}"></script>   
    