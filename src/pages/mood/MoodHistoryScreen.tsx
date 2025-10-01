import Layout from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const MoodHistoryScreen = () => {
  return (
    <Layout>
      <div className="container py-6">
        <Card>
          <CardHeader>
            <CardTitle>Mood History</CardTitle>
            <CardDescription>View your mood patterns over time</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Mood history will be implemented in Phase 3</p>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default MoodHistoryScreen;
