<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\Category;
use App\Models\Entity;
use App\Models\Report;
use App\Models\User;
use App\Services\IdentifierNormalizer;
use Illuminate\Http\JsonResponse;

class HomeController extends Controller
{
    public function index(): JsonResponse
    {
        $recentReports = Report::published()
            ->with([
                'category:id,name_en,name_bn,slug',
                'publicEvidenceFiles' => fn ($q) => $q->where('mime_type', 'like', 'image/%')->limit(1),
            ])
            ->latest('published_at')
            ->limit(6)
            ->get()
            ->map(function (Report $r) {
                $thumb = $r->publicEvidenceFiles->first();
                return [
                    'id' => $r->id,
                    'tracking_id' => $r->tracking_id,
                    'title' => $r->title,
                    'slug' => $r->slug,
                    'scam_type' => $r->scam_type,
                    'entity_name' => $r->entity_name,
                    'description' => \Illuminate\Support\Str::limit($r->description, 115),
                    'masked_phone' => IdentifierNormalizer::maskPhone($r->phone_number),
                    'district' => $r->district,
                    'status' => $r->status,
                    'views_count' => $r->views_count,
                    'comments_count' => $r->comments_count,
                    'published_at' => $r->published_at,
                    'category' => $r->category,
                    'has_evidence' => $r->publicEvidenceFiles->isNotEmpty(),
                    'thumbnail_url' => $thumb ? '/api/v1/evidence/'.$thumb->id : null,
                ];
            });

        $recentlyReviewed = Report::published()
            ->whereIn('status', [Report::STATUS_REVIEWED_EVIDENCE_AVAILABLE, Report::STATUS_DISPUTED, Report::STATUS_RESOLVED])
            ->with('category:id,name_en,name_bn,slug')
            ->latest('reviewed_at')
            ->limit(4)
            ->get(['id', 'tracking_id', 'title', 'slug', 'entity_name', 'scam_type', 'category_id', 'district', 'status', 'reviewed_at']);

        $popularCategories = Category::where('is_active', true)
            ->withCount(['reports as public_reports_count' => fn ($q) => $q->published()])
            ->orderBy('sort_order')
            ->limit(8)
            ->get();

        $mostSearchedEntities = Entity::orderByDesc('search_count')
            ->limit(5)
            ->get(['id', 'entity_uid', 'name', 'entity_type', 'public_status', 'submitted_reports_count', 'reviewed_reports_count', 'search_count']);

        $latestArticles = Article::published()
            ->with('category:id,name_en,name_bn,slug')
            ->latest('published_at')
            ->limit(3)
            ->get(['id', 'article_category_id', 'title_en', 'title_bn', 'slug', 'excerpt_en', 'excerpt_bn', 'content_type', 'featured_image', 'published_at']);

        $stats = [
            'total_public_reports' => Report::published()->count(),
            'reviewed_reports' => Report::published()->where('status', Report::STATUS_REVIEWED_EVIDENCE_AVAILABLE)->count(),
            'total_entities' => Entity::count(),
            'registered_users' => User::where('is_active', true)->count(),
            'total_categories' => Category::where('is_active', true)->count(),
        ];

        $districtStats = Report::published()
            ->selectRaw('district, count(*) as total')
            ->whereNotNull('district')
            ->groupBy('district')
            ->orderByDesc('total')
            ->get();

        return response()->json([
            'recent_reports' => $recentReports,
            'recently_reviewed' => $recentlyReviewed,
            'popular_categories' => $popularCategories,
            'most_searched_entities' => $mostSearchedEntities,
            'latest_articles' => $latestArticles,
            'stats' => $stats,
            'district_stats' => $districtStats,
        ]);
    }
}
