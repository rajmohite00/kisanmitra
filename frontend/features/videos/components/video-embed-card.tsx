"use client";

import { useState } from "react";
import { ExternalLink, Play } from "lucide-react";
import { Badge } from "@frontend/components/ui/badge";
import { Button } from "@frontend/components/ui/button";
import { Card, CardTitle } from "@frontend/components/ui/card";
import { useI18n } from "@frontend/i18n/provider";
import {
  buildYouTubeEmbedUrl,
  buildYouTubeWatchUrl,
  type VerifiedYouTubeVideo,
} from "@backend/data/videos-catalog";

export function VideoEmbedCard({ video }: { video: VerifiedYouTubeVideo }) {
  const { dict } = useI18n();
  const [loaded, setLoaded] = useState(false);
  const embedUrl = buildYouTubeEmbedUrl(video.youtubeVideoId);
  const watchUrl = buildYouTubeWatchUrl(video.youtubeVideoId);

  if (!embedUrl || !watchUrl) return null;

  return (
    <Card className="space-y-3 overflow-hidden">
      <div className="aspect-video w-full overflow-hidden rounded-xl border border-border bg-background">
        {loaded ? (
          <iframe
            src={embedUrl}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
            className="h-full w-full"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-4 text-center">
            <Button variant="primary" size="lg" onClick={() => setLoaded(true)}>
              <Play className="h-4 w-4" aria-hidden="true" />
              {dict.videos.playVideo}
            </Button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="primary">{video.locale.toUpperCase()}</Badge>
        <span className="text-xs text-muted">{video.channel}</span>
      </div>
      <CardTitle className="text-base">{video.title}</CardTitle>
      <a
        href={watchUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
      >
        {dict.videos.watchOnYouTube}
        <ExternalLink className="h-4 w-4" aria-hidden="true" />
      </a>
    </Card>
  );
}
