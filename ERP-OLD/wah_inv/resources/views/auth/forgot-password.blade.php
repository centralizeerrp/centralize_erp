<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="csrf-token" content="{{ csrf_token() }}">
  <title>Forgot Password</title>

  <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.3/css/all.min.css" rel="stylesheet">
  <link href="https://stackpath.bootstrapcdn.com/bootstrap/4.5.2/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">

  <style>
    body {
        font-family: 'Poppins', sans-serif;
        background-color: #f4f6f9;
        height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .gradient-custom-2 {
      background: linear-gradient(to right, #6420AA, #9B6AD6);
    }

    .card {
      border: none;
      border-radius: 15px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
      width: 100%;
      overflow: hidden;
    }

    .custom-container {
      max-width: 1140px;
      margin: auto;
      padding: 0 15px;
    }

    .btn-primary {
        background: linear-gradient(to right, #6420AA, #9B6AD6);
        border: none;
        border-radius: 8px;
        padding: 12px;
        font-weight: 600;
        letter-spacing: 0.5px;
        transition: all 0.3s ease;
    }

    .btn-primary:hover {
        transform: translateY(-2px);
        box-shadow: 0 5px 15px rgba(100, 32, 170, 0.3);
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
        padding: 1rem;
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
        transform: translateY(1rem);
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

    @media (min-width: 768px) {
      .gradient-form {
        height: 100vh !important;
        display: flex;
        align-items: center;
      }
    }

    @media (min-width: 769px) {
      .gradient-custom-2 {
        border-top-right-radius: 15px;
        border-bottom-right-radius: 15px;
      }
    }
  </style>
</head>
<body>

<section class="h-100 gradient-form">
  <div class="container h-100 custom-container">
    <div class="row d-flex justify-content-center align-items-center h-100">
      <div class="col-xl-10">
        <div class="card rounded-3 text-black">
          <div class="row g-0">
            <div class="col-lg-6">
              <div class="card-body pl-3 pr-2 p-y-5 mx-md-4">

                <div class="text-center">
                  <img src="logo.png" style="width: 185px;" alt="logo">
                  <h4 class="mt-1 mb-5 pb-1">Reset Your Password</h4>
                </div>

                @if (session('status'))
                  <div class="alert alert-success">
                    {{ session('status') }}
                  </div>
                @endif

                <form method="POST" action="{{ route('password.email') }}">
                  @csrf

                  <div class="input-group-custom mb-4">
                    <input type="email" id="email" name="email" class="input-custom"
                      placeholder=" " required autofocus value="{{ old('email') }}" />
                    <label class="user-label" for="email">{{ __('Email Address') }}</label>
                    @error('email')
                      <div class="text-danger small mt-1">{{ $message }}</div>
                    @enderror
                  </div>

                  <div class="text-center pt-1 mb-5 pb-1">
                    <button type="submit" class="btn btn-primary btn-block fa-lg gradient-custom-2 mb-3">
                      {{ __('Send Password Reset Link') }}
                    </button>
                    <a href="{{ route('login') }}" class="text-muted">{{ __('Back to Login') }}</a>
                  </div>
                </form>

              </div>
            </div>
            <div class="col-lg-6 d-flex align-items-center gradient-custom-2">
              <div class="text-white px-3 py-4 p-md-5 mx-md-4">
                <h4 class="mb-4">Forgot your password?</h4>
                <p class="small mb-0">Don't worry. Just enter your email and we'll send you a reset link so you can set a new one.</p><br>
                <p>WAH helps you securely manage your account and password with confidence.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<script src="https://code.jquery.com/jquery-3.5.1.slim.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@popperjs/core@2.5.4/dist/umd/popper.min.js"></script>
<script src="https://stackpath.bootstrapcdn.com/bootstrap/4.5.2/js/bootstrap.min.js"></script>

</body>
</html>