import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import type { PublicSitePayload } from '../../types/cms';
import { formatIndonesianDate } from '../../utils/cmsLogic';
import { SmartImage } from './SmartImage';
import { SiteFooter } from './SiteFooter';
import { useLanguage } from '../../i18n/LanguageContext';

interface NewsListPageProps {
  data: PublicSitePayload;
  onNavigatePath: (path: string, sectionId?: string) => void;
  onOpenNewsSlug: (slug: string) => void;
  onOpenAdminLogin: () => void;
}

export function NewsListPage({
  data,
  onNavigatePath,
  onOpenNewsSlug,
  onOpenAdminLogin,
}: NewsListPageProps) {
  const { settings, news } = data;
  const { t, trNewsCategory } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [query, setQuery] = useState('');

  const categories = useMemo(() => {
    const set = new Set<string>();
    news.forEach((n) => {
      if (n.category.trim()) set.add(n.category.trim());
    });
    return ['Semua', ...Array.from(set)];
  }, [news]);

  const filteredNews = useMemo(() => {
    const q = query.trim().toLowerCase();
    return news.filter((item) => {
      const catMatch =
        selectedCategory === 'Semua' || item.category.trim() === selectedCategory;
      const textMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.excerpt.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [news, selectedCategory, query]);

  return (
    <div className="animate-page-enter bg-[#FFFFFF] min-h-screen flex flex-col">
      <section className="bg-gradient-to-b from-[#FFFFFF] to-[#F3F4F6] border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <button
            type="button"
            onClick={() => onNavigatePath('/')}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#777777] hover:text-[#D71920] mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            {t('Kembali ke Beranda', 'Back to Home')}
          </button>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#D71920] mb-2">
                <span className="w-6 h-[2px] bg-[#D71920]" aria-hidden="true" />
                {t('Berita & Artikel', 'News & Articles')}
              </div>
              <h1 className="font-display font-bold text-3xl sm:text-4xl text-[#252525] tracking-tight">
                {t(
                  'Kabar Perusahaan, Tips Perjalanan & Otomotif',
                  'Company Updates, Travel & Automotive Tips'
                )}
              </h1>
              <p className="mt-3 text-sm sm:text-base text-[#777777]">
                {t(
                  `Kumpulan informasi terbaru, panduan memilih kendaraan, dan cerita operasional dari ${settings.brandName}.`,
                  `Latest updates, vehicle selection guides, and operational highlights from ${settings.brandName}.`
                )}
              </p>
            </div>

            <div className="relative w-full lg:w-80 shrink-0">
              <Search
                className="w-4 h-4 text-[#777777] absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <label htmlFor="news-search" className="sr-only">
                {t('Cari berita atau artikel', 'Search news or articles')}
              </label>
              <input
                id="news-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('Cari judul atau topik...', 'Search title or topic...')}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] text-sm text-[#252525] focus:outline-none focus:border-[#252525] shadow-xs"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                    active
                      ? 'bg-[#D71920] text-white shadow-xs'
                      : 'bg-[#FFFFFF] border border-[#E5E7EB] text-[#555555] hover:border-[#252525] hover:text-[#252525]'
                  }`}
                >
                  {trNewsCategory(cat)}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="flex-1 py-14 lg:py-18 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
        {filteredNews.length === 0 ? (
          <div className="py-16 text-center bg-[#F3F4F6] rounded-2xl border border-[#E5E7EB]">
            <p className="text-sm font-medium text-[#252525]">
              {t(
                'Tidak ada artikel yang cocok dengan pencarian Anda.',
                'No articles match your search.'
              )}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('Semua');
                setQuery('');
              }}
              className="mt-4 px-5 py-2 rounded-lg bg-[#252525] text-white text-xs font-semibold hover:bg-[#383838]"
            >
              {t('Reset Pencarian', 'Reset Search')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredNews.map((article) => (
              <article
                key={article.id}
                className="group bg-[#FFFFFF] rounded-xl border border-[#E5E7EB] overflow-hidden flex flex-col justify-between transition-all duration-300 hover:border-[#D71920]/60 hover:shadow-md hover:-translate-y-0.5"
              >
                <div>
                  <a
                    href={`/berita/${article.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenNewsSlug(article.slug);
                    }}
                    className="block aspect-[16/10] overflow-hidden bg-[#F3F4F6]"
                  >
                    <SmartImage
                      src={article.thumbnailUrl}
                      alt={article.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </a>
                  <div className="p-6">
                    <p className="text-xs text-[#777777] mb-2.5">
                      <span className="font-semibold text-[#D71920]">{trNewsCategory(article.category)}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{formatIndonesianDate(article.publishedAt)}</span>
                    </p>
                    <h2 className="font-display font-bold text-lg text-[#252525] leading-snug">
                      <a
                        href={`/berita/${article.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onOpenNewsSlug(article.slug);
                        }}
                        className="hover:text-[#D71920] transition-colors"
                      >
                        {article.title}
                      </a>
                    </h2>
                    <p className="mt-2.5 text-sm text-[#777777] leading-relaxed line-clamp-3">
                      {article.excerpt}
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <a
                    href={`/berita/${article.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenNewsSlug(article.slug);
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#252525] hover:text-[#D71920] transition-colors"
                  >
                    {t('Baca Selengkapnya', 'Read More')}
                    <ArrowRight className="w-4 h-4 text-[#D71920]" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <SiteFooter
        settings={settings}
        onNavigatePath={onNavigatePath}
        onOpenAdminLogin={onOpenAdminLogin}
      />
    </div>
  );
}
