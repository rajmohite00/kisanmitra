import Image from "next/image";
import {
  Bean,
  Cherry,
  Flower2,
  Leaf,
  Sprout,
  Wheat,
} from "lucide-react";
import { cn } from "@frontend/lib/utils/cn";
import type { CropCategory } from "@backend/domain/marketplace";

const PHOTO_MAP: Record<string, { src: string; alt: string }> = {
  cotton: {src:"/images/cotton.webp",alt:"Cotton"},
  soybean: { src: "/images/soybean.webp", alt: "Ripe soybean pods" },
  potato: { src: "/images/potato.webp", alt: "Potatoes" },
  rice: { src: "/images/rice.webp", alt: "Rice" },
  onion: { src: "/images/onion.webp", alt: "Freshly harvested red onions" },
  wheat: { src: "/images/wheat.webp", alt: "Golden ripe wheat grain" },
  tomato: { src: "/images/tomato.webp", alt: "Fresh ripe red tomatoes" },
  chilli: { src: "/images/crop-chilli.jpg", alt: "Fresh green chillies" },
  "green-chilli": { src: "/images/crop-chilli.jpg", alt: "Fresh green chillies" },
};

const VISUAL_MAP: Record<
  string,
  { bg: string; iconColor: string; Icon: typeof Leaf }
> = {
  onion: { bg: "from-[#F6E4E1] to-[#EED0CB]", iconColor: "text-[#8A3B32]", Icon: Flower2 },
  tomato: { bg: "from-[#F9E2DC] to-[#F3C8BE]", iconColor: "text-[#A63228]", Icon: Cherry },
  wheat: { bg: "from-[#F6EED5] to-[#EBDCA9]", iconColor: "text-[#8C6715]", Icon: Wheat },
  soybean: { bg: "from-[#EFF2DC] to-[#DDE5B6]", iconColor: "text-[#4C6422]", Icon: Bean },
  cotton: { bg: "from-[#EDF1EC] to-[#DCE4D9]", iconColor: "text-[#2D4D38]", Icon: Flower2 },
  sugarcane: { bg: "from-[#E4EFE4] to-[#CCE1CD]", iconColor: "text-[#245C39]", Icon: Sprout },
  rice: { bg: "from-[#F2F0E2] to-[#E3DFC5]", iconColor: "text-[#6D6524]", Icon: Wheat },
};

const CATEGORY_FALLBACK: Record<
  CropCategory,
  { bg: string; iconColor: string; Icon: typeof Leaf }
> = {
  grains: { bg: "from-[#F6EED5] to-[#EBDCA9]", iconColor: "text-[#8C6715]", Icon: Wheat },
  pulses: { bg: "from-[#EFF2DC] to-[#DDE5B6]", iconColor: "text-[#4C6422]", Icon: Bean },
  vegetables: { bg: "from-[#E4EFE4] to-[#CCE1CD]", iconColor: "text-[#245C39]", Icon: Sprout },
  fruits: { bg: "from-[#F9E2DC] to-[#F3C8BE]", iconColor: "text-[#A63228]", Icon: Cherry },
  oilseeds: { bg: "from-[#EFF2DC] to-[#DDE5B6]", iconColor: "text-[#4C6422]", Icon: Bean },
  fibre: { bg: "from-[#EDF1EC] to-[#DCE4D9]", iconColor: "text-[#2D4D38]", Icon: Flower2 },
  other: { bg: "from-[#E4EFE4] to-[#CCE1CD]", iconColor: "text-[#245C39]", Icon: Leaf },
};

const NAME_TO_SLUG: Record<string, string> = {
  potato: "potato",
  potatoes: "potato",
  aloo: "potato",
  batata: "potato",
  "आलू": "potato",
  "बटाटा": "potato",
  onion: "onion",
  onions: "onion",
  kanda: "onion",
  pyaz: "onion",
  "प्याज़": "onion",
  "प्याज": "onion",
  "कांदा": "onion",
  tomato: "tomato",
  tomatoes: "tomato",
  tamatar: "tomato",
  "टमाटर": "tomato",
  "टोमॅटो": "tomato",
  chilli: "chilli",
  chili: "chilli",
  "green chilli": "chilli",
  mirchi: "chilli",
  "हरी मिर्च": "chilli",
  "हिरवी मिरची": "chilli",
  "मिरची": "chilli",
  wheat: "wheat",
  gehu: "wheat",
  gahu: "wheat",
  "गेहूँ": "wheat",
  "गेहूं": "wheat",
  "गहू": "wheat",
  rice: "rice",
  paddy: "rice",
  dhan: "rice",
  bhat: "rice",
  "चावल": "rice",
  "धान": "rice",
  "भात": "rice",
  "तांदूळ": "rice",
  soybean: "soybean",
  soya: "soybean",
  "सोयाबीन": "soybean",
  cotton: "cotton",
  kapas: "cotton",
  kapus: "cotton",
  "कपास": "cotton",
  "कापूस": "cotton",
};

function resolvePhotoKey(cropSlug: string, cropName?: string | null): string {
  const slugKey = cropSlug.trim().toLowerCase();
  if (PHOTO_MAP[slugKey]) return slugKey;
  if (cropName) {
    const cleanName = cropName.trim().toLowerCase();
    if (PHOTO_MAP[cleanName]) return cleanName;
    if (NAME_TO_SLUG[cleanName]) return NAME_TO_SLUG[cleanName]!;
    for (const [alias, target] of Object.entries(NAME_TO_SLUG)) {
      if (cleanName.includes(alias)) return target;
    }
  }
  return slugKey;
}

export function CropVisual({
  cropSlug,
  cropName,
  category,
  imageUrl,
  className,
  iconSize = "md",
}: {
  cropSlug: string;
  cropName?: string | null;
  category: CropCategory;
  imageUrl?: string | null;
  className?: string;
  iconSize?: "md" | "lg";
}) {
  if (imageUrl && imageUrl.startsWith("https://")) {
    return (
      <div className={cn("relative overflow-hidden bg-background", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={cropName?.trim() || cropSlug}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      </div>
    );
  }

  const resolvedKey = resolvePhotoKey(cropSlug, cropName);
  const photo = PHOTO_MAP[resolvedKey];

  if (photo) {
    return (
      <div className={cn("relative overflow-hidden bg-background", className)}>
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          loading="lazy"
          sizes={className?.match(/price-image|crop-disc|size-14/) ? "80px" : "(max-width: 640px) 120px, (max-width: 1024px) 50vw, 33vw"}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      </div>
    );
  }

  const style = VISUAL_MAP[cropSlug] ?? CATEGORY_FALLBACK[category];
  const Icon = style.Icon;

  return (
    <div
      className={cn(
        "flex items-center justify-center bg-gradient-to-br",
        style.bg,
        className,
      )}
      aria-hidden="true"
    >
      <Icon
        className={cn(
          style.iconColor,
          iconSize === "lg" ? "h-16 w-16" : "h-11 w-11",
        )}
        strokeWidth={1.6}
      />
    </div>
  );
}
