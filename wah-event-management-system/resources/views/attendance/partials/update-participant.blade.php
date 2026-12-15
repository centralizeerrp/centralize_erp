<x-popup-modal caller="updateParticipant-{{$participant->id}}" title="Update Participant Data">                
    <!-- Add the form here -->
    <form id="registrationForm" method="POST" action="{{ route('participants.update', $participant->id) }}" >
        @method('PUT')
        @csrf
        <input type="hidden" name="event_code" value="{{ $event->code }}">

        <!-- Name -->
            <div class="grid gap-2 grid-cols-2 ">
                <div class="">
                    <x-input-label for="first_name" :value="__('First Name *')" />
                    <x-text-input id="first_name" class="block mt-1 w-full" type="text" name="first_name" placeholder="Juan" value="{{ $participant->first_name }}" required autofocus autocomplete="first_name" />
                    <x-input-error :messages="$errors->get('first_name')" class="mt-2" />
                </div>

                <div class="">
                    <x-input-label for="last_name" :value="__('Last Name *')" />
                    <x-text-input id="last_name" class="block mt-1 w-full" type="text" name="last_name" placeholder="Dela Cruz" value="{{ $participant->last_name }}" required autofocus autocomplete="last_name" />
                    <x-input-error :messages="$errors->get('last_name')" class="mt-2" />
                </div>
            </div>

            <div class="grid gap-2 grid-cols-5 mt-4">
                <!--  Change in model -->
                <div class="col-span-2">
                    <x-input-label for="middle_initial" :value="__('Middle Initial')" />
                    <x-text-input id="middle_initial" class="block mt-1 w-full" type="text" name="middle_initial" placeholder="D." value="{{ $participant->middle_initial }}" :value="old('middle_initial')" autofocus autocomplete="middle_initial" />
                    <x-input-error :messages="$errors->get('middle_initial')" class="mt-2" />
                </div>

                <div class="col-span-2">
                    <x-input-label for="suffix" :value="__('Suffix')" />
                    <x-dropdowns.suffix-dropdown :selected="$participant->suffix" id="suffix" name="suffix" autofocus autocomplete="suffix" class="block mt-1 w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 rounded-md shadow-sm">
                    </x-dropdowns.suffix-dropdown>
                    <x-input-error :messages="$errors->get('suffix')" class="mt-2" />
                </div>

                <div class="col-span-1">
                    <x-input-label for="age" :value="__('Age')" />
                    <x-text-input id="age" min="14" class="block mt-1 w-full" type="number" name="age"  value="{{ $participant->age }}" placeholder="21" required autofocus autocomplete="age" />
                    <x-input-error :messages="$errors->get('age')" class="mt-2" />
                </div>
            </div>

            <!-- Designation -->
            <div class="mt-4">
                <x-input-label for="designation" :value="__('Designation')" />
                <x-dropdowns.designation-dropdown :selected="$participant->designation" id="designation"  name="designation"  :value="$participant->designation" autofocus autocomplete="designation" class="mt-1 mt-1 border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 rounded-md shadow-sm"/> 
                <x-input-error :messages="$errors->get('designation')" class="mt-2" />
            </div>

            <!-- Gender -->
            <div class="mt-4">
                <x-input-label for="gender" :value="__('Gender')" />
                <x-dropdown-select id="gender" name="gender"  required class="border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 rounded-md shadow-sm">
                    <option disabled selected value>Select Gender</option>
                    <option value="Male" {{ $participant->gender == 'Male' ? 'selected' : '' }}>Male</option>
                    <option value="Female" {{ $participant->gender == 'Female' ? 'selected' : '' }}>Female</option>
                    <option value="Others" {{ $participant->gender == 'Others' ? 'selected' : '' }}>Others</option>
                </x-dropdown-select>
            </div>

            <!-- Email Address -->
            <div class="mt-4">
                <x-input-label for="email" :value="__('Email')" />
                <x-text-input id="email" class="block mt-1 w-full" type="email" name="email" value="{{ $participant->email }}" placeholder="loremipsum@gmail.com" required autocomplete="email" />
                <x-input-error :messages="$errors->get('email')" class="mt-2" />
            </div>

            <!-- Contact Number -->
            <div class="grid gap-2 grid-cols-4 mt-4">
                <div class="col-span-1"> 
                    <x-input-label for="mobile_number" :value="__('Mobile #')" />
                    <x-dropdown-select class="block mt-1 w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 rounded-md shadow-sm">
                        <option disabled selected value>{{ __('+63') }}</option>
                    </x-dropdown-select>
                </div>
                <!-- edit mobile number regex -->
                <div class="col-span-3"> 
                    <x-text-input id="mobile_number" class="block mt-6 w-full" type="tel" pattern="^(09|9)[0-9]{9}$" value="{{ $participant->mobile_number }}" placeholder="09129873456" name="mobile_number" required autocomplete="mobile_number" />
                    <x-input-error :messages="$errors->get('mobile_number')" class="mt-2" />
                </div>
            </div>



            <div class="flex items-center mt-6">
                <x-primary-button class="grow h-12">
                {{ __('Update') }}
                </x-primary-button>
            </div>

        </div>
    </form>
</x-popup-modal>



 