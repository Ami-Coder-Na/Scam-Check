<?php

use App\Http\Middleware\RoleMiddleware;
use App\Http\Middleware\SecurityHeadersMiddleware;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->append(SecurityHeadersMiddleware::class);
        $middleware->alias([
            'role' => RoleMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->report(function (\Throwable $e): void {
            try {
                if (app()->runningInConsole()) {
                    return;
                }
                \App\Models\ErrorLog::where('created_at', '<', now()->subDays(7))->delete();
                $req = request();
                \App\Models\ErrorLog::create([
                    'method' => $req?->method(),
                    'url' => $req ? substr($req->fullUrl(), 0, 500) : null,
                    'message' => substr($e->getMessage() ?: get_class($e), 0, 2000),
                    'file' => substr($e->getFile(), 0, 500),
                    'line' => $e->getLine(),
                    'ip_address' => $req?->ip(),
                    'created_at' => now(),
                ]);
            } catch (\Throwable) {
                // Never break exception handling
            }
        });

        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
