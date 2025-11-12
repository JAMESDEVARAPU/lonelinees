import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink, Play } from "lucide-react";

interface YouTubeVideoCardProps {
  videoId: string;
  title: string;
  description: string;
  thumbnail: string;
  channelTitle: string;
}

const YouTubeVideoCard = ({ videoId, title, description, thumbnail, channelTitle }: YouTubeVideoCardProps) => {
  const handleWatchVideo = () => {
    window.open(`https://www.youtube.com/watch?v=${videoId}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <Card className="w-full hover:shadow-lg transition-all duration-300 hover:scale-[1.02] animate-in fade-in slide-in-from-bottom-2 overflow-hidden">
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        <img 
          src={thumbnail} 
          alt={title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer" onClick={handleWatchVideo}>
          <Play className="h-12 w-12 text-white" />
        </div>
      </div>
      <CardHeader className="space-y-2 pb-3">
        <CardTitle className="text-base line-clamp-2">{title}</CardTitle>
        <CardDescription className="text-xs">{channelTitle}</CardDescription>
      </CardHeader>
      <CardContent>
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
