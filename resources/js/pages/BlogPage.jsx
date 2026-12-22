import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookOpen, Calendar, ArrowRight, Eye, Newspaper } from 'lucide-react';
import api from '../lib/api';
import { useLang } from '../context/LanguageContext';

export default function BlogPage({ contentType = '' }) {
    const { slug } = useParams();
    const { lang } = useLang();
    const [articles, setArticles] = useState([]);
    const [article, setArticle] = useState(null);

    useEffect(() => {
        if (slug) {
            api.get(`/articles/${slug}`).then((res) => setArticle(res.data.article)).catch(() => setArticle(null));
        } else {
            api.get('/articles', { params: contentType ? { type: contentType } : {} })
                .then((res) => setArticles(res.data.articles?.data || []))
                .catch(() => {});
        }
    }, [slug, contentType]);

    if (slug && article) {
        return (
            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
                <div className="flex items-center justify-between mb-4 text-xs">
                    <Link to={article.content_type === 'alert' ? '/news' : '/blog'} className="font-semibold text-teal-700 hover:underline">
                        ← {article.content_type === 'alert' ? (lang === 'bn' ? 'সব সংবাদ' : 'All News') : (lang === 'bn' ? 'সব সচেতনতা লেখা' : 'All Awareness Articles')}
                    </Link>
                    <span className="inline-flex items-center gap-1.5 text-slate-500">
                        <Eye className="w-3.5 h-3.5" /> {article.views_count ?? 0} {lang === 'bn' ? 'বার পঠিত' : 'views'}
                    </span>
                </div>

                <article className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                    <div className="h-56 sm:h-72 w-full bg-gradient-to-br from-[#072538] to-[#0f5c6e] relative overflow-hidden">
                        <img
                            src={article.featured_image || '/images/hero-banner.jpg'}
                            alt={lang === 'bn' ? article.title_bn : article.title_en}
                            className="w-full h-full object-cover opacity-85"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                        <div className="absolute bottom-5 left-6 right-6 text-white">
                            <span className="inline-block px-2.5 py-0.5 rounded bg-rose-600 text-white text-[11px] font-bold uppercase mb-2">
                                {article.content_type}
                            </span>
                            <h1 className="text-2xl sm:text-3xl font-bold leading-snug">
                                {lang === 'bn' ? article.title_bn : article.title_en}
                            </h1>
                        </div>
                    </div>

                    <div className="p-6 sm:p-8">
                        <div className="text-xs text-slate-500 mb-6 pb-4 border-b border-slate-100 flex items-center gap-4">
                            <span className="inline-flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5 text-teal-600" />
                                {new Date(article.published_at).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', { dateStyle: 'long' })}
                            </span>
                            {article.category && (
                                <span className="px-2.5 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                                    {lang === 'bn' ? article.category.name_bn : article.category.name_en}
                                </span>
                            )}
                        </div>
                        <div className="prose prose-sm max-w-none text-slate-800 whitespace-pre-line leading-relaxed text-sm sm:text-base">
                            {lang === 'bn' ? article.content_bn : article.content_en}
                        </div>
                    </div>
                </article>
            </div>
        );
    }

    const lead = articles[0];
    const rest = articles.slice(1);

    return (
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-8">
            <div className="border-b-2 border-slate-900 pb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-700 mb-1">
                        <Newspaper className="w-4 h-4" />
                        {contentType === 'alert' ? (lang === 'bn' ? 'প্রতারণা সংবাদ বুলেটিন' : 'Scam News Bulletin') : (lang === 'bn' ? 'সচেতনতা ও গাইড' : 'Awareness & Guides')}
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                        {contentType === 'alert'
                            ? (lang === 'bn' ? 'সংবাদ ও সাম্প্রতিক সতর্কতা' : 'Scam News & Alerts')
                            : (lang === 'bn' ? 'সতর্কতা ও সচেতনতা ব্লগ' : 'Scam Awareness & Educational Blog')}
                    </h1>
                </div>
                <p className="text-xs text-slate-600">
                    {new Date().toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', { dateStyle: 'full' })}
                </p>
            </div>

            {/* 4-Column Newspaper Card Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {articles.map((a) => (
                    <Link
                        key={a.id}
                        to={`/blog/${a.slug}`}
                        className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-teal-400 hover-lift transition flex flex-col justify-between group"
                    >
                        <div>
                            <div className="h-44 w-full bg-slate-100 relative overflow-hidden border-b border-slate-100">
                                <img
                                    src={a.featured_image || '/images/hero-banner.jpg'}
                                    alt={lang === 'bn' ? a.title_bn : a.title_en}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                                <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-bold uppercase shadow-xs">
                                    {a.content_type}
                                </span>
                            </div>
                            <div className="p-4 space-y-2">
                                <h3 className="text-sm font-bold text-slate-900 group-hover:text-teal-700 line-clamp-2 leading-snug">
                                    {lang === 'bn' ? a.title_bn : a.title_en}
                                </h3>
                                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                                    {lang === 'bn' ? a.excerpt_bn : a.excerpt_en}
                                </p>
                            </div>
                        </div>
                        <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between text-[11px] text-slate-500">
                            <span className="inline-flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5" />
                                {new Date(a.published_at).toLocaleDateString()}
                            </span>
                            <span className="text-teal-700 font-bold inline-flex items-center gap-1">
                                {lang === 'bn' ? 'পড়ুন' : 'Read'} <ArrowRight className="w-3 h-3" />
                            </span>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
