import Layout from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const ProgressScreen = () => {
  return (
    <Layout>
      <div className="container py-6">
        <Card>
          <CardHeader>
            <CardTitle>Progress & Insights</CardTitle>
            <CardDescription>Your mental wellness analytics</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Progress analytics will be implemented in Phase 4</p>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default ProgressScreen;
