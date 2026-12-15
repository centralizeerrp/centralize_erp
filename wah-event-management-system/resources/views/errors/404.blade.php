@extends('layouts.qr')
@section('content')

<div class=" grow max-w-9xl mx-auto sm:px-6 lg:px-12">
    <div class="flex flex-col  justify-center  ">
        <img class="mx-5  justify-center mt-5 max-h-[45rem] max-w-[45rem]" src="{{ URL::asset('/image/404.png')}}" />
            <div class="text-gray-800 dark:text-white">
                <h1 class=" lg:py-10 text-center text-4xl md:text-4xl lg:text-5xl font-extrabold"> 404 | PAGE NOT FOUND</h1>
            </div>
    </div>
</div>


@endsection
