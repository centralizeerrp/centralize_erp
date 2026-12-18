// Add route for my assigned items
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ItemController;

Route::middleware(['auth', 'staff.approved'])->group(function () {
    Route::get('/my-assigned-items', [ItemController::class, 'myAssignedItems'])->name('items.my_assigned');
});
