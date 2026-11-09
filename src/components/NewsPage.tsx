import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  User,
  ArrowRight,
  ArrowLeft,
  Newspaper,
} from 'lucide-react';
import { Language, NewsArticle, PageRoute } from '../types/mobility';

interface NewsPageProps {
  articles: NewsArticle[];
  lang: Language;
  onNavigate: (page: PageRoute) => void;
}

export const NewsPage: React.FC<NewsPageProps> = ({
  articles,
  lang,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [activeArticleId, setActiveArticleId] = useState<string | null>(null);

  const categories = [
    'Semua',
    'Korporasi & Armada',
    'Ekspansi Layanan',
    'Tips Operasional',
    'Inovasi & EV',
  ];

  const filteredArticles =
    selectedCategory === 'Semua'
      ? articles
      : articles.filter((a) => a.category === selectedCategory);

  const activeArticle = articles.find((a) => a.id === activeArticleId) || null;

  if (activeArticle) {
    return (
      <div className="bg-white min-h-screen pb-20">
        <section className="indorent-hero-bg text-white py-12 lg:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
            <button
              type="button"
              onClick={() => setActiveArticleId(null)}
              className="inline-flex items-center gap-2 text-xs font-mono text-red-400 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>
                {lang === 'id' ? 'Kembali ke Daftar Berita' : 'Back to All News'}
              </span>
            </button>
            <span className="inline-block px-3 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-300 font-mono text-xs font-bold uppercase ml-3">
              {activeArticle.category}
            </span>
            <h1 className="font-serif-display text-3xl sm:text-5xl font-bold leading-tight">
              {lang === 'id' ? activeArticle.titleId : activeArticle.titleEn}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-2">
              <span className="inline-flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-red-400" />
                {activeArticle.author}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-red-400" />
                {activeArticle.publishedAt}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-red-400" />
                {activeArticle.readTimeMinutes}{' '}
                {lang === 'id' ? 'menit baca' : 'min read'}
              </span>
            </div>
          </div>
        </section>

        <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 space-y-8">
          <div className="rounded-2xl overflow-hidden shadow-xl border border-slate-200 bg-[#162840]">
            <img
              src={activeArticle.imageUrl}
              alt={lang === 'id' ? activeArticle.titleId : activeArticle.titleEn}
              className="w-full max-h-[520px] object-contain mx-auto"
            />
          </div>

          <div className="prose max-w-none space-y-5 text-slate-700 leading-relaxed text-base bg-white p-6 sm:p-10 rounded-2xl border border-slate-200/80 shadow-xs">
            <p className="font-semibold text-lg text-slate-900">
              {lang === 'id' ? activeArticle.excerptId : activeArticle.excerptEn}
            </p>
            {(lang === 'id' ? activeArticle.contentId : activeArticle.contentEn)
              .split('\n\n')
              .map((para, i) => (
                <p key={i}>{para}</p>
              ))}
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFC] min-h-screen pb-20">
      {/* Header */}
      <section className="indorent-hero-bg text-white py-14 lg:py-20 relative overflow-hidden">
        <div className="absolute inset-0 indorent-grid-floor pointer-events-none opacity-50" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-4 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-300 text-xs font-mono uppercase tracking-widest">
              <Newspaper className="w-3.5 h-3.5 text-red-400" />
              <span>
                {lang === 'id'
                  ? 'INFO & ARTIKEL · GOLDEN GEMILANG RENTCAR'
                  : 'NEWS & UPDATES · GOLDEN GEMILANG RENTCAR'}
              </span>
            </div>
            <h1 className="font-serif-display text-4xl sm:text-5xl font-bold">
              {lang === 'id' ? (
                <>
                  Info Harga & Artikel{' '}
                  <span className="text-[#EF4444]">Golden Gemilang Rentcar</span>
                </>
              ) : (
                <>
                  Latest News &{' '}
                  <span className="text-[#EF4444]">Rental Updates</span>
                </>
              )}
            </h1>
            <p className="text-slate-300 text-sm sm:text-base">
              {lang === 'id'
                ? 'Ikuti informasi terbaru seputar daftar harga sewa mobil 2 baris & 3 baris, layanan New Alphard + Driver, Hiace Wisata, dan tips sewa lepas kunci di Bekasi.'
                : 'Follow the latest updates on our 2-row and 3-row rental prices, Alphard & Hiace chauffeur services, and self-drive rental tips in Bekasi.'}
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
        {/* Category Filters */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#DC2626] text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-red-50 border border-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.map((article) => (
            <article
              key={article.id}
              className="rounded-2xl bg-white border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[4/4] bg-[#162840] relative overflow-hidden">
                  <img
                    src={article.imageUrl}
                    alt={lang === 'id' ? article.titleId : article.titleEn}
                    className="w-full h-full object-contain"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#090A0F]/90 text-red-400 font-mono text-[10px] font-bold uppercase">
                    {article.category}
                  </span>
                </div>
                <div className="p-6 space-y-3">
                  <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                    <Calendar className="w-3.5 h-3.5 text-[#DC2626]" />
                    <span>{article.publishedAt}</span>
                    <span>·</span>
                    <span>{article.author}</span>
                  </div>
                  <h2 className="font-serif-display text-xl font-bold text-slate-900 leading-snug">
                    {lang === 'id' ? article.titleId : article.titleEn}
                  </h2>
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                    {lang === 'id' ? article.excerptId : article.excerptEn}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveArticleId(article.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DC2626] hover:underline cursor-pointer"
                >
                  <span>
                    {lang === 'id' ? 'Baca Artikel Lengkap' : 'Read Full Article'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};
