import Layout from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const GoalsScreen = () => {
  return (
    <Layout>
      <div className="container py-6">
        <Card>
          <CardHeader>
            <CardTitle>Daily Goals</CardTitle>
            <CardDescription>Track your wellness objectives</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Goals management will be implemented in Phase 4</p>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default GoalsScreen;
