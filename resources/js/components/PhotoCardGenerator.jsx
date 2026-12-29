import React, { useEffect, useRef, useState } from 'react';
import { Download, Image as ImageIcon, Link2, Loader2, Sparkles } from 'lucide-react';

export default function PhotoCardGenerator() {
    const canvasRef = useRef(null);
    const [title, setTitle] = useState('অনলাইনে অগ্রিম টাকা পাঠানোর আগে যাচাই করুন!');
    const [newsUrl, setNewsUrl] = useState('');
    const [badge, setBadge] = useState('সতর্কবার্তা • SCAM ALERT');
    const [template, setTemplate] = useState('breaking_tv');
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
            const wrapText = (text, maxWidth, font) => {
                ctx.font = font;
                const words = (text || '').split(' ');
                const lines = [];
                let line = '';
                for (const word of words) {
                    const test = line ? `${line} ${word}` : word;
                    if (ctx.measureText(test).width > maxWidth) {
                        if (line) lines.push(line);
                        line = word;
                    } else {
                        line = test;
                    }
                }
                if (line) lines.push(line);
                return lines;
            };

            const drawCoverPhoto = (x, y, w, h, radius = 0) => {
                ctx.save();
                if (radius > 0) {
                    ctx.beginPath();
                    ctx.roundRect(x, y, w, h, radius);
                    ctx.clip();
                } else {
                    ctx.beginPath();
                    ctx.rect(x, y, w, h);
                    ctx.clip();
                }
                if (bgImage) {
                    // Crop bottom 13% to remove baked-in newspaper og:image watermark bars
                    const srcW = bgImage.width;
                    const srcH = bgImage.height * 0.87;
                    const scale = Math.max(w / srcW, h / srcH);
                    const dw = srcW * scale;
                    const dh = srcH * scale;
                    ctx.drawImage(bgImage, 0, 0, srcW, srcH, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
                } else {
                    const g = ctx.createLinearGradient(x, y, x + w, y + h);
                    g.addColorStop(0, '#0f172a');
                    g.addColorStop(1, '#0d9488');
                    ctx.fillStyle = g;
                    ctx.fillRect(x, y, w, h);
                }
                ctx.restore();
            };

            const todayStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

            if (template === 'quote_card') {
                // Template 1: Quote Speech Bubble Card (Dark Emerald)
                ctx.fillStyle = '#063329';
                ctx.fillRect(0, 0, size, size);
                drawCoverPhoto(0, 0, size, 520);
                const fade = ctx.createLinearGradient(0, 360, 0, 520);
                fade.addColorStop(0, 'rgba(6, 51, 41, 0)');
                fade.addColorStop(1, 'rgba(6, 51, 41, 1)');
                ctx.fillStyle = fade;
                ctx.fillRect(0, 360, size, 160);

                // White speech bubble
                ctx.fillStyle = '#f8fafc';
                ctx.beginPath();
                ctx.roundRect(72, 460, size - 144, 490, 32);
                ctx.fill();
                // Speech pointer
                ctx.beginPath();
                ctx.moveTo(160, 460);
                ctx.lineTo(240, 395);
                ctx.lineTo(245, 460);
                ctx.closePath();
                ctx.fill();

                // Red quote mark
                ctx.fillStyle = '#e11d48';
                ctx.font = 'bold 110px Georgia, serif';
                ctx.fillText('“', 105, 565);

                const lines = wrapText(title, size - 240, 'bold 42px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif');
                ctx.fillStyle = '#0f172a';
                let y = 605;
                for (const l of lines.slice(0, 5)) {
                    ctx.fillText(l, 120, y);
                    y += 60;
                }

                // Footer
                ctx.fillStyle = '#e2e8f0';
                ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
                ctx.fillText('scamcheckbd.org', 72, 1020);
                ctx.fillStyle = '#5eead4';
                ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
                ctx.textAlign = 'right';
                ctx.fillText('ScamCheck BD', size - 72, 1022);
                ctx.textAlign = 'left';
            } else if (template === 'light_news') {
                // Template 2: Light News Card (Photo Top + White Bottom)
                ctx.fillStyle = '#f8fafc';
                ctx.fillRect(0, 0, size, size);
                drawCoverPhoto(0, 0, size, 540);

                // Top-left badge
                ctx.font = 'bold 22px "Noto Sans Bengali", sans-serif';
                const bW = Math.min(520, Math.max(180, ctx.measureText(badge).width + 44));
                ctx.fillStyle = '#e11d48';
                ctx.beginPath();
                ctx.roundRect(44, 44, bW, 46, 12);
                ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.fillText(badge, 66, 74);

                const lines = wrapText(title, size - 120, 'bold 46px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif');
                let y = 625;
                lines.slice(0, 5).forEach((l, idx) => {
                    ctx.fillStyle = idx === 0 ? '#dc2626' : '#0f172a';
                    ctx.fillText(l, 60, y);
                    y += 64;
                });

                ctx.strokeStyle = '#e2e8f0';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(60, 965);
                ctx.lineTo(size - 60, 965);
                ctx.stroke();

                ctx.fillStyle = '#0d9488';
                ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
                ctx.fillText('scamcheckbd.org', 60, 1020);
                ctx.fillStyle = '#0f172a';
                ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
                ctx.textAlign = 'right';
                ctx.fillText('ScamCheck BD', size - 60, 1022);
                ctx.textAlign = 'left';
            } else if (template === 'top_headline') {
                // Template 3: Top Headline + Bottom Rounded Photo
                ctx.fillStyle = '#fff5f7';
                ctx.fillRect(0, 0, size, size);

                ctx.fillStyle = '#64748b';
                ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
                ctx.fillText(`${badge.slice(0, 24)} | ${todayStr}`, 60, 74);

                ctx.fillStyle = '#0d9488';
                ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
                ctx.textAlign = 'right';
                ctx.fillText('ScamCheck BD', size - 60, 76);
                ctx.textAlign = 'left';

                const lines = wrapText(title, size - 140, 'bold 46px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif');
                ctx.fillStyle = '#1e1b4b';
                ctx.textAlign = 'center';
                let y = 175;
                for (const l of lines.slice(0, 4)) {
                    ctx.fillText(l, size / 2, y);
                    y += 64;
                }
                ctx.textAlign = 'left';

                drawCoverPhoto(64, 435, size - 128, 540, 28);

                ctx.fillStyle = '#64748b';
                ctx.font = '500 22px "Noto Sans Bengali", sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('লেনদেনের আগে যাচাই করুন • scamcheckbd.org', size / 2, 1025);
                ctx.textAlign = 'left';
            } else if (template === 'sunset_coral') {
                // Template 5: Vibrant Sunset Coral & Magenta
                const grad = ctx.createLinearGradient(0, 0, size, size);
                grad.addColorStop(0, '#be123c');
                grad.addColorStop(0.55, '#e11d48');
                grad.addColorStop(1, '#f97316');
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, size, size);

                drawCoverPhoto(56, 120, size - 112, 470, 28);

                ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
                ctx.beginPath();
                ctx.roundRect(56, 46, 250, 48, 14);
                ctx.fill();
                ctx.fillStyle = '#be123c';
                ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
                ctx.fillText('ScamCheck BD', 84, 78);

                ctx.fillStyle = '#fef08a';
                ctx.font = 'bold 22px "Noto Sans Bengali", sans-serif';
                ctx.textAlign = 'right';
                ctx.fillText(badge, size - 56, 78);
                ctx.textAlign = 'left';

                const lines = wrapText(title, size - 120, 'bold 48px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif');
                ctx.fillStyle = '#ffffff';
                let y = 665;
                for (const l of lines.slice(0, 4)) {
                    ctx.fillText(l, 60, y);
                    y += 66;
                }

                ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
                ctx.fillRect(0, 976, size, 104);
                ctx.fillStyle = '#fef08a';
                ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
                ctx.fillText('scamcheckbd.org', 56, 1036);
                ctx.fillStyle = '#ffffff';
                ctx.font = '500 22px "Noto Sans Bengali", sans-serif';
                ctx.textAlign = 'right';
                ctx.fillText('লেনদেনের আগে যাচাই করুন', size - 56, 1036);
                ctx.textAlign = 'left';
            } else if (template === 'royal_teal') {
                // Template 6: Royal Teal & Ocean Blue
                const grad = ctx.createLinearGradient(0, 0, size, size);
                grad.addColorStop(0, '#0f766e');
                grad.addColorStop(1, '#0369a1');
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, size, size);

                drawCoverPhoto(0, 0, size, 520);
                const fade = ctx.createLinearGradient(0, 380, 0, 520);
                fade.addColorStop(0, 'rgba(15, 118, 110, 0)');
                fade.addColorStop(1, 'rgba(15, 118, 110, 1)');
                ctx.fillStyle = fade;
                ctx.fillRect(0, 380, size, 140);

                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.roundRect(56, 540, Math.min(520, Math.max(200, ctx.measureText(badge).width + 60)), 46, 23);
                ctx.fill();
                ctx.fillStyle = '#0f766e';
                ctx.font = 'bold 22px "Noto Sans Bengali", sans-serif';
                ctx.fillText(badge, 80, 570);

                const lines = wrapText(title, size - 120, 'bold 48px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif');
                ctx.fillStyle = '#ffffff';
                let y = 655;
                for (const l of lines.slice(0, 4)) {
                    ctx.fillText(l, 56, y);
                    y += 68;
                }

                ctx.strokeStyle = 'rgba(255,255,255,0.25)';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(56, 965);
                ctx.lineTo(size - 56, 965);
                ctx.stroke();

                ctx.fillStyle = '#99f6e4';
                ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
                ctx.fillText('scamcheckbd.org', 56, 1020);
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
                ctx.textAlign = 'right';
                ctx.fillText('ScamCheck BD', size - 56, 1020);
                ctx.textAlign = 'left';
            } else if (template === 'midnight_gold') {
                // Template 7: Midnight Gold Luxury
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(0, 0, size, size);

                // Gold outer frame
                ctx.strokeStyle = '#f59e0b';
                ctx.lineWidth = 6;
                ctx.strokeRect(24, 24, size - 48, size - 48);

                drawCoverPhoto(56, 56, size - 112, 480, 18);

                ctx.fillStyle = '#f59e0b';
                ctx.fillRect(56, 576, 140, 6);

                ctx.fillStyle = '#fbbf24';
                ctx.font = 'bold 22px "Noto Sans Bengali", sans-serif';
                ctx.fillText(badge, 56, 622);

                const lines = wrapText(title, size - 120, 'bold 46px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif');
                let y = 695;
                lines.slice(0, 4).forEach((l, idx) => {
                    ctx.fillStyle = idx === 0 ? '#fde68a' : '#ffffff';
                    ctx.fillText(l, 56, y);
                    y += 66;
                });

                ctx.fillStyle = '#f59e0b';
                ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
                ctx.fillText('ScamCheck BD', 56, 1015);
                ctx.fillStyle = '#94a3b8';
                ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
                ctx.textAlign = 'right';
                ctx.fillText(`scamcheckbd.org  •  ${todayStr}`, size - 56, 1015);
                ctx.textAlign = 'left';
            } else if (template === 'clean_editorial') {
                // Template 8: Clean Editorial Magazine
                ctx.fillStyle = '#fafaf9';
                ctx.fillRect(0, 0, size, size);

                // Top color bar
                ctx.fillStyle = '#0d9488';
                ctx.fillRect(0, 0, size / 2, 16);
                ctx.fillStyle = '#e11d48';
                ctx.fillRect(size / 2, 0, size / 2, 16);

                ctx.fillStyle = '#0f172a';
                ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
                ctx.fillText('ScamCheck BD', 56, 82);
                ctx.fillStyle = '#64748b';
                ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
                ctx.textAlign = 'right';
                ctx.fillText(todayStr, size - 56, 82);
                ctx.textAlign = 'left';

                const lines = wrapText(title, size - 112, 'bold 46px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif');
                ctx.fillStyle = '#0f172a';
                let y = 165;
                for (const l of lines.slice(0, 4)) {
                    ctx.fillText(l, 56, y);
                    y += 64;
                }

                drawCoverPhoto(56, 440, size - 112, 510, 20);

                ctx.fillStyle = '#e11d48';
                ctx.font = 'bold 22px "Noto Sans Bengali", sans-serif';
                ctx.fillText(badge, 56, 1015);
                ctx.fillStyle = '#0d9488';
                ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
                ctx.textAlign = 'right';
                ctx.fillText('scamcheckbd.org', size - 56, 1015);
                ctx.textAlign = 'left';
            } else if (template === 'modern_split') {
                // Template 9: Modern Vertical Split (Photo Left + Navy Right)
                ctx.fillStyle = '#0b192c';
                ctx.fillRect(0, 0, size, size);
                drawCoverPhoto(0, 0, 470, size);

                // Vertical accent divider
                ctx.fillStyle = '#14b8a6';
                ctx.fillRect(470, 0, 8, size);

                ctx.fillStyle = '#e11d48';
                ctx.beginPath();
                ctx.roundRect(515, 64, Math.min(510, Math.max(200, ctx.measureText(badge).width + 48)), 46, 12);
                ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 20px "Noto Sans Bengali", sans-serif';
                ctx.fillText(badge, 539, 94);

                const lines = wrapText(title, 510, 'bold 42px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif');
                ctx.fillStyle = '#ffffff';
                let y = 210;
                for (const l of lines.slice(0, 8)) {
                    ctx.fillText(l, 515, y);
                    y += 62;
                }

                ctx.fillStyle = '#5eead4';
                ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
                ctx.fillText('ScamCheck BD', 515, 975);
                ctx.fillStyle = '#94a3b8';
                ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
                ctx.fillText(`scamcheckbd.org  •  ${todayStr}`, 515, 1015);
            } else if (template === 'glass_overlay') {
                // Template 10: Full-Bleed Photo + Frosted Glass Card
                drawCoverPhoto(0, 0, size, size);

                const darkFade = ctx.createLinearGradient(0, 350, 0, size);
                darkFade.addColorStop(0, 'rgba(2, 6, 23, 0)');
                darkFade.addColorStop(1, 'rgba(2, 6, 23, 0.85)');
                ctx.fillStyle = darkFade;
                ctx.fillRect(0, 350, size, size - 350);

                // Top brand pill
                ctx.fillStyle = 'rgba(13, 148, 136, 0.92)';
                ctx.beginPath();
                ctx.roundRect(48, 44, 250, 48, 14);
                ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
                ctx.fillText('ScamCheck BD', 74, 76);

                // Frosted glass bottom card
                ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
                ctx.strokeStyle = 'rgba(94, 234, 212, 0.45)';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.roundRect(48, 560, size - 96, 464, 28);
                ctx.fill();
                ctx.stroke();

                ctx.fillStyle = '#f43f5e';
                ctx.font = 'bold 22px "Noto Sans Bengali", sans-serif';
                ctx.fillText(badge, 84, 622);

                const lines = wrapText(title, size - 176, 'bold 46px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif');
                ctx.fillStyle = '#ffffff';
                let y = 695;
                for (const l of lines.slice(0, 4)) {
                    ctx.fillText(l, 84, y);
                    y += 66;
                }

                ctx.fillStyle = '#5eead4';
                ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
                ctx.fillText('scamcheckbd.org', 84, 985);
                ctx.fillStyle = '#cbd5e1';
                ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
                ctx.textAlign = 'right';
                ctx.fillText(todayStr, size - 84, 985);
                ctx.textAlign = 'left';
            } else if (template === 'gradient_frame') {
                // Template 11: Vibrant Gradient Frame + Crisp White Card
                const outerGrad = ctx.createLinearGradient(0, 0, size, size);
                outerGrad.addColorStop(0, '#6366f1');
                outerGrad.addColorStop(0.5, '#0d9488');
                outerGrad.addColorStop(1, '#ec4899');
                ctx.fillStyle = outerGrad;
                ctx.fillRect(0, 0, size, size);

                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.roundRect(32, 32, size - 64, size - 64, 28);
                ctx.fill();

                drawCoverPhoto(56, 56, size - 112, 480, 20);

                ctx.fillStyle = '#0d9488';
                ctx.font = 'bold 22px "Noto Sans Bengali", sans-serif';
                ctx.fillText(badge, 64, 588);

                const lines = wrapText(title, size - 128, 'bold 46px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif');
                ctx.fillStyle = '#0f172a';
                let y = 660;
                for (const l of lines.slice(0, 4)) {
                    ctx.fillText(l, 64, y);
                    y += 66;
                }

                ctx.fillStyle = '#6366f1';
                ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
                ctx.fillText('ScamCheck BD', 64, 1005);
                ctx.fillStyle = '#64748b';
                ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
                ctx.textAlign = 'right';
                ctx.fillText('scamcheckbd.org', size - 64, 1005);
                ctx.textAlign = 'left';
            } else if (template === 'bold_minimal') {
                // Template 12: Bold Crimson & Charcoal
                const bg = ctx.createLinearGradient(0, 0, size, size);
                bg.addColorStop(0, '#18181b');
                bg.addColorStop(1, '#450a0a');
                ctx.fillStyle = bg;
                ctx.fillRect(0, 0, size, size);

                drawCoverPhoto(56, 56, size - 112, 490, 24);

                ctx.fillStyle = '#fde047';
                ctx.font = 'bold 22px "Noto Sans Bengali", sans-serif';
                ctx.fillText(badge, 64, 602);

                const lines = wrapText(title, size - 128, 'bold 48px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif');
                let y = 675;
                lines.slice(0, 4).forEach((l, idx) => {
                    ctx.fillStyle = idx === 0 ? '#ffffff' : '#fecaca';
                    ctx.fillText(l, 64, y);
                    y += 68;
                });

                ctx.fillStyle = '#fb7185';
                ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
                ctx.fillText('scamcheckbd.org', 64, 1015);
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
                ctx.textAlign = 'right';
                ctx.fillText('ScamCheck BD', size - 64, 1015);
                ctx.textAlign = 'left';
            } else {
                // Template 4: Breaking TV News (Photo Top + Red Date Ribbon + Deep Blue Bottom)
                drawCoverPhoto(0, 0, size, 600);

                // Top-left brand badge
                ctx.fillStyle = '#0d9488';
                ctx.beginPath();
                ctx.roundRect(44, 40, 250, 50, 14);
                ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
                ctx.fillText('ScamCheck BD', 72, 73);

                // Source tag on photo bottom-left
                ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
                ctx.fillRect(40, 520, 170, 46);
                ctx.fillStyle = '#e11d48';
                ctx.fillRect(40, 520, 8, 46);
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 22px "Noto Sans Bengali", sans-serif';
                ctx.fillText('সংগৃহীত', 62, 550);

                // Red ribbon bar
                ctx.fillStyle = '#be123c';
                ctx.fillRect(0, 600, size, 52);
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(`${todayStr}  •  ${badge}`, size / 2, 634);
                ctx.textAlign = 'left';

                // Deep blue bottom panel
                const blueGrad = ctx.createLinearGradient(0, 652, 0, size);
                blueGrad.addColorStop(0, '#0c356a');
                blueGrad.addColorStop(1, '#061a3c');
                ctx.fillStyle = blueGrad;
                ctx.fillRect(0, 652, size, size - 652);

                const lines = wrapText(title, size - 120, 'bold 52px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif');
                ctx.textAlign = 'center';
                let y = 745;
                lines.slice(0, 4).forEach((l, idx) => {
                    ctx.fillStyle = idx >= lines.length - 1 && lines.length > 1 ? '#fde047' : '#ffffff';
                    ctx.fillText(l, size / 2, y);
                    y += 72;
                });
                ctx.textAlign = 'left';
            }
        };

        draw();
    }, [title, newsUrl, badge, template, bgImage]);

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
                <div className="w-full flex flex-wrap items-center justify-center gap-2 pb-2 border-b border-slate-100">
                    {[
                        { id: 'breaking_tv', label: 'Breaking TV' },
                        { id: 'quote_card', label: 'Quote Bubble' },
                        { id: 'light_news', label: 'Light News' },
                        { id: 'top_headline', label: 'Top Headline' },
                        { id: 'sunset_coral', label: 'Sunset Coral' },
                        { id: 'royal_teal', label: 'Royal Teal' },
                        { id: 'midnight_gold', label: 'Midnight Gold' },
                        { id: 'clean_editorial', label: 'Editorial' },
                        { id: 'modern_split', label: 'Modern Split' },
                        { id: 'glass_overlay', label: 'Glass Card' },
                        { id: 'gradient_frame', label: 'Gradient Frame' },
                        { id: 'bold_minimal', label: 'Bold Crimson' },
                    ].map((tpl) => (
                        <button
                            key={tpl.id}
                            type="button"
                            onClick={() => setTemplate(tpl.id)}
                            className={`px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer transition ${
                                template === tpl.id
                                    ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                        >
                            {tpl.label}
                        </button>
                    ))}
                </div>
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
