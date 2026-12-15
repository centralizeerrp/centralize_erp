<!-- Note: doesnt redirect to login/home if accessed through link without auth -->
<x-app-layout>

    <x-slot name="header">
        <h2 class="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">
            {{ __('My Events') }}
        </h2>
    </x-slot>


    <div class="py-12 ">
        <div class="max-w-9xl mx-auto sm:px-6 lg:px-12 ">
            <div class=" " >

               

                <!-- Default table -->
                <div class="flex flex-col bg-white dark:bg-gray-800 shadow-sm sm:rounded-lg">@include('events.tables.default')</div>

                <!-- Table Pagination -->
                <div class="mt-5">{{ $events->links() }} </div>

            </div>
        </div>
     </div>

</x-app-layout>

