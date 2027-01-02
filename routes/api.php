<?php

use App\Http\Controllers\Admin\AppointmentController;
use App\Http\Controllers\Admin\BarberController;
use App\Http\Controllers\Admin\BusinessHourController;
use App\Http\Controllers\Admin\PortfolioController;
use App\Http\Controllers\Admin\ScheduleBlockController;
use App\Http\Controllers\Admin\ServiceController;
use App\Http\Controllers\Admin\SettingController;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\PublicSiteController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::get('/health', function () {
        return response()->json([
            'app' => config('app.name'),
            'status' => 'ok',
            'timezone' => config('app.timezone'),
            'timestamp' => now()->toIso8601String(),
        ]);
    });

    // Dados públicos do site
    Route::get('/public/home', [PublicSiteController::class, 'home']);

    // Agendamento público
    Route::get('/public/booking/slots', [BookingController::class, 'slots']);
    Route::post('/public/booking', [BookingController::class, 'store']);

    // Autenticação da equipe (Admin e Barbeiro)
    Route::prefix('auth')->group(function () {
        Route::post('/login', [AuthController::class, 'login']);
        Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    });

    // Rotas autenticadas
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);

        // Painel Administrativo (Admin e Barbeiro)
        Route::middleware('role:admin,barber')->prefix('admin')->group(function () {
            Route::get('/services', [ServiceController::class, 'index']);
            Route::post('/services', [ServiceController::class, 'store']);
            Route::delete('/services/{id}', [ServiceController::class, 'destroy']);

            Route::get('/barbers', [BarberController::class, 'index']);
            Route::post('/barbers', [BarberController::class, 'store']);
            Route::delete('/barbers/{id}', [BarberController::class, 'destroy']);

            Route::get('/hours', [BusinessHourController::class, 'index']);
            Route::put('/hours', [BusinessHourController::class, 'update']);

            Route::get('/appointments', [AppointmentController::class, 'index']);
            Route::patch('/appointments/{id}/status', [AppointmentController::class, 'updateStatus']);
            Route::delete('/appointments/{id}', [AppointmentController::class, 'destroy']);

            Route::get('/settings', [SettingController::class, 'index']);
            Route::put('/settings', [SettingController::class, 'update']);

            Route::get('/portfolio', [PortfolioController::class, 'index']);
            Route::post('/portfolio', [PortfolioController::class, 'store']);
            Route::patch('/portfolio/{id}/featured', [PortfolioController::class, 'toggleFeatured']);
            Route::delete('/portfolio/{id}', [PortfolioController::class, 'destroy']);

            Route::get('/schedule-blocks', [ScheduleBlockController::class, 'index']);
            Route::post('/holidays', [ScheduleBlockController::class, 'storeHoliday']);
            Route::delete('/holidays/{id}', [ScheduleBlockController::class, 'destroyHoliday']);
            Route::post('/barber-blocks', [ScheduleBlockController::class, 'storeBlockedTime']);
            Route::delete('/barber-blocks/{id}', [ScheduleBlockController::class, 'destroyBlockedTime']);
        });
    });
});