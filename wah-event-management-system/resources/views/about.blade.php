<x-app-layout>

<div class="py-12">
<div class=" grow max-w-9xl mx-auto  sm:px-6 lg:px-12">
    <div  class="flex flex-col md:flex-row justify-center bg-white rounded-lg shadow dark:bg-gray-800">
        <img id="img" class="cursor-help mx-12 mt-12  max-h-[30rem] max-w-[30rem] rounded-full " src="{{ URL::asset('/image/pfp(2).png')}}"  />
            <div class="text-gray-800 dark:text-white">

                <h1 class=" lg:py-10 text-center text-4xl md:text-4xl lg:text-5xl font-extrabold"> ABOUT US </h1>
                <p class="px-12"> Lorem ipsum dolor sit amet, consectetur adipiscing elit. Fusce eget posuere justo. 
                    Duis non ligula et odio dapibus scelerisque. Curabitur nec diam a massa iaculis dignissim. Integer tincidunt, 
                    purus non scelerisque ultrices, velit lectus viverra libero, eu suscipit justo lectus ut metus.
                    Vestibulum feugiat a arcu nec tempor. Nulla vitae efficitur quam. In sit amet justo et sapien luctus laoreet. 
                    Quisque nec enim quis odio convallis ullamcorper. Duis fermentum neque eget augue gravida feugiat. 
                    Maecenas non nisl ut ex posuere aliquet nec eget mauris.
                </p>

                <p class="mt-2 px-12"> Proin a varius ante, eget vehicula nunc. Integer interdum, ex sit amet congue convallis, 
                    libero metus dapibus ex, vel iaculis velit odio nec elit. 
                    Curabitur eget facilisis libero, vel aliquet odio. Curabitur eu tellus ut arcu feugiat bibendum. Nam nec ullamcorper ex.
                    Fusce nec nunc eget neque imperdiet ultrices in in justo. Sed facilisis ligula in urna congue, a feugiat orci commodo.
                    Duis eu malesuada nunc. Fusce eget urna tincidunt, consequat est nec, efficitur turpis. Nulla facilisi. 
                    Sed nec interdum urna, quis rhoncus ipsum 
                </p>

                <p class="mt-2 px-12"> Proin a varius ante, eget vehicula nunc. Integer interdum, ex sit amet congue convallis, 
                    libero metus dapibus ex, vel iaculis velit odio nec elit. 
                    Curabitur eget facilisis libero, vel aliquet odio. Curabitur eu tellus ut arcu feugiat bibendum. Nam nec ullamcorper ex.
                    Fusce nec nunc eget neque imperdiet ultrices in in justo. Sed facilisis ligula in urna congue, a feugiat orci commodo.
                    Duis eu malesuada nunc. Fusce eget urna tincidunt, consequat est nec, efficitur turpis. Nulla facilisi. 
                    Sed nec interdum urna, quis rhoncus ipsum 
                </p>

                <p class="py-5 px-12 text-end"> - TSU OJT TEAM</p>
            </div>
        </div>
    </div>
</div>

</x-app-layout>
<script>
    // JavaScript for changing image source on hover
    var imgElement = document.getElementById("img");

    imgElement.addEventListener("mouseover", function() {
        imgElement.src = "{{ URL::asset('/image/pfp.png')}}";
    });

    imgElement.addEventListener("mouseout", function() {
        imgElement.src = "{{ URL::asset('/image/pfp(2).png')}}";
    });
</script>
