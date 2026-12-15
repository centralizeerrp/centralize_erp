@props(['event'])

<button id="benq-ex2710q-dropdown-button-{{ $event->id }}" data-dropdown-toggle="benq-ex2710q-dropdown-{{ $event->id }}" class="inline-flex items-center p-0.5 text-sm font-medium text-center text-gray-500 hover:text-gray-800 rounded-lg focus:outline-none dark:text-gray-400 dark:hover:text-gray-100" type="button">
    <svg class="w-5 h-5" aria-hidden="true" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 10a2 2 0 11-4 0 2 2 0 014 0zM12 10a2 2 0 11-4 0 2 2 0 014 0zM16 12a2 2 0 100-4 2 2 0 000 4z" />
    </svg>
</button>

<div id="benq-ex2710q-dropdown-{{ $event->id }}" class="hidden z-10 w-44 bg-white rounded divide-y divide-gray-100 shadow dark:bg-gray-700 dark:divide-gray-600">
    <ul class="py-1 text-sm text-gray-700 dark:text-gray-200" aria-labelledby="benq-ex2710q-dropdown-button-{{ $event->id }}">
        <li>
        <a href="{{ route('attendance.view', ['eventCode' => $event->id]) }}" class="block py-2 px-4 hover:bg-gray-100 dark:hover:bg-gray-600 dark:hover:text-white">Show</a>
        </li>
        @if ($event->status  != 'Finished')
            <li>
                <a href="#" data-modal-target="getLink-{{ $event->id }}" data-modal-toggle="getLink-{{ $event->id }}" class="block py-2 px-4 hover:bg-gray-100 dark:hover:bg-gray-600 dark:hover:text-white">Get Link</a>
            </li>
            <li>
                <a href="#" data-modal-target="updateModal-{{ $event->id }}" data-modal-toggle="updateModal-{{ $event->id }}" class="block py-2 px-4 hover:bg-gray-100 dark:hover:bg-gray-600 dark:hover:text-white">Edit</a>
            </li>
        @endif
    </ul>
    @if ($event->status  != 'Finished')
        <div class="py-1">
            <form action="{{ route('events.destroy', $event->id) }}" method="POST" style="display: inline-block;">
                @csrf
                @method('DELETE')
                <button type="submit" class="block py-2 px-4 text-sm text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-gray-200 dark:hover:text-white" onclick="return confirm('Are you sure you want to delete this event?')">Delete</button>
            </form>
        </div>
    @endif
</div>

<!-- May also be a possible cause of load time increase -->
@include('events.partials.update-events-information-form')

<!-- THIS IS A PRIMARY CAUSE OF THE LOAD TIME -->
<!-- * it accesses multiple js files for each created QR code -->
<!-- * redo this implementation -->
<!-- * not having pagination will cause an 'Out Of Memory' error -->
@include('qr.view-qr')
