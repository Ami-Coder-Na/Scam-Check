<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\ArticleCategory;
use App\Models\NewsletterSubscriber;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ArticleController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Article::published()->with('category:id,name_en,name_bn,slug');

        if ($type = $request->query('type')) {
            $query->where('content_type', $type);
        }

        if ($cat = $request->query('category')) {
            $query->whereHas('category', fn ($q) => $q->where('slug', $cat));
        }

        return response()->json([
            'articles' => $query->latest('published_at')->paginate(12),
            'categories' => ArticleCategory::all(),
        ]);
    }

    public function show(string $slug): JsonResponse
    {
        $article = Article::published()
            ->with(['category:id,name_en,name_bn,slug', 'tags:id,name_en,name_bn,slug'])
            ->where('slug', $slug)
            ->firstOrFail();

        $article->increment('views_count');

        return response()->json(['article' => $article]);
    }

    public function subscribe(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email:rfc', 'max:160'],
            'locale' => ['nullable', 'in:bn,en'],
        ]);

        NewsletterSubscriber::updateOrCreate(
            ['email' => strtolower($validated['email'])],
            ['locale' => $validated['locale'] ?? 'bn', 'is_active' => true]
        );

        return response()->json(['message' => 'Subscribed successfully.'], 201);
    }
}
