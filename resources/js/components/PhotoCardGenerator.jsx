import React, { useEffect, useRef, useState } from 'react';
import { Download, Image as ImageIcon, Link2, Loader2, Sparkles } from 'lucide-react';

export default function PhotoCardGenerator() {
    const canvasRef = useRef(null);
    const [title, setTitle] = useState('অনলাইনে অগ্রিম টাকা পাঠানোর আগে যাচাই করুন!');
    const [newsUrl, setNewsUrl] = useState('');
    const [badge, setBadge] = useState('সতর্কবার্তা • SCAM ALERT');
    const [bgImage, setBgImage] = useState(null);
    const [fetching, setFetching] = useState(false);
    const [fetchError, setFetchError] = useState('');

    const fetchFromUrl = async (targetUrl) => {
        const clean = (targetUrl ?? newsUrl).trim();
        if (!/^https?:\/\/.+/i.test(clean)) {
            setFetchError('সঠিক http/https URL দিন');
            return;
        }
        setFetching(true);
        setFetchError('');
        try {
            const token = localStorage.getItem('scamcheck_token');
            const res = await fetch('/api/v1/admin/fetch-url-meta', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({ url: clean }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'URL থেকে তথ্য আনা যায়নি');
            if (data.title) setTitle(data.title);
            if (data.image_data_url) {
                const img = new Image();
                img.onload = () => setBgImage(img);
                img.src = data.image_data_url;
            }
        } catch (err) {
            setFetchError(err?.message || 'URL থেকে তথ্য আনা যায়নি');
        } finally {
            setFetching(false);
        }
    };

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const size = 1080;
        canvas.width = size;
        canvas.height = size;

        const draw = () => {
            // Background
            const grad = ctx.createLinearGradient(0, 0, size, size);
            grad.addColorStop(0, '#041521');
            grad.addColorStop(0.55, '#072538');
            grad.addColorStop(1, '#0d9488');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, size, size);

            if (bgImage) {
                ctx.save();
                ctx.globalAlpha = 0.28;
                const scale = Math.max(size / bgImage.width, size / bgImage.height);
                const w = bgImage.width * scale;
                const h = bgImage.height * scale;
                ctx.drawImage(bgImage, (size - w) / 2, (size - h) / 2, w, h);
                ctx.restore();
            }

            // Subtle dark overlay for contrast
            const overlay = ctx.createLinearGradient(0, 0, 0, size);
            overlay.addColorStop(0, 'rgba(4, 21, 33, 0.55)');
            overlay.addColorStop(1, 'rgba(4, 21, 33, 0.92)');
            ctx.fillStyle = overlay;
            ctx.fillRect(0, 0, size, size);

            // Top Brand Pill
            ctx.fillStyle = '#0d9488';
            ctx.beginPath();
            ctx.roundRect(72, 72, 320, 56, 16);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 26px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif';
            ctx.fillText('ScamCheck BD', 104, 109);

            // Alert Badge
            ctx.fillStyle = '#e11d48';
            ctx.beginPath();
            ctx.roundRect(72, 260, Math.min(936, Math.max(260, ctx.measureText(badge).width + 80)), 54, 27);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 24px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif';
            ctx.fillText(badge, 102, 295);

            // Wrapped Headline
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 58px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif';
            const words = (title || '').split(' ');
            const lines = [];
            let line = '';
            for (const word of words) {
                const test = line ? `${line} ${word}` : word;
                if (ctx.measureText(test).width > 920) {
                    lines.push(line);
                    line = word;
                } else {
                    line = test;
                }
            }
            if (line) lines.push(line);

            let y = 400;
            for (const l of lines.slice(0, 5)) {
                ctx.fillText(l, 72, y);
                y += 82;
            }

            // Bottom Divider & URL
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(72, 900);
            ctx.lineTo(1008, 900);
            ctx.stroke();

            ctx.fillStyle = '#5eead4';
            ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
            ctx.fillText((newsUrl || 'scamcheckbd.org').slice(0, 58), 72, 955);

            ctx.fillStyle = '#cbd5e1';
            ctx.font = '500 22px "Noto Sans Bengali", sans-serif';
            ctx.fillText('লেনদেনের আগে যাচাই করুন • Check Before You Trust', 72, 1005);
        };

        draw();
    }, [title, newsUrl, badge, bgImage]);

    const handleDownload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const link = document.createElement('a');
        link.download = `scamcheck-card-${Date.now()}.jpg`;
        link.href = canvas.toDataURL('image/jpeg', 0.92);
        link.click();
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 text-xs shadow-2xs">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <ImageIcon className="w-4 h-4 text-teal-700" />
                    1:1 News Photo Card Generator
                </div>
                <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Badge / Tag</label>
                    <input value={badge} onChange={(e) => setBadge(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
                </div>
                <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">News / Post Title *</label>
                    <textarea rows={3} value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
                </div>
                <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block inline-flex items-center gap-1"><Link2 className="w-3.5 h-3.5" /> News / Report URL</label>
                    <div className="flex gap-2">
                        <input
                            value={newsUrl}
                            placeholder="https://example.com/news/..."
                            onChange={(e) => setNewsUrl(e.target.value)}
                            onPaste={(e) => {
                                const pasted = e.clipboardData.getData('text');
                                if (/^https?:\/\/.+/i.test(pasted.trim())) {
                                    setTimeout(() => fetchFromUrl(pasted.trim()), 50);
                                }
                            }}
                            className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200"
                        />
                        <button
                            type="button"
                            disabled={fetching}
                            onClick={() => fetchFromUrl()}
                            className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                            {fetching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                            {fetching ? 'Fetching...' : 'Fetch'}
                        </button>
                    </div>
                    {fetchError && <p className="text-[11px] text-rose-600 font-medium">{fetchError}</p>}
                </div>
                <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Background Image (Optional)</label>
                    <input
                        type="file"
                        accept="image/*"
                        className="w-full text-xs"
                        onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const img = new Image();
                            img.onload = () => setBgImage(img);
                            img.src = URL.createObjectURL(f);
                        }}
                    />
                </div>
                <button
                    type="button"
                    disabled={fetching}
                    onClick={() => (newsUrl.trim() ? fetchFromUrl() : null)}
                    className="w-full py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                    {fetching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    {fetching ? 'Generating...' : 'Generate Photo Card'}
                </button>
            </div>

            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 flex flex-col items-center gap-4 shadow-2xs">
                <div className="text-xs font-semibold text-slate-500">Live 1:1 Poster Preview</div>
                <canvas ref={canvasRef} className="w-full max-w-[460px] aspect-square rounded-2xl shadow-lg border border-slate-200" />
                <button
                    type="button"
                    onClick={handleDownload}
                    className="w-full max-w-[460px] py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                    <Download className="w-4 h-4" />
                    Download 1:1 JPEG (1080×1080)
                </button>
            </div>
        </div>
    );
}
