<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Request Item 📋 | WAHIS</title>

    <link rel="icon" href="{{ asset('TAAS.png') }}" type="image/x-icon">
    <link href="https://maxcdn.bootstrapcdn.com/bootstrap/4.5.2/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/select2@4.1.0-rc.0/dist/css/select2.min.css" rel="stylesheet" />
    <style>
        .navbar-custom {
            background-color: violet;
            color: white;
        }

        .dropdown {
            position: relative;
            display: inline-block;
        }

        .dropbtn {
            background-color: #6420AA;
            color: white;
            font-size: 19px;
            border: none;
            cursor: pointer;
            width: 100%;
            text-align: center;
        }

        .arrow-right {
            display: inline-block;
            margin-left: 5px;
            transition: transform 0.5s ease;
        }

        .rotate {
            transform: rotate(360deg);
        }

        .dropdown-content {
            display: none;
            position: absolute;
            background-color: #7600ff;
            min-width: 160px;
            box-shadow: 0px 8px 16px 0px rgba(0, 0, 0, 0.2);
            z-index: 1;
            width: 100%;
            border-radius: 10px;
            left: 0px;
            top: 100%;
            margin-top: 5px;
        }

        .dropdown-content a {
            color: white;
            padding: 2px;
            text-decoration: none;
            display: block;
            text-align: center;
        }

        .dropdown-content a:hover {
            background-color: #9B6AD6;
        }

        .arrow-down {
            font-size: 30px;
            transition: transform 0.5s ease;
        }

        .show {
            display: block;
        }

        .rotate {
            transform: rotate(180deg);
        }

        .navbar{
            height: 60px;
        }

        .navbar-custom .navbar-brand,
        .navbar-custom .nav-link,
        .navbar-custom .dropdown-item {
            color: white;
        }

        .navbar-custom {
            background-color: violet;
            color: white;
        }

        /* Custom style for dropdown caret */
        #navbarDropdown::after {
            font-size: 25px; /* Increase the caret size */
            vertical-align: middle; /* Adjusts the caret position */
        }

        .navbar-custom .navbar-toggler-icon {
            filter: invert(1);
        }

        .sidebar {
            position: fixed;
            top: 0;
            left: 0;
            width: 220px;
            height: calc(100vh - 60px); /* Full height minus navbar */
            background-color: #6420AA;
            /* padding: 20px 8px 20px 20px; */
            overflow-y: auto;
            z-index: 1000;
        }

        .sidebar img {
            width: 100%;

        }

        .sidebar a, .sidebar .dropbtn {
            color: white;
            font-size: 18px;
            margin-bottom: 2px;
            display: block;
            font-family: "Open Sans", sans-serif;
            padding: 5px 3px 5px 6px;
        }

        .sidebar a.active {
            background-color: #824ac2;
            border-radius: 5px;
        }

        .sidebar a:hover {
            background-color: #874CCC;
            text-decoration: none;
        }

        .content {
            /* margin-left: 270px;
            padding: 20px; */
            margin-top: 80px;
        }

        .table-container {
            /* display: flex; */
            /* justify-content: center; */
            margin-bottom: 20px;
            width: 100%;
        }

        .table-responsive {
            max-width: 100%;
            display: block;
            width: auto;
        }

        .card{
            width: 90%;
            margin: 10px 10px;
        }

        .card-header h3 {
            text-align: center;
        }

        .form-inline {
            justify-content: center;
            width: 100%;
        }

        .btn-container {
            display: flex;
            justify-content: flex-end;
            width: 100%;
            margin-bottom: 1rem;
        }

        .content-row {
            display: flex;
            flex-wrap: wrap;
            margin-right: -15px;
            margin-left: -15px;
        }

        .content-column {
            flex: 0 0 50%;
            max-width: 50%;
            padding-right: 15px;
            padding-left: 15px;
        }

        .item-result{
            display: none;
            flex-direction: column;
            position: absolute;
            background: white;
            z-index: 99;

            max-height: 275px;
            overflow-y: scroll;

            border: 1px solid #ced4da;
            border-radius: .25rem;
        }

        ul{
            padding-inline-start: 0px;
            width: 100%;
        }

        .alert, li{
            list-style-type: none;
            padding: .25rem 1.25rem;
            border: 1px solid transparent;
            border-radius: .25rem;
            margin-bottom: 0px;
        }

        .item-option:hover, .item-option.active{
            background-color: #e9ecef;
            color: black;
        }

        .item-option:active{
            background-color: #d0d2d4;
            color: black;
        }

        @media (max-width: 768px) {
            .content-column {
                flex: 0 0 100%;
                max-width: 1 100%;
                max-width: 100%;
                max-height: 100%;
            }
        }
            .centered-container {
            display: flex;
            justify-content: center;
            align-items: center;
        }

            .centered-container form {
            width: 100%;
            height: 100%;
            /* max-width: 500px; */
        }
            .main-content {
            display: flex;
            justify-content: center;
            /* padding-top: 45px; /* Adjust this value to match your navbar height */
        }

        @media (max-width: 768px) {
            .container.mt-4 {
                max-width: 100%;
            }
        }

        body {
            padding-top: 60px;
        }

        .sidebar {
            position: fixed;
            top: 60px;
            left: 0;
            width: 220px;
            height: calc(100% - 60px);
            background-color: #6420AA;
            padding: 20px;
            z-index: 1000;
            overflow-y: auto;
        }

        .main-content {
            display: flex;
            flex-direction: row;
            justify-content: center;
            align-items: center;

            width: 100%;
            height: calc(100vh - 40px);
            margin-left: 230px;
            margin-top: 50px;
            transition-property: margin;
            transition-duration: 0.3s;
            transition-timing-function: ease;
        }

        .main-content.full{
            width: 100%;
            margin: 50px 10px 20px 10px; 
        }

        .centered-container {
            width: 100%;
            display: flex;
            justify-content: center;
            align-items: center;
        }

        .centered-container form {
            width: 100%;
            max-width: 900px;
        }

        @media (max-width: 768px) {
            .sidebar {
                position: relative;
                width: 100%;
                height: auto;
            }

            /* .main-content-wrapper {
                margin-left: 0;
                width: 100%;
            } */
        }

        /* Tooltip CSS */
        .tooltip-container {
            position: relative;
            display: inline-block;
            margin-top: 10px;
        }

        .text {
            color: #333;
            cursor: pointer;
        }

        .tooltip {
            position: absolute;
            top: 100%;
            left: 50%;
            transform: translateX(-50%);
            opacity: 0;
            visibility: hidden;
            background: #04d3f3;
            color: #fff;
            padding: 10px;
            border-radius: 4px;
            transition: opacity 0.3s, visibility 0.3s, top 0.3s, background 0.3s;
            z-index: 1;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
            width: 200px;
            text-align: center;
        }

        .tooltip::before {
            content: "";
            position: absolute;
            bottom: 100%;
            left: 50%;
            border-width: 8px;
            border-style: solid;
            border-color: transparent transparent #0b798a transparent;
            transform: translateX(-50%);
        }

        .tooltip-container:hover .tooltip {
            top: 120%;
            opacity: 1;
            visibility: visible;
            background: #04d3f3;
            transform: translate(-50%, -5px);
        }

    </style>
</head>

<body>
    <x-app-layout>
        <div class="row main-content-wrapper">
            <div class="main-content">
                <div class="card">
                    <div class="card-header mt-2">
                        <h3>Request Form</h3>
                    </div>
                    @error('quantity')
                        <div class="alert alert-danger">{{ $message }}</div>
                    @enderror 
                    <div class="card-body" style="padding: 40px 20px 60px 20px; max-height: 700px; overflow-y: auto;">
                        <div class="centered-container">
                            <form action="{{ route('request.store') }}" method="POST" class="form">
                                @csrf

                                <div class="form-group text-right">
                                    <label for="request_date" class="mr-2">Date Requested</label>
                                    <input type="date" name="request_date" id="request_date" class="form-control d-inline-block" style="width: auto;" value="{{ \Carbon\Carbon::now()->toDateString() }}" readonly>
                                </div>

                                <div id="request-items-container">
                                    <!-- Initial Request Item -->
                                    <div class="request-item-container p-3 border rounded mb-3">
                                        <h5>Request #1</h5>
                                        <div class="form-group">
                                            <label>Item</label>
                                            <select name="items[0][id]" class="form-control item-select" required>
                                                <option value="">Select an item</option>
                                            </select>
                                        </div>
                                        <div class="form-group">
                                            <label>Quantity</label>
                                            <input type="number" name="items[0][quantity]" class="form-control" value="1" min="1" required>
                                        </div>
                                        <div class="form-group">
                                            <label>Reason <span class="text-danger">*</span></label>
                                            <textarea name="items[0][reason]" class="form-control" rows="3" placeholder="Please provide a reason for requesting this item..." required></textarea>
                                        </div>
                                        <div class="form-group form-check tooltip-container">
                                            <input type="checkbox" class="form-check-input" id="is_borrow_0" name="items[0][is_borrow]" value="1">
                                            <label class="form-check-label text" for="is_borrow_0">For Borrowing</label>
                                            <span class="tooltip">Items that may be returned</span>
                                        </div>
                                    </div>
                                </div>

                                <div class="text-right mb-3">
                                    <button type="button" class="btn btn-primary" id="add-another-item">Request Another Item</button>
                                </div>
                                
                                <button type="submit" class="btn btn-primary float-right btn-submit">
                                    Request Item
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</x-app-layout>

    <script src="https://code.jquery.com/jquery-3.5.1.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/popper.js@1.16.1/dist/umd/popper.min.js"></script>
    <script src="https://stackpath.bootstrapcdn.com/bootstrap/4.5.2/js/bootstrap.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/select2@4.1.0-rc.0/dist/js/select2.min.js"></script>

    <script>
        $(document).ready(function() {
            $('.select2').select2();
        });
    </script>
    <script>
        document.addEventListener('DOMContentLoaded', function() {
            var dropdowns = document.getElementsByClassName("dropdown");

            for (var i = 0; i < dropdowns.length; i++) {
                dropdowns[i].addEventListener('click', function(event) {
                    var dropdownContent = this.getElementsByClassName("dropdown-content")[0];
                    var arrow = this.getElementsByClassName("arrow-right")[0];
                    if (dropdownContent.classList.contains('show')) {
                        dropdownContent.classList.remove('show');
                        arrow.classList.remove('rotate');
                    } else {
                        var openDropdowns = document.getElementsByClassName("dropdown-content");
                        var allArrows = document.getElementsByClassName("arrow-right");
                        for (var j = 0; j < openDropdowns.length; j++) {
                            var openDropdown = openDropdowns[j];
                            if (openDropdown.classList.contains('show')) {
                                openDropdown.classList.remove('show');
                                allArrows[j].classList.remove('rotate');
                            }
                        }
                        dropdownContent.classList.add('show');
                        arrow.classList.add('rotate');
                    }
                    event.stopPropagation();
                });
            }
            window.onclick = function(event) {
                if (!event.target.matches('.dropbtn')) {
                    var dropdowns = document.getElementsByClassName("dropdown-content");
                    var arrows = document.getElementsByClassName("arrow-right");
                    for (var i = 0; i < dropdowns.length; i++) {
                        var openDropdown = dropdowns[i];
                        if (openDropdown.classList.contains('show')) {
                            openDropdown.classList.remove('show');
                            arrows[i].classList.remove('rotate');
                        }
                    }
                }
            }

            var today = new Date().toISOString().split('T')[0];
            document.getElementById('request_date').setAttribute('min', past);
        });

        /* Item input functionality */
        // Retrieves all items in the database
        let items;
        async function fetchItems() {
            try {
                const response = await fetch('request/retrieve');
                if (response.ok){
                    items = await response.json();
                    populateDropdowns();
                } else {
                    throw new Error(response.status);
                }
            } catch(error) {
                console.error(error);
            }
        }
        fetchItems();

        function populateDropdowns() {
            $('.item-select').each(function() {
                const selectedValue = $(this).val();
                $(this).empty().append('<option value="">Select an item</option>');
                items.forEach(item => {
                    // Only show items with quantity > 0
                    if (item.quantity > 0) {
                        $(this).append(`<option value="${item.id}" data-quantity="${item.quantity}">${item.name} (Available: ${item.quantity} ${item.unit})</option>`);
                    }
                });
                $(this).val(selectedValue);
                $(this).select2();
            });
        }

        // Validate quantity against available stock
        $(document).on('change', '.item-select, input[type="number"]', function() {
            const $container = $(this).closest('.request-item-container');
            const $select = $container.find('.item-select');
            const $quantityInput = $container.find('input[type="number"]');
            const selectedOption = $select.find('option:selected');
            const availableQty = parseInt(selectedOption.data('quantity')) || 0;
            const requestedQty = parseInt($quantityInput.val()) || 0;

            // Set max attribute to available quantity
            $quantityInput.attr('max', availableQty);

            // Show error if requested exceeds available
            if (requestedQty > availableQty && availableQty > 0) {
                $quantityInput.addClass('is-invalid');
                $container.find('.invalid-feedback').remove();
                $quantityInput.after(`<div class="invalid-feedback d-block">Cannot request more than ${availableQty} available.</div>`);
            } else {
                $quantityInput.removeClass('is-invalid');
                $container.find('.invalid-feedback').remove();
            }

            // Check for duplicate items in form
            validateNoDuplicates();
        });

        // Prevent duplicate items in the same request form
        function validateNoDuplicates() {
            const selectedItems = [];
            let hasDuplicate = false;

            $('.item-select').each(function() {
                const itemId = $(this).val();
                const $container = $(this).closest('.request-item-container');

                if (itemId) {
                    if (selectedItems.includes(itemId)) {
                        $(this).addClass('is-invalid');
                        $container.find('.duplicate-warning').remove();
                        $(this).after('<div class="duplicate-warning invalid-feedback d-block">This item is already requested in another row.</div>');
                        hasDuplicate = true;
                    } else {
                        $(this).removeClass('is-invalid');
                        $container.find('.duplicate-warning').remove();
                    }
                    selectedItems.push(itemId);
                } else {
                    $(this).removeClass('is-invalid');
                    $container.find('.duplicate-warning').remove();
                }
            });

            return !hasDuplicate;
        }

        // Validate on form submission
        $('form').on('submit', function(e) {
            let isValid = true;

            // Check for duplicates
            if (!validateNoDuplicates()) {
                isValid = false;
            }

            // Check quantities don't exceed available stock
            $('.request-item-container').each(function() {
                const $select = $(this).find('.item-select');
                const $quantityInput = $(this).find('input[type="number"]');
                const selectedOption = $select.find('option:selected');
                const availableQty = parseInt(selectedOption.data('quantity')) || 0;
                const requestedQty = parseInt($quantityInput.val()) || 0;

                if (requestedQty > availableQty && availableQty > 0) {
                    $quantityInput.addClass('is-invalid');
                    isValid = false;
                }
            });

            if (!isValid) {
                e.preventDefault();
                alert('Please fix the errors in your request form.');
            }
        });
    </script>

    <script>
        $(document).ready(function() {
            let requestCounter = 1;

            $('#add-another-item').click(function() {
                // If this is the first time adding an item, append a remove button to the first block.
                if (requestCounter === 1) {
                    $('#request-items-container .request-item-container:first').append(`
                        <div class="text-right">
                            <button type="button" class="btn btn-danger remove-item">Remove Item</button>
                        </div>
                    `);
                }

                requestCounter++;
                const newItemHtml = `
                    <div class="request-item-container p-3 border rounded mb-3">
                        <h5>Request #${requestCounter}</h5>
                        <div class="form-group">
                            <label>Item</label>
                            <select name="items[${requestCounter - 1}][id]" class="form-control item-select" required>
                                <option value="">Select an item</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Quantity</label>
                            <input type="number" name="items[${requestCounter - 1}][quantity]" class="form-control" value="1" min="1" required>
                        </div>
                        <div class="form-group">
                            <label>Reason <span class="text-danger">*</span></label>
                            <textarea name="items[${requestCounter - 1}][reason]" class="form-control" rows="3" placeholder="Please provide a reason for requesting this item..." required></textarea>
                        </div>
                        <div class="form-group form-check tooltip-container">
                            <input type="checkbox" class="form-check-input" id="is_borrow_${requestCounter - 1}" name="items[${requestCounter - 1}][is_borrow]" value="1">
                            <label class="form-check-label text" for="is_borrow_${requestCounter - 1}">For Borrowing</label>
                            <span class="tooltip">Items that may be returned</span>
                        </div>
                        <div class="text-right">
                            <button type="button" class="btn btn-danger remove-item">Remove Item</button>
                        </div>
                    </div>`;
                $('#request-items-container').append(newItemHtml);
                populateDropdowns();
                
                // Scroll to the newly added item
                setTimeout(function() {
                    const $newCard = $('#request-items-container .request-item-container:last');
                    const lastItem = $newCard[0];
                    
                    if (lastItem) {
                        // Scroll into view with smooth animation
                        lastItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                }, 50);
            });

            $('#request-items-container').on('click', '.remove-item', function() {
                $(this).closest('.request-item-container').remove();
                
                // Renumber the remaining items
                let currentCounter = 0;
                $('#request-items-container .request-item-container').each(function() {
                    currentCounter++;
                    $(this).find('h5').text(`Request #${currentCounter}`);
                    $(this).find('.item-select').attr('name', `items[${currentCounter - 1}][id]`);
                    $(this).find('input[type="number"]').attr('name', `items[${currentCounter - 1}][quantity]`);
                    $(this).find('textarea').attr('name', `items[${currentCounter - 1}][reason]`);
                    $(this).find('input[type="checkbox"]').attr('name', `items[${currentCounter - 1}][is_borrow]`);
                    $(this).find('input[type="checkbox"]').attr('id', `is_borrow_${currentCounter - 1}`);
                    $(this).find('label.form-check-label').attr('for', `is_borrow_${currentCounter - 1}`);
                });
                requestCounter = currentCounter;

                // If only one item is left, remove its "Remove" button
                if (requestCounter === 1) {
                    $('#request-items-container .request-item-container:first .remove-item').parent().remove();
                }
            });
        });
    </script>
</body>
</html>