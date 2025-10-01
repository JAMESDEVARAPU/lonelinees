import Layout from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, Target } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/utils/constants";

const DashboardScreen = () => {
  const navigate = useNavigate();

  return (
    <Layout>
      <div className="container py-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Welcome Back</h1>
          <p className="text-muted-foreground">Here's your mental wellness overview</p>
        </div>

        <Card className="bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20">
          <CardHeader>
            <CardTitle>Current Mood</CardTitle>
            <CardDescription>How are you feeling today?</CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => navigate(ROUTES.MOOD.CHECK)}
              className="w-full"
            >
              <Heart className="mr-2 h-4 w-4" />
              Check Your Mood
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Today's Goals</CardTitle>
            <CardDescription>Your personalized daily objectives</CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => navigate(ROUTES.GOALS.LIST)}
              variant="outline"
              className="w-full"
            >
              <Target className="mr-2 h-4 w-4" />
              View Goals
            </Button>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default DashboardScreen;
