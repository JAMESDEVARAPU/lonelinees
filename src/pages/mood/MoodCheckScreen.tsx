import Layout from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const MoodCheckScreen = () => {
  return (
    <Layout>
      <div className="container py-6">
        <Card>
          <CardHeader>
            <CardTitle>Mood Check-In</CardTitle>
            <CardDescription>Voice recording and mood tracking interface</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Mood check functionality will be implemented in Phase 3</p>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default MoodCheckScreen;
