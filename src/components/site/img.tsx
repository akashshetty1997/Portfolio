import { imageSize } from '@/lib/content';

// Content image with its intrinsic width/height, so nothing shifts while it loads.
export function Img({ src, alt = '', lazy = true, ...rest }: { src: string; alt?: string; lazy?: boolean } & React.ImgHTMLAttributes<HTMLImageElement>) {
  const { width, height } = imageSize(src);
  return <img src={src} alt={alt} width={width} height={height} loading={lazy ? 'lazy' : undefined} {...rest} />;
}

export const ext = { target: '_blank', rel: 'noopener' } as const;
