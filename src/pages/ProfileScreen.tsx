import Layout from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const ProfileScreen = () => {
  return (
    <Layout>
      <div className="container py-6">
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Manage your account and preferences</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Profile management will be implemented in Phase 4</p>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default ProfileScreen;
