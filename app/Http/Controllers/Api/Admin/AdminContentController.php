<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\ArticleCategory;
use App\Models\Category;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AdminContentController extends Controller
{
    public function categories(): JsonResponse
    {
        return response()->json([
            'categories' => Category::with('subcategories')->orderBy('sort_order')->get(),
        ]);
    }

    public function storeCategory(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name_en' => ['required', 'string', 'max:120'],
            'name_bn' => ['required', 'string', 'max:160'],
            'icon' => ['nullable', 'string', 'max:60'],
            'description_en' => ['nullable', 'string'],
            'description_bn' => ['nullable', 'string'],
            'is_active' => ['boolean'],
            'sort_order' => ['integer'],
        ]);

        $validated['slug'] = Str::slug($validated['name_en']);
        $category = Category::create($validated);

        return response()->json(['category' => $category], 201);
    }

    public function updateCategory(Request $request, int $id): JsonResponse
    {
        $category = Category::findOrFail($id);
        $validated = $request->validate([
            'name_en' => ['sometimes', 'string', 'max:120'],
            'name_bn' => ['sometimes', 'string', 'max:160'],
            'icon' => ['nullable', 'string', 'max:60'],
            'description_en' => ['nullable', 'string'],
            'description_bn' => ['nullable', 'string'],
            'is_active' => ['boolean'],
            'sort_order' => ['integer'],
        ]);

        $category->update($validated);
        return response()->json(['category' => $category]);
    }

    public function articles(): JsonResponse
    {
        return response()->json([
            'articles' => Article::with('category:id,name_en,name_bn')->latest()->paginate(20),
            'article_categories' => ArticleCategory::all(),
        ]);
    }

    public function storeArticle(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'article_category_id' => ['required', 'integer', 'exists:article_categories,id'],
            'title_en' => ['required', 'string', 'max:255'],
            'title_bn' => ['required', 'string', 'max:300'],
            'excerpt_en' => ['nullable', 'string'],
            'excerpt_bn' => ['nullable', 'string'],
            'content_en' => ['required', 'string'],
            'content_bn' => ['required', 'string'],
            'content_type' => ['required', 'in:guide,alert,trend,case_study'],
            'status' => ['required', 'in:draft,scheduled,published'],
            'published_at' => ['nullable', 'date'],
        ]);

        $validated['slug'] = Str::slug($validated['title_en']).'-'.strtolower(Str::random(4));
        $validated['author_id'] = $request->user()->id;
        if ($validated['status'] === 'published' && empty($validated['published_at'])) {
            $validated['published_at'] = now();
        }

        $article = Article::create($validated);
        AuditLogger::log('article.created', $article, null, ['slug' => $article->slug], $request->user()->id, $request);

        return response()->json(['article' => $article], 201);
    }

    public function updateArticle(Request $request, int $id): JsonResponse
    {
        $article = Article::findOrFail($id);

        $validated = $request->validate([
            'article_category_id' => ['sometimes', 'integer', 'exists:article_categories,id'],
            'title_en' => ['sometimes', 'string', 'max:255'],
            'title_bn' => ['sometimes', 'string', 'max:300'],
            'excerpt_en' => ['nullable', 'string'],
            'excerpt_bn' => ['nullable', 'string'],
            'content_en' => ['sometimes', 'string'],
            'content_bn' => ['sometimes', 'string'],
            'content_type' => ['sometimes', 'in:guide,alert,trend,case_study'],
            'status' => ['sometimes', 'in:draft,scheduled,published'],
            'published_at' => ['nullable', 'date'],
        ]);

        if (($validated['status'] ?? null) === 'published' && empty($article->published_at) && empty($validated['published_at'])) {
            $validated['published_at'] = now();
        }

        $article->update($validated);
        AuditLogger::log('article.updated', $article, null, ['slug' => $article->slug], $request->user()->id, $request);

        return response()->json(['article' => $article->fresh()]);
    }

    public function deleteArticle(Request $request, int $id): JsonResponse
    {
        $article = Article::findOrFail($id);
        $slug = $article->slug;
        $article->delete();

        AuditLogger::log('article.deleted', null, ['slug' => $slug], null, $request->user()->id, $request);

        return response()->json(['message' => 'Article deleted successfully.']);
    }
}
