<?php

use App\Models\Article;
use App\Models\Category;
use App\Models\Report;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/robots.txt', function () {
    $content = implode("\n", [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /dashboard',
        'Disallow: /track',
        'Disallow: /api/',
        'Sitemap: '.url('/sitemap.xml'),
    ]);

    return response($content, 200)->header('Content-Type', 'text/plain');
});

Route::get('/sitemap.xml', function () {
    $reports = Report::published()->select('slug', 'updated_at')->latest('published_at')->limit(500)->get();
    $categories = Category::where('is_active', true)->select('slug', 'updated_at')->get();
    $articles = Article::published()->select('slug', 'updated_at')->get();

    return response()->view('sitemap', compact('reports', 'categories', 'articles'))
        ->header('Content-Type', 'application/xml');
});

Route::get('/{any?}', function (Request $request, ?string $any = null) {
    $seo = [
        'title' => 'ScamCheck BD – লেনদেনের আগে যাচাই করুন, প্রতারণা থেকে বাঁচুন',
        'description' => 'Bangladesh community-driven scam reporting and verification platform. Search suspicious phone numbers, Facebook pages, websites, and online shops.',
        'robots' => ($request->is('admin*') || $request->is('dashboard*') || $request->is('track*'))
            ? 'noindex, nofollow'
            : 'index, follow',
        'canonical' => url()->current(),
    ];

    if ($any && preg_match('#^reports/([a-z0-9\-]+)$#i', $any, $m)) {
        $report = Report::published()->where('slug', $m[1])->first();
        if ($report) {
            $seo['title'] = $report->title.' | ScamCheck BD';
            $seo['description'] = str($report->description)->limit(155)->toString();
        }
    } elseif ($any && preg_match('#^blog/([a-z0-9\-]+)$#i', $any, $m)) {
        $article = Article::published()->where('slug', $m[1])->first();
        if ($article) {
            $seo['title'] = ($article->seo_title ?: $article->title_bn).' | ScamCheck BD';
            $seo['description'] = $article->meta_description ?: str($article->excerpt_bn ?: $article->excerpt_en)->limit(155)->toString();
        }
    }

    return view('app', compact('seo'));
})->where('any', '.*');
