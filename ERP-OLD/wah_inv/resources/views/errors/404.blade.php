<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>404 - Page Not Found | WAHIS</title>
    <link rel="icon" href="{{ asset('TAAS.png') }}" type="image/x-icon">
    <link href="https://maxcdn.bootstrapcdn.com/bootstrap/4.5.2/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap"
        rel="stylesheet">
    <style>
        body {
            background-color: #6420AA;
            font-family: 'Poppins', sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
        }

        .container {
            position: relative;
            max-width: 850px;
        }

        .error-card {
            background: white;
            padding: 4rem;
            border-radius: 1.5rem;
            display: flex;
            align-items: center;
            position: relative;
            padding-right: 340px;
            /* Space for the image to not overlap text */
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
        }

        .error-text {
            text-align: left;
        }

        .error-image {
            width: 380px;
            position: absolute;
            top: 50%;
            right: -60px;
            transform: translateY(-41.5%);
        }

        .error-code {
            font-size: 6rem;
            font-weight: bold;
            color: #6420AA;
        }

        .error-message {
            font-size: 1.5rem;
            color: #333;
            margin-bottom: 2rem;
        }

        .btn-primary {
            background-color: #6420AA;
            border-color: #6420AA;
            font-weight: bold;
            padding: 10px 30px;
            border-radius: 50px;
            transition: background-color 0.3s;
        }

        .btn-primary:hover {
            background-color: #824ac2;
            border-color: #824ac2;
        }
    </style>
</head>

<body>
    <div class="container">
        <div class="error-card">
            <div class="error-text">
                <div class="error-code">404</div>
                <div class="error-message">Oops! The page you're looking for could not be found.</div>
                @if (auth()->check())
                    @if (auth()->user()->is_approved == 0)
                        <a href="{{ route('account_confirmation') }}" class="btn btn-primary">Go to Confirmation Page</a>
                    @elseif (auth()->user()->is_approved == 1)
                        <a href="{{ route('requests.index') }}" class="btn btn-primary">Go to View Requests</a>
                    @elseif (in_array(auth()->user()->is_approved, [2, 3]))
                        <a href="{{ route('items.index') }}" class="btn btn-primary">Go to Dashboard</a>
                    @else
                        <a href="{{ url('/') }}" class="btn btn-primary">Go to Homepage</a>
                    @endif
                @else
                    <a href="{{ url('/') }}" class="btn btn-primary">Go to Homepage</a>
                @endif
            </div>
            <img src="{{ asset('juWAHn_thinking.png') }}" alt="Page not found" class="error-image">
        </div>
    </div>
</body>

</html>