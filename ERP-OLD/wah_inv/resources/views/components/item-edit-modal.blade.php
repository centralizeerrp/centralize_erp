<!-- Edit Item Modal -->
<div class="modal fade" id="editItemModal" tabindex="-1" role="dialog" aria-labelledby="editItemLabel" aria-hidden="true">
    <div class="modal-dialog" role="document">
        <div class="modal-content">
            <div class="modal-header" style="background-color: #6420AA; color: white;">
                <h5 class="modal-title" id="editItemLabel">Edit Item</h5>
                <button type="button" class="close" data-dismiss="modal" aria-label="Close" style="color: white;">
                    <span aria-hidden="true">&times;</span>
                </button>
            </div>
            <div class="modal-body">
                <form id="editItemForm">
                    @csrf
                    @method('PUT')
                    <input type="hidden" id="editItemId" name="item_id">
                    
                    <div class="form-group">
                        <label for="editItemName">Item Name <span class="text-danger">*</span></label>
                        <input type="text" id="editItemName" name="name" class="form-control" required>
                        <small class="text-danger"></small>
                    </div>

                    <div class="form-group">
                        <label for="editItemBrand">Brand</label>
                        <input type="text" id="editItemBrand" name="brand" class="form-control">
                        <small class="text-danger"></small>
                    </div>

                    <div class="form-group">
                        <label for="editItemDescription">Description</label>
                        <textarea id="editItemDescription" name="description" class="form-control" rows="2"></textarea>
                        <small class="text-danger"></small>
                    </div>

                    <div class="form-group">
                        <label for="editItemQuantity">Quantity <span class="text-danger">*</span></label>
                        <input type="number" id="editItemQuantity" name="quantity" class="form-control" min="0" required>
                        <small class="text-danger"></small>
                    </div>

                    <div class="form-group">
                        <label for="editItemUnit">Unit <span class="text-danger">*</span></label>
                        <select id="editItemUnit" name="unit" class="form-control" required>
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
                        <label for="editItemCategory">Category <span class="text-danger">*</span></label>
                        <div class="d-flex align-items-center">
                            <select id="editItemCategory" name="category" class="form-control" required onchange="toggleCategoryInput('edit', this)">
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
                            <input type="text" id="editItemCategoryInput" class="form-control" style="display: none;" placeholder="Enter New Category Name">
                            <button type="button" id="editItemCategoryCancelBtn" class="btn btn-danger ml-2" style="display: none;" onclick="cancelNewCategory('edit')">Cancel</button>
                        </div>
                        <small class="text-danger"></small>
                    </div>

                    <div class="form-group">
                        <div class="form-check">
                            <input class="form-check-input" type="radio" name="consumable" id="editItemNonConsumable" value="0">
                            <label class="form-check-label" for="editItemNonConsumable">Non-Consumable</label>
                        </div>
                        <div class="form-check">
                            <input class="form-check-input" type="radio" name="consumable" id="editItemConsumable" value="1">
                            <label class="form-check-label" for="editItemConsumable">Consumable</label>
                        </div>
                        <div class="form-check">
                            <input class="form-check-input" type="radio" name="consumable" id="editItemNonRequestable" value="2">
                            <label class="form-check-label" for="editItemNonRequestable">Non-Requestable</label>
                        </div>
                    </div>

                    <div class="form-group" id="editItemStatusGroup" style="display: none;">
                        <label for="editItemStatus">Status <span class="text-danger">*</span></label>
                        <select id="editItemStatus" name="status" class="form-control" disabled>
                            <option value="">Select status</option>
                            <option value="Working">Working</option>
                            <option value="Not Working">Not Working</option>
                            <option value="For Return">For Return</option>
                            <option value="For Donation">For Donation</option>
                            <option value="For Disposal">For Disposal</option>
                        </select>
                        <small class="text-danger"></small>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancel</button>
                <button type="button" class="btn btn-primary" id="submitEditForm" style="background-color: #6420AA; border-color: #6420AA;">Update Item</button>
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
