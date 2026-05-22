<?php

use App\Http\Controllers\machineList\{
    IonizerListsController,
};
use App\Http\Middleware\AuthMiddleware;
use Illuminate\Support\Facades\Route;

$app_name = env('APP_NAME', '');


Route::prefix($app_name)
    ->middleware(AuthMiddleware::class)
    ->group(function () {

        // Ionizer List ROUTES
        Route::get('/ionizer/list/index', [IonizerListsController::class, 'index'])
            ->name('ionizer.list.index');

        Route::post('/ionizer/store', [IonizerListsController::class, 'store'])
            ->name('ionizer.store');

        Route::put('/air/ionizer/update/{id}', [IonizerListsController::class, 'update'])
            ->name('ionizer.update');

        Route::delete('/ionizer/{id}', [IonizerListsController::class, 'destroy'])
            ->name('ionizer.delete');
    });
