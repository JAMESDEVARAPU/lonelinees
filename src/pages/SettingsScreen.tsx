import Layout from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const SettingsScreen = () => {
  return (
    <Layout>
      <div className="container py-6">
        <Card>
          <CardHeader>
            <CardTitle>Settings</CardTitle>
            <CardDescription>Configure your MindCare AI experience</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Settings will be implemented in Phase 4</p>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default SettingsScreen;
