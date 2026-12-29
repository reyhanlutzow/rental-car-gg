import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, MessageCircle } from 'lucide-react';
import type { NewsArticleDTO, SiteSettingsDTO } from '../../types/cms';
import {
  buildWhatsAppLink,
  formatIndonesianDate,
  parseRichTextToBlocks,
} from '../../utils/cmsLogic';
import { SmartImage } from './SmartImage';
import { useLanguage } from '../../i18n/LanguageContext';
import { trackGaEvent } from '../../lib/analytics';

interface NewsDetailPageProps {
  slug: string;
  settings: SiteSettingsDTO;
  onBackHome: () => void;
  onOpenNewsSlug: (slug: string) => void;
}

export function NewsDetailPage({
  slug,
  settings,
  onBackHome,
  onOpenNewsSlug,
}: NewsDetailPageProps) {
  const { t, trNewsCategory } = useLanguage();
  const [article, setArticle] = useState<NewsArticleDTO | null>(null);
  const [related, setRelated] = useState<NewsArticleDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetch(`/api/public/news/${encodeURIComponent(slug)}`)
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(res.status === 404 ? 'Artikel berita tidak ditemukan.' : 'Gagal memuat berita.');
        }
        return res.json();
      })
      .then((json) => {
        if (!active) return;
        setArticle(json.article);
        setRelated(json.related || []);
        const seoTitle = json.article.seoTitle || `${json.article.title} | ${settings.brandName}`;
        document.title = seoTitle;
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc) {
          metaDesc.setAttribute('content', json.article.seoDescription || json.article.excerpt);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat memuat artikel.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, settings.brandName]);

  const waUrl = buildWhatsAppLink(
    settings.whatsappNumber,
    article
      ? `Halo ${settings.brandName}, saya membaca artikel "${article.title}" dan ingin berkonsultasi.`
      : `Halo ${settings.brandName}, saya ingin berkonsultasi.`
  );

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 animate-pulse space-y-6">
        <div className="h-4 w-32 bg-[#F3F4F6] rounded" />
        <div className="h-10 w-3/4 bg-[#F3F4F6] rounded" />
        <div className="aspect-[16/9] w-full bg-[#F3F4F6] rounded-xl" />
        <div className="space-y-3">
          <div className="h-4 w-full bg-[#F3F4F6] rounded" />
          <div className="h-4 w-5/6 bg-[#F3F4F6] rounded" />
          <div className="h-4 w-4/5 bg-[#F3F4F6] rounded" />
        </div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <h1 className="font-display font-bold text-2xl text-[#252525] mb-3">
          {t('Berita Tidak Ditemukan', 'Article Not Found')}
        </h1>
        <p className="text-sm text-[#777777] mb-8">{error || t('Halaman yang Anda cari tidak tersedia.', 'The page you requested is not available.')}</p>
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#D71920] text-white text-sm font-semibold hover:bg-[#B8141A]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          {t('Kembali ke Berita & Artikel', 'Back to News & Articles')}
        </button>
      </div>
    );
  }

  const blocks = parseRichTextToBlocks(article.contentHtml);

  return (
    <article className="bg-[#FFFFFF]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#777777] hover:text-[#D71920] mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          {t('Kembali ke Berita & Artikel', 'Back to News & Articles')}
        </button>

        <p className="text-sm text-[#777777] mb-3">
          <span className="font-semibold text-[#D71920]">{trNewsCategory(article.category)}</span>
          <span aria-hidden="true"> · </span>
          <span>{formatIndonesianDate(article.publishedAt)}</span>
          <span aria-hidden="true"> · </span>
          <span>{article.authorName}</span>
        </p>

        <h1 className="font-display font-bold text-3xl sm:text-4xl text-[#252525] leading-tight tracking-tight text-balance">
          {article.title}
        </h1>

        <p className="mt-4 text-base sm:text-lg text-[#777777] leading-relaxed">
          {article.excerpt}
        </p>

        <div className="mt-8 aspect-[16/9] rounded-xl overflow-hidden bg-[#F3F4F6] border border-[#E5E7EB]">
          <SmartImage
            src={article.thumbnailUrl}
            alt={article.title}
            loading="eager"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="mt-10 space-y-5 text-[#252525] text-[16px] leading-relaxed">
          {blocks.map((block, idx) => {
            if (block.type === 'h2') {
              return (
                <h2
                  key={idx}
                  className="font-display font-bold text-2xl text-[#252525] pt-4"
                >
                  {block.text}
                </h2>
              );
            }
            if (block.type === 'h3') {
              return (
                <h3
                  key={idx}
                  className="font-display font-semibold text-xl text-[#252525] pt-2"
                >
                  {block.text}
                </h3>
              );
            }
            if (block.type === 'ul') {
              return (
                <ul key={idx} className="list-disc pl-6 space-y-2 text-[#252525]">
                  {block.items?.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              );
            }
            if (block.type === 'ol') {
              return (
                <ol key={idx} className="list-decimal pl-6 space-y-2 text-[#252525]">
                  {block.items?.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ol>
              );
            }
            if (block.type === 'blockquote') {
              return (
                <blockquote
                  key={idx}
                  className="px-6 py-4 rounded-xl bg-[#F3F4F6] border border-[#E5E7EB] text-[#252525] italic"
                >
                  {block.text}
                </blockquote>
              );
            }
            return <p key={idx}>{block.text}</p>;
          })}
        </div>

        <div className="mt-12 p-6 sm:p-8 rounded-xl bg-[#F3F4F6] border border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <h2 className="font-display font-bold text-lg text-[#252525]">
              {t('Butuh Informasi Layanan & Armada Kami?', 'Need Information on Our Fleet & Services?')}
            </h2>
            <p className="mt-1 text-sm text-[#777777]">
              {t(
                'Konsultasikan kebutuhan perjalanan personal maupun perusahaan Anda bersama tim admin kami.',
                'Consult your personal or corporate mobility needs with our admin team.'
              )}
            </p>
          </div>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackGaEvent('click_whatsapp', {
                source: 'news_detail',
                article_slug: slug,
              })
            }
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#D71920] hover:bg-[#B8141A] text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            {t('Hubungi WhatsApp', 'Contact via WhatsApp')}
          </a>
        </div>

        {related.length > 0 && (
          <div className="mt-16 pt-12 border-t border-[#E5E7EB]">
            <h2 className="font-display font-bold text-xl text-[#252525] mb-6">
              {t('Berita & Artikel Lainnya', 'More News & Articles')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-[#E5E7EB] overflow-hidden bg-[#FFFFFF] hover:border-[#D71920]/60 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <a
                      href={`/berita/${item.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenNewsSlug(item.slug);
                      }}
                      className="block aspect-[16/10] overflow-hidden bg-[#F3F4F6]"
                    >
                      <SmartImage
                        src={item.thumbnailUrl}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </a>
                    <div className="p-4">
                      <p className="text-xs text-[#777777] mb-1.5">
                        {formatIndonesianDate(item.publishedAt)}
                      </p>
                      <h3 className="font-display font-semibold text-sm text-[#252525] line-clamp-2">
                        {item.title}
                      </h3>
                    </div>
                  </div>
                  <div className="px-4 pb-4">
                    <a
                      href={`/berita/${item.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenNewsSlug(item.slug);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#D71920] hover:text-[#B8141A]"
                    >
                      {t('Baca', 'Read')}
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
