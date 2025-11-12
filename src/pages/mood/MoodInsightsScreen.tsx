import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { ROUTES } from "@/utils/constants";
import { AlertCircle, TrendingUp, Target, Sparkles, ArrowLeft, Phone, Video, Music, Globe, ExternalLink } from "lucide-react";
import MLInsights from "@/components/mood/MLInsights";
import ActivityCard from "@/components/recommendations/ActivityCard";
import YouTubeVideoCard from "@/components/recommendations/YouTubeVideoCard";
import { MLAnalysisResult } from "@/utils/mlAnalysis";

interface LocationState {
  analysisType: 'ml' | 'ai' | 'none';
  mlAnalysis?: MLAnalysisResult;
  aiInsight?: string;
  isCrisis?: boolean;
  moodScore: number;
  emotionTags: string[];
  textNote?: string;
}

interface Recommendation {
  id: string;
  title: string;
  description: string;
  category: string;
  duration?: string;
  difficulty?: string;
}

interface Goal {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty_level?: string;
}

interface YouTubeVideo {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  channelTitle: string;
}

const MoodInsightsScreen = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  
  const state = location.state as LocationState;
  
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [youtubeVideos, setYoutubeVideos] = useState<YouTubeVideo[]>([]);
  const [selectedGoalIds, setSelectedGoalIds] = useState<string[]>([]);
  const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(true);
  const [isLoadingGoals, setIsLoadingGoals] = useState(true);
  const [isLoadingVideos, setIsLoadingVideos] = useState(true);
  const [isSavingGoals, setIsSavingGoals] = useState(false);
  const [userLanguage, setUserLanguage] = useState<string>("english");
  const [selectedMusicLanguage, setSelectedMusicLanguage] = useState("english");

  const languages = {
    english: "English",
    spanish: "Spanish",
    french: "French",
    german: "German",
    italian: "Italian",
    portuguese: "Portuguese",
    hindi: "Hindi",
    telugu: "Telugu",
    japanese: "Japanese",
    korean: "Korean",
    chinese: "Chinese"
  };

  const getLanguageQuery = (baseQuery: string) => {
    const langMap: { [key: string]: string } = {
      spanish: "música en español",
      french: "musique française",
      german: "deutsche musik",
      italian: "musica italiana",
      portuguese: "música portuguesa",
      hindi: "hindi music",
      telugu: "telugu songs",
      japanese: "japanese music",
      korean: "korean music",
      chinese: "chinese music"
    };
    return selectedMusicLanguage === "english" ? baseQuery : `${baseQuery} ${langMap[selectedMusicLanguage] || ""}`;
  };

  const getMoodBasedMusic = () => {
    if (!state?.moodScore) return [];

    const moodScore = state.moodScore;
    const emotionTags = state.emotionTags || [];

    let musicType = "relaxing music";
    let description = "Soothing music for relaxation";

    if (moodScore <= 3) {
      musicType = emotionTags.includes("sad") ? "comforting sad music" : "uplifting motivational music";
      description = "Music to lift your spirits";
    } else if (moodScore <= 5) {
      musicType = "calming peaceful music";
      description = "Gentle music for emotional balance";
    } else if (moodScore <= 7) {
      musicType = "positive upbeat music";
      description = "Feel-good music to maintain your mood";
    } else {
      musicType = "happy energetic music";
      description = "Celebrate your great mood with upbeat tunes";
    }

    return [{
      type: musicType,
      description,
      moodScore,
      query: getLanguageQuery(musicType)
    }];
  };

  useEffect(() => {
    // Redirect if no state provided
    if (!state || !state.moodScore) {
      toast({
        title: "No mood data found",
        description: "Please complete a mood check-in first",
        variant: "destructive",
      });
      navigate(ROUTES.MOOD.CHECK);
      return;
    }

    // Fetch user language preference
    fetchUserLanguage();
    
    // Generate recommendations and goals in parallel
    generateRecommendations();
    generateGoals();
  }, []);

  const fetchUserLanguage = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('preferred_language')
        .eq('id', user?.id)
        .single();

      if (!error && data) {
        setUserLanguage((data as any).preferred_language || 'english');
      }
    } catch (error) {
      console.error('Error fetching user language:', error);
    }
  };

  const generateRecommendations = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('generate-recommendations', {
        body: {
          moodScore: state.moodScore,
          emotionTags: state.emotionTags,
          context: state.textNote || '',
        },
      });

      if (error) throw error;

      setRecommendations(data.recommendations || []);
      
      // Fetch YouTube videos if video topics are provided
      if (data.videoTopics && data.videoTopics.length > 0) {
        fetchYouTubeVideos(data.videoTopics);
      } else {
        fetchYouTubeVideos();
      }
    } catch (error) {
      console.error('Error generating recommendations:', error);
      toast({
        title: "Couldn't generate recommendations",
        description: "Using default recommendations instead",
        variant: "destructive",
      });
      // Set default recommendations
      setRecommendations([
        {
          id: '1',
          title: 'Take a mindful walk',
          description: 'A gentle walk can help clear your mind and improve your mood',
          category: 'Exercise',
          duration: '15 min',
          difficulty: 'Easy',
        },
        {
          id: '2',
          title: 'Practice deep breathing',
          description: 'Try the 4-7-8 breathing technique to calm your mind',
          category: 'Mindfulness',
          duration: '5 min',
          difficulty: 'Easy',
        },
      ]);
    } finally {
      setIsLoadingRecommendations(false);
    }
  };

  const fetchYouTubeVideos = async (videoTopics?: any[]) => {
    if (!state.moodScore || !state.emotionTags) {
      setIsLoadingVideos(false);
      return;
    }

    try {
      setIsLoadingVideos(true);
      const { data, error } = await supabase.functions.invoke('search-youtube-videos', {
        body: {
          moodScore: state.moodScore,
          emotionTags: state.emotionTags,
          language: userLanguage,
          videoTopics: videoTopics || [],
        },
      });

      if (error) {
        console.error('YouTube function error:', error);
        throw error;
      }
      
      if (data?.videos && Array.isArray(data.videos) && data.videos.length > 0) {
        setYoutubeVideos(data.videos);
      } else {
        console.warn('No YouTube videos returned');
        setYoutubeVideos([]);
      }
    } catch (error) {
      console.error('Error fetching YouTube videos:', error);
      toast({
        title: "Unable to load videos",
        description: "Could not fetch video recommendations. Please try again later.",
        variant: "destructive"
      });
      setYoutubeVideos([]);
    } finally {
      setIsLoadingVideos(false);
    }
  };

  const generateGoals = async () => {
    try {
      // Fetch recent mood entries for context
      const { data: recentMoods } = await supabase
        .from('mood_entries')
        .select('mood_score')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(7);

      const { data, error } = await supabase.functions.invoke('generate-goals', {
        body: {
          moodScore: state.moodScore,
          recentMoods: recentMoods?.map(m => m.mood_score) || [],
          healthConditions: [],
        },
      });

      if (error) throw error;

      setGoals(data.goals || []);
    } catch (error) {
      console.error('Error generating goals:', error);
      toast({
        title: "Couldn't generate goals",
        description: "Using default goals instead",
        variant: "destructive",
      });
      // Set default goals
      setGoals([
        {
          id: '1',
          title: 'Practice gratitude',
          description: 'Write down three things you\'re grateful for today',
          category: 'Mindfulness',
          difficulty_level: 'easy',
        },
        {
          id: '2',
          title: 'Connect with a friend',
          description: 'Reach out to someone you care about',
          category: 'Social',
          difficulty_level: 'medium',
        },
      ]);
    } finally {
      setIsLoadingGoals(false);
    }
  };

  const toggleGoalSelection = (goalId: string) => {
    setSelectedGoalIds(prev =>
      prev.includes(goalId)
        ? prev.filter(id => id !== goalId)
        : [...prev, goalId]
    );
  };

  const handleSaveGoals = async () => {
    if (selectedGoalIds.length === 0) {
      toast({
        title: "No goals selected",
        description: "Please select at least one goal to save",
        variant: "destructive",
      });
      return;
    }

    setIsSavingGoals(true);
    try {
      const selectedGoals = goals.filter(g => selectedGoalIds.includes(g.id));
      
      const goalsToInsert = selectedGoals.map(goal => ({
        user_id: user?.id,
        title: goal.title,
        description: goal.description,
        category: goal.category,
        difficulty_level: goal.difficulty_level,
        is_ai_generated: true,
        target_date: new Date().toISOString().split('T')[0],
      }));

      const { error } = await supabase
        .from('daily_goals')
        .insert(goalsToInsert);

      if (error) throw error;

      toast({
        title: "Goals saved!",
        description: `${selectedGoalIds.length} goal${selectedGoalIds.length > 1 ? 's' : ''} added to your daily goals`,
      });

      navigate(ROUTES.DASHBOARD);
    } catch (error) {
      console.error('Error saving goals:', error);
      toast({
        title: "Failed to save goals",
        description: "Please try again",
        variant: "destructive",
      });
    } finally {
      setIsSavingGoals(false);
    }
  };

  const handleStartActivity = (category: string) => {
    toast({
      title: "Activity started",
      description: `Opening ${category} recommendations`,
    });
    navigate(ROUTES.RECOMMENDATIONS.HUB);
  };

  if (!state) return null;

  return (
    <Layout>
      <div className="container py-4 md:py-6 space-y-6 max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(ROUTES.DASHBOARD)}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Your Mood Insights & Actions</h1>
            <p className="text-sm md:text-base text-muted-foreground">
              Based on your mood check-in
            </p>
          </div>
        </div>

        {/* Crisis Alert */}
        {state.isCrisis && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Crisis Detected</AlertTitle>
            <AlertDescription>
              Based on your entry, we recommend reaching out for immediate support.
              <div className="flex gap-2 mt-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-background"
                  onClick={() => navigate(ROUTES.CRISIS)}
                >
                  <Phone className="h-4 w-4 mr-2" />
                  Get Help Now
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Analysis Section */}
        <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-background">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <CardTitle>Analysis Results</CardTitle>
            </div>
            <CardDescription>
              {state.analysisType === 'ml' && 'Machine Learning Analysis'}
              {state.analysisType === 'ai' && 'AI-Powered Insights'}
              {state.analysisType === 'none' && 'Mood Summary'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {state.analysisType === 'ml' && state.mlAnalysis && (
              <MLInsights analysis={state.mlAnalysis} userMoodScore={state.moodScore} />
            )}
            
            {state.analysisType === 'ai' && state.aiInsight && (
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <p className="text-foreground">{state.aiInsight}</p>
              </div>
            )}
            
            {state.analysisType === 'none' && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-lg px-3 py-1">
                    Mood Score: {state.moodScore}/10
                  </Badge>
                </div>
                {state.emotionTags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {state.emotionTags.map(tag => (
                      <Badge key={tag} variant="secondary">{tag}</Badge>
                    ))}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI Music Analysis Section */}
        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950 border-purple-200">
          <CardHeader>
            <CardTitle className="text-lg md:text-xl flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-500" />
              AI Music Analysis
            </CardTitle>
            <CardDescription>Based on your current mood: {state.moodScore}/10</CardDescription>
          </CardHeader>
          <CardContent>
            {getMoodBasedMusic().map((music, idx) => (
              <div key={idx} className="p-4 bg-background rounded-lg border border-purple-200">
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <Music className="h-4 w-4 text-purple-500" />
                  Recommended for You
                </h3>
                <p className="text-sm text-muted-foreground mb-3">{music.description}</p>
                <div className="flex items-center gap-2 mb-3">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <Select value={selectedMusicLanguage} onValueChange={setSelectedMusicLanguage}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(languages).map(([key, label]) => (
                        <SelectItem key={key} value={key}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button 
                  size="sm" 
                  className="w-full bg-purple-600 hover:bg-purple-700"
                  onClick={() => window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(music.query)}`, '_blank')}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Find {languages[selectedMusicLanguage]} Music
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recommendations Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <CardTitle>Personalized Recommendations</CardTitle>
            </div>
            <CardDescription>Activities tailored to your current mood</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingRecommendations ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <Skeleton key={i} className="h-24 w-full" />
                ))}
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {recommendations.slice(0, 4).map(rec => (
                  <ActivityCard
                    key={rec.id}
                    title={rec.title}
                    description={rec.description}
                    category={rec.category}
                    duration={rec.duration}
                    difficulty={rec.difficulty}
                    onClick={() => handleStartActivity(rec.category)}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* YouTube Videos Section */}
        {youtubeVideos.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Video className="h-5 w-5 text-primary" />
                <CardTitle>Recommended Videos</CardTitle>
              </div>
              <CardDescription>Curated videos in {userLanguage} to support your mood</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingVideos ? (
                <div className="space-y-3">
                  {[1, 2].map(i => (
                    <Skeleton key={i} className="h-48 w-full" />
                  ))}
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {youtubeVideos.slice(0, 4).map(video => (
                    <YouTubeVideoCard
                      key={video.id}
                      videoId={video.id}
                      title={video.title}
                      description={video.description}
                      thumbnail={video.thumbnail}
                      channelTitle={video.channelTitle}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Goals Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              <CardTitle>Suggested Daily Goals</CardTitle>
            </div>
            <CardDescription>Select goals to add to your daily plan</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingGoals ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {goals.map(goal => (
                  <div
                    key={goal.id}
                    className="flex items-start gap-3 p-4 rounded-lg border bg-card hover:bg-accent/5 transition-colors cursor-pointer"
                    onClick={() => toggleGoalSelection(goal.id)}
                  >
                    <Checkbox
                      checked={selectedGoalIds.includes(goal.id)}
                      onCheckedChange={() => toggleGoalSelection(goal.id)}
                      className="mt-1"
                    />
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{goal.title}</h4>
                        <Badge variant="outline" className="text-xs">
                          {goal.category}
                        </Badge>
                        {goal.difficulty_level && (
                          <Badge variant="secondary" className="text-xs">
                            {goal.difficulty_level}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {goal.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={handleSaveGoals}
            disabled={selectedGoalIds.length === 0 || isSavingGoals}
            className="flex-1"
          >
            {isSavingGoals ? 'Saving...' : `Save Selected Goals (${selectedGoalIds.length})`}
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate(ROUTES.DASHBOARD)}
            className="flex-1"
          >
            Back to Dashboard
          </Button>
        </div>
      </div>
    </Layout>
  );
};

export default MoodInsightsScreen;
