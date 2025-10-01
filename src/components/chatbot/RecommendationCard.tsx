import { MediaRecommendation } from "@/types/chat";
import { Card } from "@/components/ui/card";
import { ExternalLink, Music, Video, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

interface RecommendationCardProps {
  recommendation: MediaRecommendation;
}

export const RecommendationCard = ({ recommendation }: RecommendationCardProps) => {
  const Icon = recommendation.type === 'video' ? Video : 
               recommendation.type === 'music' ? Music : FileText;

  return (
    <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer group">
      <a 
        href={recommendation.url} 
        target="_blank" 
        rel="noopener noreferrer"
        className="block"
      >
        <div className="flex gap-3">
          {recommendation.thumbnail ? (
            <img 
              src={recommendation.thumbnail} 
              alt={recommendation.title}
              className="w-20 h-20 object-cover rounded-md flex-shrink-0"
            />
          ) : (
            <div className="w-20 h-20 bg-muted rounded-md flex items-center justify-center flex-shrink-0">
              <Icon className="w-8 h-8 text-muted-foreground" />
            </div>
          )}
          
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-sm line-clamp-2 group-hover:text-primary transition-colors">
              {recommendation.title}
            </h4>
            {recommendation.description && (
              <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                {recommendation.description}
              </p>
            )}
            <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
              <Icon className="w-3 h-3" />
              <span className="capitalize">{recommendation.type}</span>
              <ExternalLink className="w-3 h-3 ml-auto" />
            </div>
          </div>
        </div>
      </a>
    </Card>
  );
};
