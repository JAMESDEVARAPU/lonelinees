import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const PermissionsScreen = () => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Permissions</CardTitle>
          <CardDescription>Allow MindCare AI to provide personalized support</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Permission requests will be implemented in Phase 2</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default PermissionsScreen;
