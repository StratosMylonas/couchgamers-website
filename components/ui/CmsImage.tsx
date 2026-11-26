import Image from "next/image";
import type { ImageData } from "@/types/content";
import { cn } from "@/lib/cn";

interface Props {
  image: ImageData;
  sizes: string;
  className?: string;
  priority?: boolean;
  /** Fill the (relatively positioned) parent and crop with object-cover. */
  fill?: boolean;
  alt?: string;
}

/** next/image wrapper that respects the editor's Sanity hotspot when cropping. */
export function CmsImage({ image, sizes, className, priority, fill = true, alt }: Props) {
  const position = image.hotspot ? `${Math.round(image.hotspot.x * 100)}% ${Math.round(image.hotspot.y * 100)}%` : undefined;
  const altText = alt ?? image.alt;
  const common = {
    src: image.src,
    sizes,
    preload: priority,
    loading: priority ? ("eager" as const) : undefined,
    placeholder: image.lqip ? ("blur" as const) : ("empty" as const),
    blurDataURL: image.lqip,
    style: position ? { objectPosition: position } : undefined,
  };
  if (fill) return <Image {...common} alt={altText} fill className={cn("object-cover", className)} />;
  return <Image {...common} alt={altText} width={image.width} height={image.height} className={className} />;
}
