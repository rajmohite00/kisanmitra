import {
  VERIFIED_YOUTUBE_VIDEOS,
  VIDEO_SEARCH_TOPICS,
} from "@backend/data/videos-catalog";
import { VideosHub } from "@frontend/features/videos/components/videos-hub";

export default function VideosPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <VideosHub
        verifiedVideos={VERIFIED_YOUTUBE_VIDEOS}
        searchTopics={VIDEO_SEARCH_TOPICS}
      />
    </div>
  );
}
