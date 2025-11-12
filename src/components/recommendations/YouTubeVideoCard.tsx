import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ExternalLink, Play, AlertCircle } from "lucide-react";
import { useState } from "react";

interface YouTubeVideoCardProps {
  videoId: string;
  title: string;
  description: string;
  thumbnail: string;
  channelTitle: string;
}

const YouTubeVideoCard = ({ videoId, title, description, thumbnail, channelTitle }: YouTubeVideoCardProps) => {
  const [showPlayer, setShowPlayer] = useState(false);
  const [embedError, setEmbedError] = useState(false);

  const handleWatchVideo = () => {
    window.open(`https://www.youtube.com/watch?v=${videoId}`, '_blank', 'noopener,noreferrer');
  };

  const handlePlayInline = () => {
    setShowPlayer(true);
  };

  const handleEmbedError = () => {
    setEmbedError(true);
  };

  return (
    <Card className="w-full hover:shadow-lg transition-all duration-300 hover:scale-[1.02] animate-in fade-in slide-in-from-bottom-2 overflow-hidden">
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        {showPlayer && !embedError ? (
          <iframe
            src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full"
            onError={handleEmbedError}
          />
        ) : (
          <>
            <img 
              src={thumbnail} 
              alt={title}
              className="w-full h-full object-cover"
            />
            <div 
              className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer" 
              onClick={handlePlayInline}
            >
              <div className="bg-primary rounded-full p-4 hover:scale-110 transition-transform">
                <Play className="h-8 w-8 text-primary-foreground fill-current" />
              </div>
            </div>
          </>
        )}
      </div>
      <CardHeader className="space-y-2 pb-3">
        <CardTitle className="text-base line-clamp-2">{title}</CardTitle>
        <CardDescription className="text-xs">{channelTitle}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {embedError && (
          <Alert variant="destructive" className="mb-2">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-xs">
              This video cannot be embedded. Click below to watch on YouTube.
            </AlertDescription>
          </Alert>
        )}
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={handleWatchVideo}
        >
          <ExternalLink className="h-4 w-4 mr-2" />
          Watch on YouTube
        </Button>
      </CardContent>
    </Card>
  );
};

export default YouTubeVideoCard;
