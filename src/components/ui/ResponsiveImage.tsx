import React from 'react';

interface ResponsiveImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string;
  alt: string;
  width: number;
  height: number;
  sizes?: string;
}

function getLocalWebpSrcSet(src: string): string | null {
  if (!src.startsWith('/gallery/') && !src.startsWith('/events/')) return null;
  const dot = src.lastIndexOf('.');
  if (dot <= 0) return null;
  const base = src.slice(0, dot);
  return `${base}-640w.webp 640w, ${base}-1280w.webp 1280w`;
}

export default function ResponsiveImage({
  src,
  alt,
  width,
  height,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  loading = 'lazy',
  decoding = 'async',
  className,
  ...rest
}: ResponsiveImageProps) {
  const webpSrcSet = getLocalWebpSrcSet(src);

  if (!webpSrcSet) {
    return (
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding={decoding}
        className={className}
        {...rest}
      />
    );
  }

  return (
    <picture className="block h-full w-full">
      <source type="image/webp" srcSet={webpSrcSet} sizes={sizes} />
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding={decoding}
        className={className}
        {...rest}
      />
    </picture>
  );
}
