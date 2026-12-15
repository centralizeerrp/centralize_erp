<x-guest-layout>
    
    <div class="text-gray-700 dark:text-gray-300 text-center">
        <h1 class="text-2xl" > Event Registration <h1>
        <i class="text-sm">Complete the form to register for the event and receive your attendance code. Thank you! </i>
    </div>

    <form id="registrationForm" method="POST" action="{{ route('events.register', ['eventCode' => $eventCode]) }}">
        @csrf
        <input type="hidden" name="event_code" value="{{ $eventCode }}">

        <!-- Name -->
        
        <div class="grid gap-2 grid-cols-2 mt-8">
            <div class="">
                <x-input-label for="first_name" :value="__('First Name *')" />
                <x-text-input id="first_name" class="block mt-1 w-full" type="text" name="first_name" placeholder="Juan" :value="old('first_name')" required autofocus autocomplete="first_name" />
                <x-input-error :messages="$errors->get('first_name')" class="mt-2" />
            </div>

            <div class="">
                <x-input-label for="last_name" :value="__('Last Name *')" />
                <x-text-input id="last_name" class="block mt-1 w-full" type="text" name="last_name" placeholder="Dela Cruz" :value="old('last_name')" required autofocus autocomplete="last_name" />
                <x-input-error :messages="$errors->get('last_name')" class="mt-2" />
            </div>
        </div>

        <div class="grid gap-2 grid-cols-5 mt-4">
            <!--  Change in model -->
            <div class="col-span-2">
                <x-input-label for="middle_initial" :value="__('Middle Initial')" />
                <x-text-input id="middle_initial" class="block mt-1 w-full" type="text" name="middle_initial" placeholder="D." :value="old('middle_initial')" autofocus autocomplete="middle_initial" />
                <x-input-error :messages="$errors->get('middle_initial')" class="mt-2" />
            </div>

            <div class="col-span-2">
                <x-input-label for="suffix" :value="__('Suffix')" />
                <x-dropdowns.suffix-dropdown :selected="old('suffix')" id="suffix" name="suffix"  :value="old('suffix')" autofocus autocomplete="suffix" class="block mt-1 w-full  border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 rounded-md shadow-sm"/> 
                <x-input-error :messages="$errors->get('suffix')" class="mt-2" />
            </div>

            <div class="col-span-1">
                <x-input-label for="age" :value="__('Age')" />
                <x-text-input id="age" min="14" class="block mt-1 w-full" type="number" name="age" :value="old('age')" placeholder="21" required autofocus autocomplete="age" />
                <x-input-error :messages="$errors->get('age')" class="mt-2" />
            </div>
        </div>

        <!-- Designation -->
        <div class="mt-4">
            <x-input-label for="designation" :value="__('Professional designation / Title')" />
            <x-dropdowns.designation-dropdown :selected="old('designation')" id="designation" class="block mt-1 w-full"  name="designation"  :value="old('designation')" autofocus autocomplete="designation" class="mt-1 mt-1 border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 rounded-md shadow-sm"/> 
            <x-input-error :messages="$errors->get('designation')" class="mt-2" />
        </div>

        <!-- Gender -->
        <div class="mt-4">
            <x-input-label for="gender" :value="__('Gender')" />
            <x-dropdown-select id="gender" name="gender"  required class="border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 rounded-md shadow-sm">
                <option disabled selected value>Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Others">Others</option>
            </x-dropdown-select>
        </div>

        <!-- Email Address -->
        <div class="mt-4">
            <x-input-label for="email" :value="__('Email')" />
            <x-text-input id="email" class="block mt-1 w-full" type="email" name="email" placeholder="loremipsum@gmail.com" :value="old('email')" required autocomplete="email" />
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
                <x-text-input id="mobile_number" class="block mt-6 w-full" type="tel" pattern="^(09|9)[0-9]{9}$" placeholder="09129873456" name="mobile_number" :value="old('mobile_number')" required autocomplete="mobile_number" />
                <x-input-error :messages="$errors->get('mobile_number')" class="mt-2" />
            </div>
        </div>

        <!-- Privacy Statement -->
        <div class="block mt-4">
            <label for="privacy_accept" class="inline-flex items-center">
                <input id="privacy_accept" type="checkbox" class="rounded dark:bg-gray-900 border-gray-300 dark:border-gray-700 
                text-indigo-600 shadow-sm focus:ring-indigo-500 dark:focus:ring-indigo-600 dark:focus:ring-offset-gray-800" name="privacy_accept" required>
                <span class="ml-2 text-sm text-gray-600 dark:text-gray-400">{{ __('I Agree with the') }}</span>
                <a class="ml-1 text-sm text-[#0891ed] hover:text-[#ff9100]" data-modal-target="privacyModal" data-modal-toggle="privacyModal">{{ __('Data Privacy Statement ') }}</a>
            </label>
        </div>

        <div class="flex items-center mt-4">
            <x-primary-button class="grow h-12">
            {{ __('Register') }}
            </x-primary-button>
        </div>


        <div class="flex items-center justify-end mt-4">

        </div>


    </form>

    <!-- Privacy Statement  -->
    <div class="">
        <div class="max-w-xl">
             @include('components.privacy-statement')
        </div>
    </div>
</x-guest-layout>
