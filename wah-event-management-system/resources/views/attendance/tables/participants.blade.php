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

                <x-custom-button data-modal-target="createParticipant-{{$event->id}}" data-modal-toggle="createParticipant-{{$event->id}}" type="button">
                    <svg class="-ml-1 mr-1.5 w-5 h-5" fill="currentColor" viewbox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                        <path clip-rule="evenodd" fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" />
                    </svg>
                    Add Participant
                </x-custom-button>

                
            </div>
        </div>
    

    <!-- TABLE -->
    <div class="overflow-x-auto ">
            <table id="participantTable" class="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                <thead class="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                    <tr>
                        <th scope="col" class="px-4 py-3">Name</th>
                        <th scope="col" class="px-4 py-3">Email</th>
                        <th scope="col" class="px-4 py-3">Age</th>
                        <th scope="col" class="px-4 py-3">Gender</th>
                        <th scope="col" class="px-4 py-3">Designation</th>
                        <th scope="col" class="px-4 py-3">Mobile</th>
                        <th scope="col" class="px-4 py-3">Attendance</th>
                        <th scope="col" class="px-4 py-3"></th>
                    </tr>
                </thead>
                <tbody>
                    @foreach ($participants as $participant)
                        <tr class="border-b dark:border-gray-700">
                            <td class="px-4 py-3 participant-name">{{ $participant->FullName }}</td>
                            <td class="px-4 py-3 participant-email">{{ $participant->email }}</td>
                            <td class="px-4 py-3 participant-age">{{ $participant->age }}</td>
                            <td class="px-4 py-3 participant-gender">{{ $participant->gender }}</td>
                            <td class="px-4 py-3 participant-designation">{{ $participant->designation }}</td>
                            <td class="px-4 py-3 participant-mobile">{{ $participant->mobile_number }}</td>
                            <td class="attendances">  
                            <!-- Only include attendances by participant that are related to the event  -->
                            @foreach ($participant->eventParticipants->where('event_id', $event->id) as $eventParticipant)
                                <!-- Sorts the attendances by chronological order -->
                                @php
                                    $sortedAttendances = $eventParticipant->attendances->sortBy('date_on');
                                @endphp

                                @foreach ($sortedAttendances as $attendance)
                                <!-- Popup modals are generated first before the indicator buttons -->
                                    <x-attendance.update-dates :attendance="$attendance" /> 
                                    <x-attendance-indicator data-modal-target="attendanceModal-{{ $attendance->id }}" data-modal-toggle="attendanceModal-{{ $attendance->id }}" :attendance="$attendance"/> 
                                @endforeach
                                </td>
                                <!-- Participant Related Actions -->
                                <td class="px-4 py-3 flex items-center justify-center"> <x-participant-actions :eventParticipant="$eventParticipant" :participant="$participant" :event="$event" /></td>
                            @endforeach
                        </tr>
                    @endforeach
                </tbody>
            </table>
        </div>



<!-- CREATE EVENT MODAL -->
@include('attendance.partials.create-participant')


<!-- search functionality 
    will not check multiple pages since backend is not yet configured to do so -->
<script>
    // Function to filter the table rows based on the search input value
    function filterTableRows() {
        const input = document.getElementById('simple-search');
        const filter = input.value.toLowerCase();
        const rows = document.querySelectorAll('#participantTable tbody tr');

        rows.forEach(row => {
            const eventID = row.querySelector('.participant-name').textContent.toLowerCase();
            const eventName = row.querySelector('.participant-email').textContent.toLowerCase();
            const eventStart = row.querySelector('.participant-age').textContent.toLowerCase();
            const eventEnd = row.querySelector('.participant-gender').textContent.toLowerCase();
            const eventType = row.querySelector('.participant-designation').textContent.toLowerCase();
            const eventFacility = row.querySelector('.participant-mobile').textContent.toLowerCase();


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

