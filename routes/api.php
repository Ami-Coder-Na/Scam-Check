<?php

use App\Http\Controllers\Api\Admin\AdminContentController;
use App\Http\Controllers\Api\Admin\AdminDashboardController;
use App\Http\Controllers\Api\Admin\AdminDisputeController;
use App\Http\Controllers\Api\Admin\AdminReportController;
use App\Http\Controllers\Api\ArticleController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\DisputeAppealController;
use App\Http\Controllers\Api\EntityController;
use App\Http\Controllers\Api\EvidenceController;
use App\Http\Controllers\Api\HomeController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\ReportController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Public Discovery & Search
    Route::get('/home', [HomeController::class, 'index']);
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/categories/{slug}', [CategoryController::class, 'show']);

    Route::get('/reports/search', [ReportController::class, 'search']);
    Route::get('/reports/suggestions', [ReportController::class, 'suggestions']);
    Route::get('/reports/track/{trackingId}', [ReportController::class, 'track']);
    Route::get('/reports/{slug}', [ReportController::class, 'show']);

    Route::get('/entities/{uid}', [EntityController::class, 'show']);
    Route::get('/articles', [ArticleController::class, 'index']);
    Route::get('/articles/{slug}', [ArticleController::class, 'show']);
    Route::post('/newsletter/subscribe', [ArticleController::class, 'subscribe'])->middleware('throttle:10,1');

    // Secure Evidence Viewing (authorized inside controller)
    Route::get('/evidence/{id}', [EvidenceController::class, 'show']);

    // Public Report & Dispute Submissions (rate-limited)
    Route::post('/reports', [ReportController::class, 'store'])->middleware('throttle:10,1');
    Route::post('/reports/{reportId}/helpful', [ReportController::class, 'voteHelpful'])->middleware('throttle:30,1');
    Route::post('/reports/{reportId}/abuse', [ReportController::class, 'reportAbuse'])->middleware('throttle:10,1');
    Route::post('/reports/{reportId}/responses', [DisputeAppealController::class, 'submitResponse'])->middleware('throttle:10,1');
    Route::post('/reports/{reportId}/disputes', [DisputeAppealController::class, 'submitDispute'])->middleware('throttle:10,1');
    Route::post('/reports/{reportId}/corrections', [DisputeAppealController::class, 'submitCorrection'])->middleware('throttle:10,1');
    Route::post('/reports/{reportId}/appeals', [DisputeAppealController::class, 'submitAppeal'])->middleware('throttle:10,1');

    // Authentication
    Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

    // Authenticated User Routes
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::put('/auth/profile', [AuthController::class, 'updateProfile']);
        Route::post('/auth/avatar', [AuthController::class, 'uploadAvatar']);
        Route::post('/auth/change-password', [AuthController::class, 'changePassword']);

        Route::get('/my/reports', [ReportController::class, 'myReports']);
        Route::get('/my/bookmarks', [ReportController::class, 'myBookmarks']);
        Route::post('/reports/{reportId}/bookmark', [ReportController::class, 'toggleBookmark']);
        Route::post('/reports/{reportId}/comments', [ReportController::class, 'addComment'])->middleware('throttle:15,1');
        Route::post('/reports/{reportId}/evidence', [ReportController::class, 'uploadAdditionalEvidence'])->middleware('throttle:10,1');

        Route::get('/notifications', [NotificationController::class, 'index']);
        Route::post('/notifications/{id}/read', [NotificationController::class, 'markRead']);
        Route::post('/notifications/read-all', [NotificationController::class, 'markAllRead']);
    });

    // Moderator / Admin / Super Admin Routes
    Route::prefix('admin')->middleware(['auth:sanctum', 'role:moderator,admin,super_admin'])->group(function () {
        Route::get('/overview', [AdminDashboardController::class, 'overview']);
        Route::match(['get', 'post'], '/fetch-url-meta', [AdminDashboardController::class, 'fetchUrlMeta']);
        Route::post('/rewrite-news', [AdminDashboardController::class, 'rewriteNews']);

        Route::get('/reports', [AdminReportController::class, 'index']);
        Route::post('/reports/bulk-moderate', [AdminReportController::class, 'bulkModerate']);
        Route::get('/reports/{id}', [AdminReportController::class, 'show']);
        Route::post('/reports/{id}/moderate', [AdminReportController::class, 'moderate']);
        Route::put('/reports/{id}/public-fields', [AdminReportController::class, 'updatePublicFields']);
        Route::post('/reports/{id}/notes', [AdminReportController::class, 'addNote']);
        Route::post('/reports/{id}/link-entity', [AdminReportController::class, 'linkEntity']);
        Route::post('/evidence/{evidenceId}/toggle-public', [AdminReportController::class, 'toggleEvidencePublic']);

        Route::get('/disputes', [AdminDisputeController::class, 'index']);
        Route::post('/disputes/{id}/resolve', [AdminDisputeController::class, 'resolveDispute']);
        Route::post('/comments/{id}/moderate', [AdminDisputeController::class, 'moderateComment']);
        Route::post('/responses/{id}/moderate', [AdminDisputeController::class, 'moderateResponse']);

        Route::middleware('role:admin,super_admin')->group(function () {
            Route::get('/categories', [AdminContentController::class, 'categories']);
            Route::post('/categories', [AdminContentController::class, 'storeCategory']);
            Route::put('/categories/{id}', [AdminContentController::class, 'updateCategory']);

            Route::get('/articles', [AdminContentController::class, 'articles']);
            Route::post('/articles', [AdminContentController::class, 'storeArticle']);
            Route::put('/articles/{id}', [AdminContentController::class, 'updateArticle']);
            Route::delete('/articles/{id}', [AdminContentController::class, 'deleteArticle']);

            Route::get('/users', [AdminDashboardController::class, 'users']);
            Route::get('/users/{id}', [AdminDashboardController::class, 'userShow']);
            Route::post('/users/{id}/toggle-status', [AdminDashboardController::class, 'toggleUserStatus']);
            Route::post('/users/{id}/role', [AdminDashboardController::class, 'assignRole']);

            Route::get('/settings', [AdminDashboardController::class, 'settings']);
            Route::post('/settings', [AdminDashboardController::class, 'updateSettings']);
            Route::post('/settings/upload', [AdminDashboardController::class, 'uploadBrandAsset']);
            Route::post('/system/clear-cache', [AdminDashboardController::class, 'clearCache']);
            Route::get('/audit-logs', [AdminDashboardController::class, 'auditLogs']);
        });
    });
});
