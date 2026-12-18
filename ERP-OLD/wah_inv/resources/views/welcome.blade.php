<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">
    <title>WAHIS</title>
</head>
<body style="display: flex; height: 100vh; overflow: hidden;"> <style>
        :root {
            --blue: #003cffd1;
        }

        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background-color: #f8f9fa;
            padding: 20px;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .container {
            max-width: 1200px;
            width: 100%;
            margin: 0 auto;
            background: white;
            border: 1px solid var(--blue);
            border-radius: 12px 50px;
            min-height: 500px;
            position: relative;
            overflow: visible; 
            box-shadow: rgba(0, 0, 0, 0.16) 0px 10px 36px 0px, rgba(0, 0, 0, 0.06) 0px 0px 0px 1px;
            display: flex;
        }

        .main-content {
            display: flex;
            width: 100%;
        }

        .content-section {
            flex: 1.2; 
            padding: 0px 0px 0px 75px;
            display: flex;
            flex-direction: column;
            justify-content: center;
            z-index: 2;
        }

        .image-section {
            flex: 0.8;
            position: relative;
            display: flex;
            align-items: flex-end;
            justify-content: flex-end;
        }

        .wahPNG {
            position: absolute;
            right: -40px; 
            width: 590px; 
            height: auto;
            z-index: 5;
        }

        h1 {
            font-size: 3rem;
            font-weight: 700;
            color: indigo;
            line-height: 1.1;
            margin-bottom: 14px;
        }

        .org {
            font-size: 1.8rem;
            color: indigo;
            line-height: 1.1;
            margin-bottom: 24px;
            font-weight: 600;
        }

        .description {
            font-size: 1.1rem;
            color: #4a4a4a;
            line-height: 1.6;
            margin-bottom: 32px;
            max-width: 85%;
        }

        .button-group {
            display: flex;
            gap: 16px;
        }

        .btn {
            padding: 12px 24px;
            border: none;
            border-radius: 6px;
            font-size: 1rem;
            font-weight: 500;
            cursor: pointer;
            transition: all 0.2s ease;
            text-decoration: none;
            display: inline-block;
            text-align: center;
        }

                .btn-primary {
            background-color: indigo;
            color: white;
            transition: 0.18s ease;
        }

        .btn-primary:hover {
            background-color: rgb(100, 2, 171);
            transform: scale(1.03);
        }

        .btn-secondary {
            background-color: transparent;
            color: indigo;
            border: 1px solid #d1d5db;
            transition: 0.18s ease;
        }

        .btn-secondary:hover {
            background-color: #f3f4f6;
            transform: scale(1.03);
        }

        .gradient-text {
            background: linear-gradient(to right, #003cff, indigo);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }

        @media (max-width: 992px) {
            .wahPNG {
                width: 350px;
                right: -20px;
            }
        }

        @media (max-width: 768px) {
            body { overflow: auto; } /* Allow scroll only on small mobile */
            .container { margin: 20px; border-radius: 20px; }
            .main-content { flex-direction: column; }
            .content-section { padding: 40px 24px; }
            .image-section { display: none; }
        }
    </style>

    <div class="container">
        <div class="main-content">
            <div class="content-section">
                <span class="gradient-text">
                    <h1 class="gradient-text">Welcome to the<br>Inventory System</h1>
                    <p class="org">of Wireless Access for Health</p>
                </span>

                <p class="description">
                    Keep track of every item with ease. This system helps manage inventory, monitor quantities, and organize supplies in one dashboard.
                </p>
                
                <div class="button-group">
                @auth
                    @if (auth()->user()->is_approved == 2 || auth()->user()->is_approved == 3)
                        <a href="{{ route('dashboard') }}" class="btn btn-primary">Go to Dashboard</a>
                    @elseif (auth()->user()->is_approved != 2 && auth()->user()->is_approved != 3 && !auth()->user()->is_approved)
                        <a href="{{ route('account_confirmation') }}" class="btn btn-primary">Go to Account Confirmation</a>
                    @else
                        <a href="{{ route('requests.index') }}" class="btn btn-primary">Go to Requests</a>
                    @endif
                @else
                    <a href="{{ route('login') }}" class="btn btn-primary">Login</a>
                    @if (Route::has('register'))
                        <a href="{{ route('register') }}" class="btn btn-secondary">Register</a>
                    @endif
                @endauth
                </div>
            </div> <!-- End of content-section -->

            <div class="image-section">
                <img src="COSPLAY_HALF.png" alt="WAH Characters" class="wahPNG">
            </div> <!-- End of image-section -->
        </div> <!-- End of main-content -->
    </div> <!-- End of container -->
</body>
</html>