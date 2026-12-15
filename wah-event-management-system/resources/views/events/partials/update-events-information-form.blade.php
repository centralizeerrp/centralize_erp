<x-popup-modal caller="updateModal-{{ $event->id }}" title="Update Event">

            <form action="{{ route('events.update', $event->id) }}" method="POST">
                    @csrf
                    @method('put')

                    <div class="mb-3">
                        <label for="name" class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Event Namea</label>
                        <input type="text"class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500  dark:focus:border-blue-500" 
                            placeholder="Sample Events" id="name" name="name" value="{{ $event->name }}" required>
                    </div>


                    <div class="mb-3">
                        <label for="start_at" class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Start Date</label>
                        <x-date-picker id="start_at" name="start_at" value="{{ $event->start_at }}" required/>
                    </div>
                    
                    <div class="mb-3">
                        <label for="end_at" class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">End Date</label>
                        <x-date-picker id="end_at" name="end_at" value="{{ $event->end_at }}" required/>
                    </div>

            
                    <div class="mb-3">
                        <label for="type" class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Type</label>
                        <x-dropdowns.event-types-dropdown  id="type" name="type" :selected="$event->type" required />
                    </div>
                    <!-- FACILITIES -->
                    <div class="mb-3">
                        <label for="facility" class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Facility</label>
                        <input placeholder="Facility Name" type="text" id="facility" name="facility"  value="{{$event->facility}}" required class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500  dark:focus:border-blue-500">
                    </div>


                    <div class="flex justify-end modal-footer">

                                  
                    <x-custom-button class="mt-4 justify-end" type="submit">
                        {{ __('Update Event') }}
                    </x-custom-button>
                </div>
            </form>
        </div>
</x-popup-modal>

<!-- Lazy implmentation for the edit event dates (p.s this has many issues please resolve next time)  -->
<script>
// Used to minimized query errors for creating events

    // Get the start date and end date inputs
    const startDateInput = document.getElementById('start_at');
    const endDateInput = document.getElementById('end_at');

    // Add event listeners to the inputs
    startDateInput.addEventListener('change', validateDates);
    endDateInput.addEventListener('change', validateDates);

// Function to validate the dates
function validateDates() {
    const startDate = new Date(startDateInput.value);
    const endDate = new Date(endDateInput.value);
    const currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);


    // Check if the start date is after the end date
    if (startDate > endDate) {

        console.log(currentDate);
        alert('End date should be after or equal to the start date.');
        startDateInput.value = '';
        endDateInput.value  = '';
    }

}


</script>