<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Edit Item | WAHIS</title>
    <link href="https://maxcdn.bootstrapcdn.com/bootstrap/4.5.2/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">

    <style>
        body {
            background-color: #f4f6f9;
            font-family: Poppins !important;
        }

        h2 {
            font-weight: 600;
            color: indigo;
        }

        .card {
            background-color: #ffffff;
            border: none;
            border-radius: 10px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
        }

        .form-group label {
            font-weight: 500;
            color: #3f3f3f;
        }

        .btn-indigo {
            background-color: indigo;
            border-color: indigo;
            color: white;
        }

        .btn-indigo:hover {
            filter: brightness(.6);
            color: white;
        }

        .btn-outline-indigo {
            background-color: white;
            border-color: indigo;
            color: indigo;
        }

        .btn-outline-indigo:hover {
            filter: brightness(.6);
        }
    </style>
</head>

<body>
    <div class="container py-5 mt-2">
        @include('layouts.navigation')

        <h2 class="text-center mb-2 mt-4">Edit Item</h2>

        <div class="row justify-content-center">
            <div class="col-md-8">
                <div class="card p-4">
                    <form action="{{ route('items.update', $item->id) }}" method="POST">
                        @csrf
                        @method('PUT')

                        <div class="form-group">
                            <label for="name">Item Name</label>
                            <input type="text" id="name" name="name" class="form-control" value="{{ $item->name }}">
                        </div>

                        <div class="form-group">
                            <label for="brand">Brand</label>
                            <input type="text" id="brand" name="brand" class="form-control" value="{{ $item->brand }}">
                        </div>

                        <div class="form-group">
                            <label for="description">Description</label>
                            <textarea id="description" name="description" class="form-control" rows="2">{{ $item->description }}</textarea>
                        </div>

                        <div class="form-group">
                            <label for="quantity">Quantity <span class="text-danger">*</span></label>
                            <input type="number" id="quantity" name="quantity" class="form-control" value="{{ $item->quantity }}" min="0" required>
                        </div>

                        <div class="form-group">
                            <label for="unit">Unit <span class="text-danger">*</span></label>
                            <select id="unit" name="unit" class="form-control" required>
                                <option value="Pair" {{ $item->unit === "Pair" ? 'selected' : '' }}>Pair</option>
                                <option value="Piece" {{ $item->unit === "Piece" ? 'selected' : '' }}>Piece</option>
                                <option value="Bottle" {{ $item->unit === "Bottle" ? 'selected' : '' }}>Bottle</option>
                                <option value="Roll" {{ $item->unit === "Roll" ? 'selected' : '' }}>Roll</option>
                                <option value="Pack" {{ $item->unit === "Pack" ? 'selected' : '' }}>Pack</option>
                                <option value="Box" {{ $item->unit === "Box" ? 'selected' : '' }}>Box</option>
                                <option value="Rim" {{ $item->unit === "Rim" ? 'selected' : '' }}>Rim</option>
                                <option value="Pad" {{ $item->unit === "Pad" ? 'selected' : '' }}>Pad</option>
                                <option value="Container" {{ $item->unit === "Container" ? 'selected' : '' }}>Container</option>
                            </select>
                        </div>

                        <div class="form-group">
                            <label for="category">Category <span class="text-danger">*</span></label>
                            <select id="category" name="category" class="form-control" required>
                                <option value="Cleaning Items" {{ $item->category === "Cleaning Items" ? 'selected' : '' }}>Cleaning Items</option>
                                <option value="Kitchen Items" {{ $item->category === "Kitchen Items" ? 'selected' : '' }}>Kitchen Items</option>
                                <option value="Office Supplies" {{ $item->category === "Office Supplies" ? 'selected' : '' }}>Office Supplies</option>
                                <option value="Office Equipments" {{ $item->category === "Office Equipment" || $item->category === "Office Equipments" ? 'selected' : '' }}>Office Equipments</option>
                            </select>
                        </div>

                        <div class="form-group form-check">
                            <input type="checkbox" class="form-check-input" id="consumable" name="consumable" value="1" {{ $item->consumable ? 'checked' : '' }}>
                            <label class="form-check-label" for="consumable">Consumable Item</label>
                        </div>

                        <span>
                            <div class="text-left" style="margin-bottom: -38px;">
                                <a href="{{ route('items.index') }}" class="btn btn-outline-indigo">
                                    <svg style="margin-right: 7px; padding-bottom: 2px;" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-arrow-90deg-left" viewBox="0 0 16 16">
                                        <path fill-rule="evenodd" d="M1.146 4.854a.5.5 0 0 1 0-.708l4-4a.5.5 0 1 1 .708.708L2.707 4H12.5A2.5 2.5 0 0 1 15 6.5v8a.5.5 0 0 1-1 0v-8A1.5 1.5 0 0 0 12.5 5H2.707l3.147 3.146a.5.5 0 1 1-.708.708z"/>
                                    </svg>    
                                    Back to Items
                                </a>
                            </div>
                            <div class="text-right">
                                <button type="submit" class="btn btn-indigo">Update</button>
                            </div>
                        </span>
                    </form>
                </div>
            </div>
        </div>
    </div>

    <script src="https://code.jquery.com/jquery-3.5.1.slim.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/@popperjs/core@2.9.2/dist/umd/popper.min.js"></script>
    <script src="https://maxcdn.bootstrapcdn.com/bootstrap/4.5.2/js/bootstrap.min.js"></script>
</body>

</html>