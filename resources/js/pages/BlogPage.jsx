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

            {/* Lead Newspaper Story */}
            {lead && (
                <Link
                    to={`/blog/${lead.slug}`}
                    className="grid grid-cols-1 lg:grid-cols-12 bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-teal-400 hover-lift transition group"
                >
                    <div className="lg:col-span-6 h-56 lg:h-80 bg-slate-100 relative overflow-hidden">
                        <img
                            src={lead.featured_image || '/images/hero-banner.jpg'}
                            alt={lang === 'bn' ? lead.title_bn : lead.title_en}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <span className="absolute top-4 left-4 px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold uppercase shadow-sm">
                            {lead.content_type}
                        </span>
                    </div>
                    <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
                        <div>
                            <div className="text-xs text-slate-500 mb-2 flex items-center gap-2">
                                <Calendar className="w-3.5 h-3.5 text-teal-600" />
                                {new Date(lead.published_at).toLocaleDateString()}
                            </div>
                            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 group-hover:text-teal-700 leading-snug mb-3">
                                {lang === 'bn' ? lead.title_bn : lead.title_en}
                            </h2>
                            <p className="text-sm text-slate-600 leading-relaxed line-clamp-4">
                                {lang === 'bn' ? lead.excerpt_bn : lead.excerpt_en}
                            </p>
                        </div>
                        <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-teal-700">
                            {lang === 'bn' ? 'বিস্তারিত পড়ুন' : 'Read Full Story'} <ArrowRight className="w-4 h-4" />
                        </div>
                    </div>
                </Link>
            )}

            {/* Multi-Column Newspaper Grid */}
            {rest.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {rest.map((a) => (
                        <Link
                            key={a.id}
                            to={`/blog/${a.slug}`}
                            className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-teal-400 hover-lift transition flex flex-col justify-between"
                        >
                            <div>
                                <div className="flex items-center justify-between mb-3">
                                    <span className="px-2.5 py-0.5 rounded bg-teal-50 text-teal-700 text-[11px] font-bold uppercase">{a.content_type}</span>
                                    <BookOpen className="w-4 h-4 text-slate-400" />
                                </div>
                                <h3 className="text-base font-bold text-slate-900 mb-2 leading-snug">{lang === 'bn' ? a.title_bn : a.title_en}</h3>
                                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">{lang === 'bn' ? a.excerpt_bn : a.excerpt_en}</p>
                            </div>
                            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                                <span>{new Date(a.published_at).toLocaleDateString()}</span>
                                <span className="text-teal-700 font-semibold">{lang === 'bn' ? 'পড়ুন →' : 'Read →'}</span>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
