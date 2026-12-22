<?php echo '<?xml version="1.0" encoding="UTF-8"?>'; ?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    <url>
        <loc>{{ url('/') }}</loc>
        <changefreq>daily</changefreq>
        <priority>1.0</priority>
    </url>
    <url>
        <loc>{{ url('/search') }}</loc>
        <changefreq>daily</changefreq>
        <priority>0.9</priority>
    </url>
    <url>
        <loc>{{ url('/categories') }}</loc>
        <changefreq>weekly</changefreq>
        <priority>0.8</priority>
    </url>
    <url>
        <loc>{{ url('/blog') }}</loc>
        <changefreq>weekly</changefreq>
        <priority>0.8</priority>
    </url>
    @foreach($categories as $category)
    <url>
        <loc>{{ url('/categories/' . $category->slug) }}</loc>
        <lastmod>{{ $category->updated_at?->toAtomString() }}</lastmod>
        <priority>0.7</priority>
    </url>
    @endforeach
    @foreach($reports as $report)
    <url>
        <loc>{{ url('/reports/' . $report->slug) }}</loc>
        <lastmod>{{ $report->updated_at?->toAtomString() }}</lastmod>
        <priority>0.8</priority>
    </url>
    @endforeach
    @foreach($articles as $article)
    <url>
        <loc>{{ url('/blog/' . $article->slug) }}</loc>
        <lastmod>{{ $article->updated_at?->toAtomString() }}</lastmod>
        <priority>0.7</priority>
    </url>
    @endforeach
</urlset>
