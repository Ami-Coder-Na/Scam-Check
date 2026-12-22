import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookOpen, Calendar } from 'lucide-react';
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
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
                <Link to="/blog" className="text-xs font-semibold text-teal-700 hover:underline">
                    ← {lang === 'bn' ? 'সব সচেতনতা লেখা' : 'All Awareness Articles'}
                </Link>
                <article className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 mt-3 shadow-xs">
                    <span className="inline-block px-2.5 py-0.5 rounded bg-teal-50 text-teal-700 text-xs font-semibold uppercase mb-3">
                        {article.content_type}
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3">
                        {lang === 'bn' ? article.title_bn : article.title_en}
                    </h1>
                    <div className="text-xs text-slate-400 mb-6 flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(article.published_at).toLocaleDateString()}
                    </div>
                    <div className="prose prose-sm max-w-none text-slate-700 whitespace-pre-line leading-relaxed">
                        {lang === 'bn' ? article.content_bn : article.content_en}
                    </div>
                </article>
            </div>
        );
    }

    return (
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8">
            <h1 className="text-2xl font-bold text-slate-900 mb-2">
                {contentType === 'alert'
                    ? (lang === 'bn' ? 'সংবাদ ও সাম্প্রতিক সতর্কতা' : 'Scam News & Alerts')
                    : (lang === 'bn' ? 'সতর্কতা ও সচেতনতা ব্লগ' : 'Scam Awareness & Educational Blog')}
            </h1>
            <p className="text-sm text-slate-600 mb-6">
                {lang === 'bn' ? 'অনলাইন নিরাপত্তা গাইড, সাম্প্রতিক প্রতারণার ধরন ও প্রতিরোধ টিপস।' : 'Prevention guides, emerging scam trends, and digital safety tips.'}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {articles.map((a) => (
                    <Link key={a.id} to={`/blog/${a.slug}`} className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-teal-400 hover:shadow-sm transition flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between mb-3">
                                <span className="px-2 py-0.5 rounded bg-teal-50 text-teal-700 text-[11px] font-semibold uppercase">{a.content_type}</span>
                                <BookOpen className="w-4 h-4 text-slate-400" />
                            </div>
                            <h3 className="text-base font-bold text-slate-900 mb-2">{lang === 'bn' ? a.title_bn : a.title_en}</h3>
                            <p className="text-xs text-slate-600 line-clamp-3">{lang === 'bn' ? a.excerpt_bn : a.excerpt_en}</p>
                        </div>
                        <div className="mt-4 text-[11px] text-slate-400">{new Date(a.published_at).toLocaleDateString()}</div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
