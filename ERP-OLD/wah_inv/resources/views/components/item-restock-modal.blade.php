<!-- Restock Item Modal -->
<div class="modal fade" id="restockItemModal" tabindex="-1" role="dialog" aria-labelledby="restockItemLabel" aria-hidden="true">
    <div class="modal-dialog" role="document">
        <div class="modal-content">
            <div class="modal-header" style="background-color: #6420AA; color: white;">
                <h5 class="modal-title" id="restockItemLabel">Restock Item</h5>
                <button type="button" class="close" data-dismiss="modal" aria-label="Close" style="color: white;">
                    <span aria-hidden="true">&times;</span>
                </button>
            </div>
            <div class="modal-body">
                <form id="restockItemForm">
                    @csrf
                    <input type="hidden" id="restockItemId" name="item_id">
                    
                    <div class="form-group">
                        <label for="restockItemName">Item Name</label>
                        <input type="text" id="restockItemName" class="form-control" readonly style="background-color: #f5f5f5; cursor: not-allowed;">
                    </div>

                    <div class="form-group">
                        <label for="restockItemCurrentQty">Current Quantity</label>
                        <input type="text" id="restockItemCurrentQty" class="form-control" readonly style="background-color: #f5f5f5; cursor: not-allowed;">
                    </div>

                    <div class="form-group">
                        <label for="restockQuantity">Quantity to Add <span class="text-danger">*</span></label>
                        <input type="number" id="restockQuantity" name="quantity" class="form-control" min="1" required placeholder="Enter quantity to add">
                        <small class="text-danger"></small>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancel</button>
                <button type="submit" form="restockItemForm" class="btn btn-primary" id="submitRestockForm" style="background-color: #6420AA; border-color: #6420AA;">Save Restock</button>
            </div>
        </div>
    </div>
</div>
