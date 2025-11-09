import Layout from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Heart, Target, TrendingUp, Sparkles, MessageCircle, Users, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/utils/constants";
import { useGoals } from "@/hooks/useGoals";
import { useMood } from "@/hooks/useMood";
import RecommendationCard from "@/components/recommendations/RecommendationCard";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface LonelinessAnalysis {
  lonelinessScore: number;
  riskLevel: "Low" | "Moderate" | "High" | "Critical";
  keyIndicators: string[];
  insights: string;
  recommendations: string[];
}

const DashboardScreen = () => {
  const navigate = useNavigate();
  const { goals, getCompletionRate } = useGoals();
  const { moodHistory, getMoodLabel, getMoodColor } = useMood();
  const { toast } = useToast();
  const [lonelinessAnalysis, setLonelinessAnalysis] = useState<LonelinessAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const todaysGoals = goals.slice(0, 3);
  const completionRate = getCompletionRate();
  const latestMood = moodHistory[0];

  useEffect(() => {
    if (moodHistory.length > 0) {
      analyzeLoneliness();
    }
  }, [moodHistory.length]);

  const analyzeLoneliness = async () => {
    setIsAnalyzing(true);
    try {
      const { data, error } = await supabase.functions.invoke('detect-loneliness');
      
      if (error) {
        console.error('Loneliness detection error:', error);
        if (error.message?.includes('Rate limit')) {
          toast({
            title: "Rate Limit Reached",
            description: "Please try again in a moment.",
            variant: "destructive",
          });
        } else if (error.message?.includes('Payment required')) {
          toast({
            title: "Credits Required",
            description: "Please add credits to continue using AI features.",
            variant: "destructive",
          });
        }
        return;
      }

      if (data) {
        setLonelinessAnalysis(data);
      }
    } catch (error) {
      console.error('Error analyzing loneliness:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case "Low": return "text-green-600 dark:text-green-400";
      case "Moderate": return "text-yellow-600 dark:text-yellow-400";
      case "High": return "text-orange-600 dark:text-orange-400";
      case "Critical": return "text-red-600 dark:text-red-400";
      default: return "text-muted-foreground";
    }
  };

  const getRiskBgColor = (level: string) => {
    switch (level) {
      case "Low": return "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800";
      case "Moderate": return "bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-800";
      case "High": return "bg-orange-50 dark:bg-orange-950/20 border-orange-200 dark:border-orange-800";
      case "Critical": return "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800";
      default: return "";
    }
  };
  
  // Get mood-related recommendations
  const getMoodRecommendations = () => {
    if (!latestMood) return [];
    
    const score = latestMood.moodScore;
    if (score <= 4) {
      return [
        {
          title: "5-Minute Breathing Exercise",
          description: "Calm your mind with guided breathing",
          source: "MindCare",
          url: ROUTES.RECOMMENDATIONS.BREATHING,
        },
        {
          title: "Connect with a Friend",
          description: "Reach out to someone you trust",
          source: "Social",
          url: ROUTES.RECOMMENDATIONS.SOCIAL,
        },
      ];
    } else if (score <= 7) {
      return [
        {
          title: "Light Exercise",
          description: "Boost your energy with gentle movement",
          source: "Exercise",
          url: ROUTES.RECOMMENDATIONS.EXERCISE,
        },
      ];
    }
    return [];
  };
  
  const recommendations = getMoodRecommendations();

  return (
    <Layout>
      <div className="container py-4 md:py-6 space-y-4 md:space-y-6 px-4">
        <div className="space-y-1 md:space-y-2">
          <h1 className="text-2xl md:text-3xl font-bold">Welcome Back</h1>
          <p className="text-sm md:text-base text-muted-foreground">Here's your mental wellness overview</p>
        </div>

        {/* Loneliness Detector - Main Feature */}
        <Card className={`border-2 ${lonelinessAnalysis ? getRiskBgColor(lonelinessAnalysis.riskLevel) : 'bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20'}`}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Users className="h-6 w-6" />
              Loneliness Assessment
            </CardTitle>
            <CardDescription>
              AI-powered analysis of your social connection and emotional wellbeing
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isAnalyzing ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-sm text-muted-foreground">Analyzing your patterns...</p>
              </div>
            ) : lonelinessAnalysis ? (
              <>
                <div className="text-center py-4 space-y-3">
                  <div className="relative inline-block">
                    <svg className="w-32 h-32 transform -rotate-90">
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="none"
                        className="text-muted"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="none"
                        strokeDasharray={`${(lonelinessAnalysis.lonelinessScore / 100) * 351.86} 351.86`}
                        className={getRiskColor(lonelinessAnalysis.riskLevel)}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className={`text-3xl font-bold ${getRiskColor(lonelinessAnalysis.riskLevel)}`}>
                        {lonelinessAnalysis.lonelinessScore}
                      </span>
                      <span className="text-xs text-muted-foreground">/ 100</span>
                    </div>
                  </div>
                  <div>
                    <p className={`text-lg font-semibold ${getRiskColor(lonelinessAnalysis.riskLevel)}`}>
                      {lonelinessAnalysis.riskLevel} Risk
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {lonelinessAnalysis.insights}
                    </p>
                  </div>
                </div>

                {lonelinessAnalysis.riskLevel === "High" || lonelinessAnalysis.riskLevel === "Critical" ? (
                  <Alert className="border-orange-200 dark:border-orange-800">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      Your assessment indicates significant feelings of loneliness. Consider reaching out to friends, family, or a mental health professional.
                    </AlertDescription>
                  </Alert>
                ) : null}

                <div className="space-y-2">
                  <h4 className="font-semibold text-sm">Key Indicators:</h4>
                  <ul className="space-y-1">
                    {lonelinessAnalysis.keyIndicators.map((indicator, idx) => (
                      <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        <span>{indicator}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="font-semibold text-sm">Recommendations:</h4>
                  <ul className="space-y-1">
                    {lonelinessAnalysis.recommendations.map((rec, idx) => (
                      <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                        <span className="text-accent mt-1">✓</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Button 
                  onClick={analyzeLoneliness}
                  variant="outline"
                  className="w-full"
                  disabled={isAnalyzing}
                >
                  <Users className="mr-2 h-4 w-4" />
                  Refresh Analysis
                </Button>
              </>
            ) : (
              <div className="text-center py-8">
                <Users className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <p className="text-sm text-muted-foreground mb-4">
                  Log your mood to receive a personalized loneliness assessment
                </p>
                <Button onClick={() => navigate(ROUTES.MOOD.CHECK)}>
                  Log Your First Mood
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5" />
              Current Mood
            </CardTitle>
            <CardDescription>
              {latestMood 
                ? `You're feeling ${getMoodLabel(latestMood.moodScore).toLowerCase()}`
                : "How are you feeling today?"
              }
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {latestMood && (
              <div className="text-center py-4">
                <div className="text-5xl mb-2">
                  {latestMood.moodScore <= 2 && "😢"}
                  {latestMood.moodScore > 2 && latestMood.moodScore <= 4 && "😕"}
                  {latestMood.moodScore > 4 && latestMood.moodScore <= 6 && "😐"}
                  {latestMood.moodScore > 6 && latestMood.moodScore <= 8 && "🙂"}
                  {latestMood.moodScore > 8 && "😊"}
                </div>
                <div className="text-2xl font-bold" style={{ color: getMoodColor(latestMood.moodScore) }}>
                  {latestMood.moodScore}/10
                </div>
              </div>
            )}
            <Button 
              onClick={() => navigate(ROUTES.MOOD.CHECK)}
              className="w-full"
            >
              <Heart className="mr-2 h-4 w-4" />
              {latestMood ? 'Update Your Mood' : 'Check Your Mood'}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Today's Goals
            </CardTitle>
            <CardDescription>
              {completionRate}% complete
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Progress value={completionRate} className="h-2" />
            <div className="space-y-2">
              {todaysGoals.map((goal) => (
                <div key={goal.id} className="flex items-center gap-2 text-sm">
                  <div className={`w-2 h-2 rounded-full ${goal.completed ? 'bg-primary' : 'bg-muted'}`} />
                  <span className={goal.completed ? 'line-through text-muted-foreground' : ''}>
                    {goal.title}
                  </span>
                </div>
              ))}
            </div>
            <Button 
              onClick={() => navigate(ROUTES.GOALS.LIST)}
              variant="outline"
              className="w-full"
            >
              <Target className="mr-2 h-4 w-4" />
              View All Goals
            </Button>
          </CardContent>
        </Card>

        {latestMood && (
          <>
            <Card className="bg-gradient-to-br from-accent/5 to-primary/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <TrendingUp className="h-4 w-4" />
                  Your Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  You've logged {moodHistory.length} mood {moodHistory.length === 1 ? 'entry' : 'entries'} this month. Keep tracking to see patterns and improvements in your mental wellness journey.
                </p>
                <p className="text-sm font-medium text-primary">
                  {completionRate >= 75 ? '🎉 Great job staying consistent with your goals!' : 
                   completionRate >= 50 ? '💪 You\'re making good progress!' : 
                   '🌱 Every step counts. Keep going!'}
                </p>
              </CardContent>
            </Card>

          </>
        )}

        <Card 
          className="bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20 cursor-pointer hover:border-primary transition-all group"
          onClick={() => navigate(ROUTES.CHATBOT)}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 group-hover:scale-110 transition-transform" />
              Need to Talk?
            </CardTitle>
            <CardDescription>
              Chat with our AI companion for personalized support
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" variant="default">
              Start Conversation
            </Button>
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="cursor-pointer hover:border-primary transition-colors" onClick={() => navigate(ROUTES.PROGRESS)}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <TrendingUp className="h-4 w-4" />
                Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">View your mental health trends</p>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:border-primary transition-colors" onClick={() => navigate(ROUTES.RECOMMENDATIONS.HUB)}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Sparkles className="h-4 w-4" />
                Recommendations
              </CardTitle>
              <CardDescription>
                {recommendations.length > 0 ? 'Based on your current mood' : 'Log your mood to get personalized suggestions'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {recommendations.length > 0 ? (
                <>
                  {recommendations.slice(0, 2).map((rec, idx) => (
                    <RecommendationCard
                      key={idx}
                      title={rec.title}
                      description={rec.description}
                      source={rec.source}
                      url={rec.url}
                    />
                  ))}
                  <Button variant="outline" className="w-full mt-2">
                    See more recommendations
                  </Button>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">Personalized wellness activities</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default DashboardScreen;
