<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Register</title>
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.3/css/all.min.css" rel="stylesheet">
    <link href="https://stackpath.bootstrapcdn.com/bootstrap/4.5.2/css/bootstrap.min.css" rel="stylesheet">
    <link href="{{ asset('css/app.css') }}" rel="stylesheet">
    <style>
        body {
            font-family: 'Poppins', sans-serif;
            background-color: #f4f6f9;
            height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden; /* Prevent scrolling */
        }

        .card {
            border: none;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
            width: 100%;
            max-width: 900px; /* Wider card for 2 columns */
            overflow: hidden;
        }

        .card-body {
            padding: 2rem 3rem;
        }

        .gradient-custom-2 {
            background: linear-gradient(to right, #6420AA, #9B6AD6);
        }

        .btn-primary {
            background: linear-gradient(to right, #6420AA, #9B6AD6);
            border: none;
            border-radius: 8px;
            padding: 10px;
            font-weight: 600;
            letter-spacing: 0.5px;
            transition: all 0.3s ease;
        }

        .btn-primary:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(100, 32, 170, 0.3);
        }

        .btn-outline-primary {
            color: #6420AA;
            border-color: #6420AA;
            border-radius: 8px;
            font-weight: 500;
        }

        .btn-outline-primary:hover {
            background-color: #6420AA;
            color: white;
        }

        /* Animated Input Styles */
        .input-group-custom {
            position: relative;
            margin-bottom: 1.5rem;
        }

        .input-custom {
            border: solid 1.5px #9e9e9e;
            border-radius: 1rem;
            background: none;
            padding: 0.8rem 1rem;
            font-size: 1rem;
            color: #333;
            transition: border 150ms cubic-bezier(0.4,0,0.2,1);
            width: 100%;
        }

        .user-label {
            position: absolute;
            left: 15px;
            top: 0;
            color: #999;
            pointer-events: none;
            transform: translateY(0.8rem);
            transition: 150ms cubic-bezier(0.4,0,0.2,1);
            background-color: transparent;
        }

        .input-custom:focus, .input-custom:not(:placeholder-shown) {
            outline: none;
            border: 1.5px solid #6420AA;
        }

        .input-custom:focus ~ label, .input-custom:not(:placeholder-shown) ~ label {
            transform: translateY(-50%) scale(0.8);
            background-color: #fff;
            padding: 0 .2em;
            color: #6420AA;
        }

        .form-row {
            display: flex;
            flex-wrap: wrap;
            margin-right: -10px;
            margin-left: -10px;
        }

        .col-half {
            flex: 0 0 50%;
            max-width: 50%;
            padding-right: 10px;
            padding-left: 10px;
        }

        .logo-img {
            width: 120px;
            margin-bottom: 1rem;
        }

        h4 {
            color: #333;
            font-weight: 600;
        }

        h5 {
            color: #000000;
            font-weight: 600;
            font-size: 1.1rem;
            margin-bottom: 1.5rem;
            margin-top: 1rem;
        }

        .text-danger {
            font-size: 0.75rem;
            margin-top: -1rem;
            margin-bottom: 1rem;
            margin-left: 1rem;
        }
        
        /* Responsive adjustments */
        @media (max-width: 768px) {
            body {
                height: auto;
                overflow-y: auto;
                padding: 20px 0;
            }
            .col-half {
                flex: 0 0 100%;
                max-width: 100%;
            }
            .card-body {
                padding: 2rem;
            }
        }
    </style>
</head>

<body>
    <div class="container">
        <div class="row justify-content-center">
            <div class="col-lg-10">
                <div class="card">
                    <div class="card-body">
                        <div class="text-center">
                            <img src="logo.png" class="logo-img" alt="logo">
                            <h4 class="mb-4">Create an Account</h4>
                        </div>

                        <form method="POST" action="{{ route('register') }}">
                            @csrf
                            
                            <h5 class="mb-3">User Information</h5>

                            <div class="form-row">
                                <!-- First Name -->
                                <div class="col-half">
                                    <div class="input-group-custom">
                                        <input type="text" id="fname" name="fname" class="input-custom" placeholder=" " required autofocus autocomplete="fname" value="{{ old('fname') }}" />
                                        <label class="user-label" for="fname">First Name</label>
                                    </div>
                                    @error('fname')
                                        <div class="text-danger">{{ $message }}</div>
                                    @enderror
                                </div>

                                <!-- Last Name -->
                                <div class="col-half">
                                    <div class="input-group-custom">
                                        <input type="text" id="lname" name="lname" class="input-custom" placeholder=" " required autocomplete="lname" value="{{ old('lname') }}" />
                                        <label class="user-label" for="lname">Last Name</label>
                                    </div>
                                    @error('lname')
                                        <div class="text-danger">{{ $message }}</div>
                                    @enderror
                                </div>
                            </div>

                            <div class="form-row">
                                <!-- Middle Name -->
                                <div class="col-half">
                                    <div class="input-group-custom">
                                        <input type="text" id="mname" name="mname" class="input-custom" placeholder=" " autocomplete="mname" value="{{ old('mname') }}" />
                                        <label class="user-label" for="mname">Middle Name (Optional)</label>
                                    </div>
                                    @error('mname')
                                        <div class="text-danger">{{ $message }}</div>
                                    @enderror
                                </div>

                                <!-- Suffix -->
                                <div class="col-half">
                                    <div class="input-group-custom">
                                        <input type="text" id="suffix" name="suffix" class="input-custom" placeholder=" " autocomplete="suffix" value="{{ old('suffix') }}" />
                                        <label class="user-label" for="suffix">Suffix (Optional)</label>
                                    </div>
                                    @error('suffix')
                                        <div class="text-danger">{{ $message }}</div>
                                    @enderror
                                </div>
                            </div>

                            <h5 class="mb-3 mt-2">Account Credentials</h5>

                            <!-- Email -->
                            <div class="input-group-custom">
                                <input type="email" id="email" name="email" class="input-custom" placeholder=" " required autocomplete="username" value="{{ old('email') }}" />
                                <label class="user-label" for="email">Email Address</label>
                            </div>
                            @error('email')
                                <div class="text-danger">{{ $message }}</div>
                            @enderror

                            <div class="form-row">
                                <!-- Password -->
                                <div class="col-half">
                                    <div class="input-group-custom">
                                        <input type="password" id="password" name="password" class="input-custom" placeholder=" " required autocomplete="new-password" />
                                        <label class="user-label" for="password">Password</label>
                                    </div>
                                    @error('password')
                                        <div class="text-danger">{{ $message }}</div>
                                    @enderror
                                </div>

                                <!-- Confirm Password -->
                                <div class="col-half">
                                    <div class="input-group-custom">
                                        <input type="password" id="password_confirmation" name="password_confirmation" class="input-custom" placeholder=" " required autocomplete="new-password" />
                                        <label class="user-label" for="password_confirmation">Confirm Password</label>
                                    </div>
                                    <div id="password-match-error" class="text-danger" style="display:none;">Passwords do not match</div>
                                    @error('password_confirmation')
                                        <div class="text-danger">{{ $message }}</div>
                                    @enderror
                                </div>
                            </div>

                            <div class="text-center pt-1 mb-3">
                                <button type="submit" class="btn btn-primary btn-block fa-lg gradient-custom-2">
                                    Register
                                </button>
                            </div>

                            <div class="text-center pb-4">
                                <a href="{{ route('login') }}" class="text-muted">Already have an account?</a>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script src="https://code.jquery.com/jquery-3.5.1.slim.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/@popperjs/core@2.5.4/dist/umd/popper.min.js"></script>
    <script src="https://stackpath.bootstrapcdn.com/bootstrap/4.5.2/js/bootstrap.min.js"></script>
    <script>
        function checkPasswordMatch() {
            var password = document.getElementById("password").value;
            var confirmPassword = document.getElementById("password_confirmation").value;
            var errorDiv = document.getElementById("password-match-error");
            
            if (confirmPassword.length > 0 && password !== confirmPassword) {
                errorDiv.style.display = "block";
            } else {
                errorDiv.style.display = "none";
            }
        }

        document.getElementById("password").addEventListener("keyup", checkPasswordMatch);
        document.getElementById("password_confirmation").addEventListener("keyup", checkPasswordMatch);
    </script>
</body>

</html>