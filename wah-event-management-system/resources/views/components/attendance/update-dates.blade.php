@props(['attendance'])




<x-popup-modal caller="attendanceModal-{{ $attendance->id }}" title="Edit Date ( {{$attendance->date_on}} )">
    
    <form method="POST" 
    action="{{ route('attendance.update', ['event_participants_id' => $attendance->event_participants_id, 'date_on' => $attendance->date_on]) }}">
        @csrf
        @method('PUT')
 
        <!-- Add your form fields here -->
        <div class="">

            <div class="">
                <input type="checkbox" class="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600" name="hasAttended" value="1" {{ $attendance->hasAttended ? 'checked' : '' }}>
                <label for="hasAttended" class="ml-2 text-md font-medium text-gray-900 dark:text-gray-300"> Has Attended? </label>
                <x-input-error :messages="$errors->get('hasAttended')" class="mt-2" />
            </div>
            
            <div class="mt-5">
                <x-input-label for="hours_attended" :value="__('Hours Attended')" />
                <x-text-input id="hours_attended"  min="0" max="8" class="block mt-1 w-full" type="number" name="hours_attended"  value="{{ $attendance->hours_attended }}" required autofocus   />
                <x-input-error :messages="$errors->get('hours_attended')" class="mt-2" />
            </div>

            <div class="mt-5">
                <x-primary-button type="submit">Update</x-primary-button>
            </div>
        </div>

    </form> 

</x-popup-modal>




