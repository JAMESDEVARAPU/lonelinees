import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dumbbell, Users, Wind, Music, Video, Book } from "lucide-react";
import BreathingVisualizer from "@/components/recommendations/BreathingVisualizer";

const RecommendationsHub = () => {
  const recommendations = [
    {
      icon: Dumbbell,
      title: "Take a 15-minute walk",
      description: "Light exercise can boost your mood and energy",
      category: "exercise",
      color: "text-green-500",
    },
    {
      icon: Users,
      title: "Call a friend or family member",
      description: "Social connection is important for mental health",
      category: "social",
      color: "text-blue-500",
    },
    {
      icon: Music,
      title: "Listen to uplifting music",
      description: "Music can positively affect your emotional state",
      category: "entertainment",
      color: "text-purple-500",
    },
    {
      icon: Video,
      title: "Watch a motivational video",
      description: "Inspirational content can shift your perspective",
      category: "entertainment",
      color: "text-pink-500",
    },
    {
      icon: Book,
      title: "Read for 10 minutes",
      description: "Reading can reduce stress and improve focus",
      category: "mindfulness",
      color: "text-orange-500",
    },
  ];

  return (
    <Layout>
      <div className="container py-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Recommendations</h1>
          <p className="text-muted-foreground">Personalized activities for your well-being</p>
        </div>

        <BreathingVisualizer />

        <div>
          <h2 className="text-xl font-semibold mb-4">Suggested Activities</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {recommendations.map((rec, index) => {
              const Icon = rec.icon;
              return (
                <Card key={index} className="hover:border-primary transition-colors">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Icon className={`h-5 w-5 ${rec.color}`} />
                      {rec.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">{rec.description}</p>
                    <Button variant="outline" className="w-full">
                      Start Activity
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        <Card className="bg-gradient-to-br from-accent/10 to-primary/10">
          <CardHeader>
            <CardTitle>Exercise Suggestions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-background rounded-lg">
              <div>
                <h3 className="font-medium">Gentle Yoga</h3>
                <p className="text-sm text-muted-foreground">15 minutes • Easy</p>
              </div>
              <Button size="sm">Try it</Button>
            </div>
            <div className="flex items-center justify-between p-3 bg-background rounded-lg">
              <div>
                <h3 className="font-medium">Walking in Nature</h3>
                <p className="text-sm text-muted-foreground">20 minutes • Easy</p>
              </div>
              <Button size="sm">Try it</Button>
            </div>
            <div className="flex items-center justify-between p-3 bg-background rounded-lg">
              <div>
                <h3 className="font-medium">Light Stretching</h3>
                <p className="text-sm text-muted-foreground">10 minutes • Easy</p>
              </div>
              <Button size="sm">Try it</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default RecommendationsHub;
