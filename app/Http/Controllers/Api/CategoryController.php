<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\Category;
use App\Models\Report;
use Illuminate\Http\JsonResponse;

class CategoryController extends Controller
{
    public function index(): JsonResponse
    {
        $categories = Category::where('is_active', true)
            ->with('subcategories')
            ->withCount(['reports as public_reports_count' => fn ($q) => $q->published()])
            ->orderBy('sort_order')
            ->get();

        return response()->json(['categories' => $categories]);
    }

    public function show(string $slug): JsonResponse
    {
        $category = Category::where('slug', $slug)
            ->where('is_active', true)
            ->with('subcategories')
            ->firstOrFail();

        $reports = Report::published()
            ->where('category_id', $category->id)
            ->latest('published_at')
            ->paginate(12);

        $articles = Article::published()
            ->latest('published_at')
            ->limit(4)
            ->get(['id', 'title_en', 'title_bn', 'slug', 'excerpt_en', 'excerpt_bn', 'content_type', 'published_at']);

        return response()->json([
            'category' => $category,
            'reports' => $reports,
            'articles' => $articles,
        ]);
    }
}
