@extends('layouts.app')

@section('content')
<div class="container">
    <h2>Approve Account</h2>

    <div class="card">
        <div class="card-body">
            <p><strong>Name:</strong> {{ $user->fname }} {{ $user->lname }}</p>
            <p><strong>Email:</strong> {{ $user->email }}</p>
            <p><strong>Created:</strong> {{ $user->created_at ? $user->created_at->format('Y-m-d') : '' }}</p>

            <form action="{{ route('employees.approve.submit', $user->id) }}" method="POST">
                @csrf
                <div class="form-group">
                    <label for="position">Assign Position</label>
                    <select name="position" id="position" class="form-control">
                        @foreach($positions as $pos)
                            <option value="{{ $pos }}">{{ ucfirst($pos) }}</option>
                        @endforeach
                    </select>
                </div>

                <div style="margin-top:12px">
                    <button type="submit" class="btn btn-primary">Approve</button>
                    <a href="{{ route('employees.pending') }}" class="btn btn-secondary">Cancel</a>
                </div>
            </form>
        </div>
    </div>
</div>
@endsection
