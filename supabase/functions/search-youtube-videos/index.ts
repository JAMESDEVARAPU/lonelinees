import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { moodScore, emotionTags, language, videoTopics } = await req.json();

    const YOUTUBE_API_KEY = Deno.env.get("YOUTUBE_API_KEY");
    if (!YOUTUBE_API_KEY) {
      console.error("YOUTUBE_API_KEY is not configured");
      return new Response(
        JSON.stringify({ error: "YouTube API not configured", videos: [] }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log("Searching YouTube videos:", { moodScore, emotionTags, language, videoTopics });

    // Generate search query based on mood and language
    const languageNames: Record<string, string> = {
      telugu: "తెలుగు",
      hindi: "हिंदी", 
      tamil: "தமிழ்",
      kannada: "ಕನ್ನಡ",
      malayalam: "മലയാളം",
      bengali: "বাংলা",
      marathi: "मराठी",
      gujarati: "ગુજરાતી",
      english: "english"
    };

    const languageText = languageNames[language] || language;

    // Use provided video topics or generate default
    let searchQuery = "";
    if (videoTopics && videoTopics.length > 0) {
      searchQuery = videoTopics[0]?.searchQuery || "";
    }

    if (!searchQuery) {
      // Generate default query based on mood
      if (moodScore <= 3) {
        searchQuery = `motivational uplifting positive ${languageText}`;
      } else if (moodScore <= 6) {
        searchQuery = `calming relaxing peaceful music ${languageText}`;
      } else {
        searchQuery = `happy energetic celebration ${languageText}`;
      }

      // Add emotion context
      if (emotionTags.includes("anxious") || emotionTags.includes("Anxious")) {
        searchQuery = `meditation anxiety relief ${languageText}`;
      } else if (emotionTags.includes("sad") || emotionTags.includes("Sad")) {
        searchQuery = `inspiration hope motivation ${languageText}`;
      }
    }

    console.log("YouTube search query:", searchQuery);

    // Search YouTube - only embeddable videos
    const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(searchQuery)}&type=video&videoEmbeddable=true&maxResults=5&key=${YOUTUBE_API_KEY}&relevanceLanguage=${language === 'english' ? 'en' : language}`;

    const response = await fetch(searchUrl);
    if (!response.ok) {
      console.error("YouTube API error:", response.status);
      return new Response(
        JSON.stringify({ error: "YouTube API error", videos: [] }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();

    // Format video results
    const videos = data.items?.map((item: any) => ({
      id: item.id.videoId,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnail: item.snippet.thumbnails.medium.url,
      channelTitle: item.snippet.channelTitle,
      publishedAt: item.snippet.publishedAt,
    })) || [];

    console.log(`Found ${videos.length} YouTube videos`);

    return new Response(
      JSON.stringify({ videos }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error("Error in search-youtube-videos:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error", videos: [] }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
