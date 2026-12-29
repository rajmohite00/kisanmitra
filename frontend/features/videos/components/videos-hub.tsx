"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Info, Search } from "lucide-react";
import { Badge } from "@frontend/components/ui/badge";
import { Button, buttonClasses } from "@frontend/components/ui/button";
import { Card, CardDescription, CardTitle } from "@frontend/components/ui/card";
import { useI18n } from "@frontend/i18n/provider";
import { VideoEmbedCard } from "@frontend/features/videos/components/video-embed-card";
import {
  buildYouTubeSearchUrl,
  type VerifiedYouTubeVideo,
  type VideoSearchCard,
  type VideoTopic,
} from "@backend/data/videos-catalog";

export function VideosHub({
  verifiedVideos,
  searchTopics,
}: {
  verifiedVideos: VerifiedYouTubeVideo[];
  searchTopics: VideoSearchCard[];
}) {
  const { locale, dict } = useI18n();
  const [topic, setTopic] = useState<VideoTopic | "all">("all");

  const topicFilters: Array<{ key: VideoTopic | "all"; label: string }> = [
    { key: "all", label: dict.videos.topicAll },
    { key: "modern", label: dict.videos.topicModern },
    { key: "organic", label: dict.videos.topicOrganic },
    { key: "drip", label: dict.videos.topicDrip },
    { key: "protection", label: dict.videos.topicProtection },
    { key: "schemes", label: dict.videos.topicSchemes },
  ];

  const filteredVerified =
    topic === "all"
      ? verifiedVideos
      : verifiedVideos.filter((v) => v.topic === topic);

  const filteredSearches =
    topic === "all"
      ? searchTopics
      : searchTopics.filter((s) => s.topic === topic);

  return (
    <div className="space-y-6">
      <Link
        href="/guide"
        className={buttonClasses({ variant: "ghost", className: "-ml-2" })}
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {dict.videos.backToGuides}
      </Link>

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {dict.videos.title}
        </h1>
        <p className="mt-1.5 text-base text-muted">{dict.videos.subtitle}</p>
      </div>

      {verifiedVideos.length === 0 ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-info/30 bg-info/10 p-4 text-sm text-foreground"
        >
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-info" aria-hidden="true" />
          <div>
            <p className="font-semibold">{dict.videos.honestyBannerTitle}</p>
            <p className="mt-0.5 text-muted">{dict.videos.honestyBannerBody}</p>
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {topicFilters.map((item) => (
          <Button
            key={item.key}
            variant={topic === item.key ? "primary" : "secondary"}
            size="md"
            onClick={() => setTopic(item.key)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      {filteredVerified.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredVerified.map((video) => (
            <VideoEmbedCard key={video.id} video={video} />
          ))}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredSearches.map((card) => (
          <Card key={card.id} className="flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant="info">
                  <Search className="h-3.5 w-3.5" aria-hidden="true" />
                  {dict.videos.searchLabel}
                </Badge>
              </div>
              <CardTitle className="text-lg">{card.titles[locale]}</CardTitle>
              <CardDescription>{card.descriptions[locale]}</CardDescription>
            </div>

            <a
              href={buildYouTubeSearchUrl(card.queries[locale])}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses({ variant: "primary", size: "md" })}
            >
              {dict.videos.searchOnYouTube}
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </Card>
        ))}
      </div>
    </div>
  );
}
