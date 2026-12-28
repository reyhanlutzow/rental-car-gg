import { useState } from 'react';
import { Car } from 'lucide-react';
import { resolveImageSrc } from '../../utils/assets';

interface SmartImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
}

export function SmartImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  loading = 'lazy',
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);
  const resolved = resolveImageSrc(src);

  if (!resolved || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F3F4F6] text-[#252525] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Car className="w-8 h-8 text-[#D71920] mb-2" aria-hidden="true" />
        {fallbackLabel && (
          <span className="text-xs font-medium text-[#777777] px-4 text-center line-clamp-2">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
