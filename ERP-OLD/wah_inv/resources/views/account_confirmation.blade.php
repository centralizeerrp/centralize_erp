<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="{{ asset('css/app.css') }}">
    <title>WAHIS</title>

    <style>
        :root {
            --blue-border: #7e9afb;
            --indigo-solid: #4b0082;
        }

        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Poppins', sans-serif;
            background-color: #f0f4f8;
            height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .container {
            width: 90%;
            max-width: 1000px;
            background: white;
            border: 2px solid var(--blue-border);
            border-radius: 30px;
            box-shadow: 0 20px 50px rgba(0, 0, 0, 0.1);
            display: flex;
            position: relative;
            min-height: 400px;
            padding: 60px;
        }

        .content-section {
            flex: 1.2;
            display: flex;
            flex-direction: column;
            justify-content: center;
            z-index: 2; /* Keeps text above background effects */
        }

        .image-section {
            flex: 1;
            position: relative; /* Essential for the absolute robot */
        }

        /* The "Pop-out" Robot logic */
        .robot-img {
            position: absolute;
            bottom: -60px; /* Aligns with the bottom of the white box */
            right: -40px;  /* Pushes it slightly off the right edge */
            width: 500px;  /* Adjust based on your actual image size */
            height: auto;
            z-index: 3;
        }

        h1 {
            font-size: 2.8rem;
            font-weight: 800;
            color: #1a237e;
            line-height: 1.1;
            margin-bottom: 5px;
        }

        .org {
            font-size: 1.5rem;
            color: #283593;
            font-weight: 700;
            margin-bottom: 25px;
        }

        .description {
            font-size: 1rem;
            color: #555;
            line-height: 1.5;
            margin-bottom: 35px;
            max-width: 450px;
        }

        .button-group {
            display: flex;
            gap: 15px;
        }

        .btn {
            padding: 12px 30px;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 600;
            text-decoration: none;
            transition: 0.3s;
            display: inline-block;
        }

        .btn-primary {
            background-color: var(--indigo-solid);
            color: white;
            border: 1px solid var(--indigo-solid);
        }

        .btn-secondary {
            background-color: white;
            color: var(--indigo-solid);
            border: 1px solid #d1d5db;
        }

        .btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
        }

        /* Responsive Fix */
        @media (max-width: 900px) {
            .container {
                flex-direction: column;
                text-align: center;
                padding: 40px 20px;
                margin-top: 100px;
            }
            .content-section { align-items: center; }
            .description { max-width: 100%; }
            .robot-img {
                position: relative;
                width: 300px;
                bottom: 0;
                right: 0;
                margin: 20px auto 0;
            }
        }
    </style>
</head>
<body>

    <div class="container">
        <div class="content-section">
            <h1>Registration<br>Successful</h1>
            <p class="org">Account Pending Approval</p>

            <p class="description">
                Your account has been created and is now pending administrator approval. Please check back later or contact support. You will receive a notification once your account has been approved.
            </p>

            <div class="button-group">
                <form action="{{ route('logout') }}" method="POST" style="display: inline;">
                    @csrf
                    <button type="submit" class="btn btn-primary">Logout</button>
                </form>
            </div>
        </div>

        <div class="image-section">
            <img src="{{ asset('COSPLAY_HALF.png') }}" 
                 alt="Robot Illustration" 
                 class="robot-img">
        </div>
    </div>

</body>
</html>