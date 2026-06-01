import axios from "axios";

export async function searchYoutubeVideos(topic) {
  if (!process.env.YOUTUBE_API_KEY) {
    return [
      {
        title: `${topic} full concept video`,
        url: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${topic} lecture`)}`,
        thumbnail: "",
        channel: "YouTube Search",
        duration: "Open search"
      }
    ];
  }

  const { data } = await axios.get("https://www.googleapis.com/youtube/v3/search", {
    params: {
      key: process.env.YOUTUBE_API_KEY,
      part: "snippet",
      q: `${topic} explained lecture`,
      type: "video",
      maxResults: 6,
      videoEmbeddable: true,
      safeSearch: "strict"
    }
  });

  return data.items.map((item) => ({
    title: item.snippet.title,
    url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
    thumbnail: item.snippet.thumbnails?.medium?.url || item.snippet.thumbnails?.default?.url,
    channel: item.snippet.channelTitle,
    duration: "View on YouTube"
  }));
}
