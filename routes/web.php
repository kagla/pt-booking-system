<?php

use App\Http\Controllers\Admin\AttendanceController;
use App\Http\Controllers\Admin\CommentController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\MemberController;
use App\Http\Controllers\Admin\MembershipController;
use App\Http\Controllers\Admin\SlotController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/dashboard', function () {
    $user = auth()->user();
    if ($user->isAdmin()) {
        return redirect()->route('admin.dashboard');
    }
    return redirect()->route('bookings.available');
})->middleware(['auth'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Member booking routes
    Route::get('/bookings/available', [BookingController::class, 'index'])->name('bookings.available');
    Route::post('/bookings', [BookingController::class, 'store'])->name('bookings.store');
    Route::get('/bookings/my', [BookingController::class, 'myBookings'])->name('bookings.my');
    Route::delete('/bookings/{id}', [BookingController::class, 'cancel'])->name('bookings.cancel');
});

// Admin routes
Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::get('/slots', [SlotController::class, 'index'])->name('slots.index');
    Route::post('/slots', [SlotController::class, 'store'])->name('slots.store');
    Route::delete('/slots/{id}', [SlotController::class, 'destroy'])->name('slots.destroy');
    Route::patch('/slots/{id}/toggle', [SlotController::class, 'toggleAvailability'])->name('slots.toggle');

    Route::get('/members', [MemberController::class, 'index'])->name('members.index');
    Route::get('/members/{id}', [MemberController::class, 'show'])->name('members.show');

    Route::post('/memberships', [MembershipController::class, 'store'])->name('memberships.store');
    Route::put('/memberships/{id}', [MembershipController::class, 'update'])->name('memberships.update');

    Route::patch('/bookings/{id}/check-in', [AttendanceController::class, 'checkIn'])->name('attendance.checkin');
    Route::patch('/bookings/{id}/no-show', [AttendanceController::class, 'noShow'])->name('attendance.noshow');
    Route::patch('/bookings/{id}/undo', [AttendanceController::class, 'undoCheckIn'])->name('attendance.undo');

    Route::post('/bookings/{bookingId}/comments', [CommentController::class, 'store'])->name('comments.store');
    Route::put('/comments/{id}', [CommentController::class, 'update'])->name('comments.update');
    Route::delete('/comments/{id}', [CommentController::class, 'destroy'])->name('comments.destroy');
});

require __DIR__.'/auth.php';
