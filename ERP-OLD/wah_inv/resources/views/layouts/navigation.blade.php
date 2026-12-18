<nav class="navbar navbar-dark fixed-top shadow-sm" style="background-color: indigo;">
    <div class="container-fluid d-flex justify-content-between align-items-center">
        <!-- Menu Toggler -->
        <div>
            <!-- this is for toggling the sidebar (not using this)
            @if(!request()->is('create') && !request()->is('*/edit'))
                <button class="navbar-toggler" type="button" data-toggle="collapse" style="margin-right:10px; border-color: #6420AA; padding: 5px 8px" data-target="#navbarSupportedContent" aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="Toggle navigation" onclick="toggle()">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-layout-sidebar" viewBox="0 0 16 16">
                        <path d="M0 3a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2zm5-1v12h9a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1zM4 2H2a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h2z"/>
                    </svg>
                </button>
            @endif
            -->
            
            <!-- Brand/Logo or Title -->
            <a class="navbar-brand font-weight-bold text-white" >
                WIRELESS ACCESS FOR HEALTH
                <small style="font-size: 12px;" >INVENTORY.</small>
            </a>
        </div>

        <!-- Account -->
        <div class="d-flex align-items-center">
            @guest
                <a class="text-white" href="{{ route('login') }}">{{ __('Login') }}</a>
                @if (Route::has('register'))
                    <a class="text-white" href="{{ route('register') }}">{{ __('Register') }}</a>
                @endif
            @else
                <div class="dropdown">
                    <a id="navigation-dropdown-toggle" class="dropdown-toggle text-white" href="#" role="button" aria-haspopup="true" aria-expanded="false" style="display:flex; align-items:center">
                        <svg xmlns="http://www.w3.org/2000/svg" width="23" height="23" fill="currentColor" class="bi bi-person-circle mr-2" viewBox="0 0 16 16">
                            <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0"/>
                            <path fill-rule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1"/>
                        </svg>
                        {{ Auth::user()->email }}
                    </a>
                    <div class="dropdown-menu dropdown-menu-right" aria-labelledby="navigation-dropdown-toggle">
                        <a class="dropdown-item" href="{{ route('logout') }}"
                            onclick="event.preventDefault(); document.getElementById('logout-form').submit();">
                            {{ __('Logout') }}
                        </a>
                        <form id="logout-form" action="{{ route('logout') }}" method="POST" style="display: none;">
                            @csrf
                        </form>
                    </div>
                </div>
            @endguest
        </div>

        <!-- Sidebar -->
        <div class="collapse navbar-collapse show" id="navbarSupportedContent">
            @if(request()->is('dashboard') || request()->path() === 'items') 
                <x-sidebar/>
            @elseif(request()->is('create') || request()->is('*/edit'))
            @else
                <x-sidebar/>
            @endif
        </div>
    </div>
</nav>

<script>
    function toggle(){
        const mainContent = document.querySelector('.main-content');
        if(mainContent.classList.contains('full')){
            // Open
            mainContent.classList.remove('full');
        } else {
            // Close
            setTimeout(() => {
                mainContent.classList.add('full');
            }, 300);
        }
    }

    // Simple dropdown toggle to avoid Bootstrap JS dependency issues
    document.addEventListener('click', function(event) {
        var isDropdownButton = event.target.closest('#navigation-dropdown-toggle');
        var dropdownMenu = document.querySelector('.dropdown-menu[aria-labelledby="navigation-dropdown-toggle"]');

        if (dropdownMenu) {
            if (isDropdownButton) {
                event.preventDefault();
                dropdownMenu.classList.toggle('show');
            } else if (dropdownMenu.classList.contains('show')) {
                var isClickInside = dropdownMenu.contains(event.target);
                if (!isClickInside) {
                    dropdownMenu.classList.remove('show');
                }
            }
        }
    });
</script>