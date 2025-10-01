import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const MoodAssessmentScreen = () => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Initial Mood Assessment</CardTitle>
          <CardDescription>Help us understand your current emotional state</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Mood assessment will be implemented in Phase 2</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default MoodAssessmentScreen;
