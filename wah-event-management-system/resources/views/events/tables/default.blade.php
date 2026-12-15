<div class="bg-white dark:bg-gray-800 relative  sm:rounded-lg overflow-hidden">
            <div class="flex flex-col md:flex-row items-center justify-between space-y-3 md:space-y-0 md:space-x-4 p-4">
                <div class="w-full md:w-1/2">
                    <form class="flex items-center">
                        <label for="simple-search" class="sr-only">Search</label>
                        <div class="relative w-full">
                            <div class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                                <svg aria-hidden="true" class="w-5 h-5 text-gray-500 dark:text-gray-400" fill="currentColor" viewbox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                    <path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd" />
                                </svg>
                            </div>
                            <input type="text" id="simple-search" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full pl-10 p-2 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Search" required="">
                        </div>
                    </form>
                </div>

                <x-custom-button data-modal-target="createModal" data-modal-toggle="createModal" type="button">
                    <svg class="-ml-1 mr-1.5 w-5 h-5" fill="currentColor" viewbox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                        <path clip-rule="evenodd" fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" />
                    </svg>
                    Create Event
                </x-custom-button>

                
            </div>
        </div>
    

    <!-- TABLE -->
    <div class="overflow-x-auto">
            <table id="eventTable" class="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                <thead class="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                    <tr>
                        <th scope="col" class="px-4 py-3">ID</th>
                        <th scope="col" class="px-4 py-3">Name</th>
                        <th scope="col" class="px-4 py-3">Start Date</th>
                        <th scope="col" class="px-4 py-3">End Date</th>
                        <th scope="col" class="px-4 py-3">Type</th>
                        <th scope="col" class="px-4 py-3">Facility</th>
                        <th scope="col" class="px-4 py-3">Status</th>
                        <th scope="col" class="px-4 py-3"></th>
                    </tr>
                </thead>
                <tbody>
                    @foreach ($events as $event)
                        <tr class="border-b dark:border-gray-700">
                            <td class="px-4 py-3 event-id">{{ $event->id }}</td>
                            <td class="px-4 py-3 event-name">{{ $event->name }}</td>
                            <td class="px-4 py-3 event-start">{{ $event->start_at }}</td>
                            <td class="px-4 py-3 event-end">{{ $event->end_at }}</td>
                            <td class="px-4 py-3 event-type">{{ $event->type }}</td>
                            <td class="px-4 py-3 event-facility">{{ $event->facility }}</td>
                            <td class="event-status"> <x-event-status status="{{ $event->status }}" /> </td>
                            <td class="px-4 py-3 flex items-center justify-center"> <x-event-actions :event="$event" /></td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        </div>



<!-- CREATE EVENT MODAL -->
@include('events.partials.create-events-form')


<!-- search functionality 
    will not check multiple pages since backend is not yet configured to do so -->
<script>
    // Function to filter the table rows based on the search input value
    function filterTableRows() {
        const input = document.getElementById('simple-search');
        const filter = input.value.toLowerCase();
        const rows = document.querySelectorAll('#eventTable tbody tr');

        rows.forEach(row => {
            const eventID = row.querySelector('.event-id').textContent.toLowerCase();
            const eventName = row.querySelector('.event-name').textContent.toLowerCase();
            const eventStart = row.querySelector('.event-start').textContent.toLowerCase();
            const eventEnd = row.querySelector('.event-end').textContent.toLowerCase();
            const eventType = row.querySelector('.event-type').textContent.toLowerCase();
            const eventFacility = row.querySelector('.event-facility').textContent.toLowerCase();
            const eventStatus = row.querySelector('.event-status').textContent.toLowerCase();

            if (eventID.includes(filter) || eventName.includes(filter) ||
                eventStart.includes(filter) || eventEnd.includes(filter) ||
                eventType.includes(filter) || eventFacility.includes(filter) ||
                eventStatus.includes(filter) ) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    }

    // Add event listener to the search input field
    document.getElementById('simple-search').addEventListener('input', filterTableRows);
</script>
