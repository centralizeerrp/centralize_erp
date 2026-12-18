<!-- Create Item Modal -->
<div class="modal fade" id="createItemModal" tabindex="-1" role="dialog" aria-labelledby="createItemLabel" aria-hidden="true">
    <div class="modal-dialog" role="document">
        <div class="modal-content">
            <div class="modal-header" style="background-color: #6420AA; color: white;">
                <h5 class="modal-title" id="createItemLabel">Create New Item</h5>
                <button type="button" class="close" data-dismiss="modal" aria-label="Close" style="color: white;">
                    <span aria-hidden="true">&times;</span>
                </button>
            </div>
            <div class="modal-body">
                <form id="createItemForm">
                    @csrf

                    <div class="form-group">
                        <div class="form-check">
                            <input class="form-check-input" type="radio" name="consumable" id="createItemNonConsumable" value="0" checked>
                            <label class="form-check-label" for="createItemNonConsumable">Non-Consumable</label>
                        </div>
                        <div class="form-check">
                            <input class="form-check-input" type="radio" name="consumable" id="createItemNonRequestable" value="2">
                            <label class="form-check-label" for="createItemNonRequestable">Non-Requestable</label>
                        </div>
                        <div class="form-check">
                            <input class="form-check-input" type="radio" name="consumable" id="createItemConsumable" value="1">
                            <label class="form-check-label" for="createItemConsumable">Consumable</label>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label for="createItemName">Item Name <span class="text-danger">*</span></label>
                        <input type="text" id="createItemName" name="name" class="form-control" required>
                        <small class="text-danger"></small>
                    </div>

                    <div class="form-group">
                        <label for="createItemBrand">Brand</label>
                        <input type="text" id="createItemBrand" name="brand" class="form-control">
                        <small class="text-danger"></small>
                    </div>

                    <div class="form-group">
                        <label for="createItemDescription">Description</label>
                        <textarea id="createItemDescription" name="description" class="form-control" rows="2"></textarea>
                        <small class="text-danger"></small>
                    </div>

                    <div class="form-group">
                        <label for="createItemQuantity">Quantity <span class="text-danger">*</span></label>
                        <input type="number" id="createItemQuantity" name="quantity" class="form-control" min="0" value="1" required>
                        <small class="text-danger"></small>
                    </div>

                    <div class="form-group">
                        <label for="createItemUnit">Unit <span class="text-danger">*</span></label>
                        <select id="createItemUnit" name="unit" class="form-control" required>
                            <option value="">-- Select Unit --</option>
                            <option value="Pair">Pair</option>
                            <option value="Piece">Piece</option>
                            <option value="Bottle">Bottle</option>
                            <option value="Roll">Roll</option>
                            <option value="Pack">Pack</option>
                            <option value="Box">Box</option>
                            <option value="Rim">Rim</option>
                            <option value="Pad">Pad</option>
                            <option value="Container">Container</option>
                        </select>
                        <small class="text-danger"></small>
                    </div>

                    <div class="form-group">
                        <label for="createItemCategory">Category <span class="text-danger">*</span></label>
                        <div class="d-flex align-items-center">
                            <select id="createItemCategory" name="category" class="form-control" required onchange="toggleCategoryInput('create', this)">
                                <option value="">-- Select Category --</option>
                                @php
                                    $categories = \App\Models\Item::select('category')->distinct()->pluck('category')->filter()->sort();
                                    $defaultCategories = collect(['Cleaning Items', 'Kitchen Items', 'Office Supplies', 'Office Equipments']);
                                    $allCategories = $defaultCategories->merge($categories)->unique()->sort()->values();
                                @endphp
                                @foreach($allCategories as $category)
                                    <option value="{{ $category }}">{{ $category }}</option>
                                @endforeach
                                <option value="new_category_option" style="font-weight: bold; color: #6420AA;">+ Add New Category</option>
                            </select>
                            <input type="text" id="createItemCategoryInput" class="form-control" style="display: none;" placeholder="Enter New Category Name">
                            <button type="button" id="createItemCategoryCancelBtn" class="btn btn-danger ml-2" style="display: none;" onclick="cancelNewCategory('create')">Cancel</button>
                        </div>
                        <small class="text-danger"></small>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancel</button>
                <button type="button" class="btn btn-primary" id="submitCreateForm" style="background-color: #6420AA; border-color: #6420AA;">Create Item</button>
            </div>
        </div>
    </div>
</div>

<script>
    function toggleCategoryInput(type, selectElement) {
        if (selectElement.value === 'new_category_option') {
            selectElement.style.display = 'none';
            selectElement.removeAttribute('name');
            selectElement.removeAttribute('required');

            let input = document.getElementById(type + 'ItemCategoryInput');
            input.style.display = 'block';
            input.setAttribute('name', 'category');
            input.setAttribute('required', 'required');
            input.focus();

            document.getElementById(type + 'ItemCategoryCancelBtn').style.display = 'block';
        }
    }

    function cancelNewCategory(type) {
        let select = document.getElementById(type + 'ItemCategory');
        let input = document.getElementById(type + 'ItemCategoryInput');
        let cancelBtn = document.getElementById(type + 'ItemCategoryCancelBtn');

        input.style.display = 'none';
        input.removeAttribute('name');
        input.removeAttribute('required');
        input.value = '';

        select.style.display = 'block';
        select.setAttribute('name', 'category');
        select.setAttribute('required', 'required');
        select.value = '';

        cancelBtn.style.display = 'none';
    }
</script>
