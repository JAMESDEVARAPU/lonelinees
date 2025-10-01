import { AlertCircle, Phone } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const CrisisScreen = () => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-destructive/5">
      <Card className="w-full max-w-md border-destructive/50">
        <CardHeader>
          <div className="flex items-center gap-2 text-destructive">
            <AlertCircle className="h-6 w-6" />
            <CardTitle>Crisis Support</CardTitle>
          </div>
          <CardDescription>Immediate help is available 24/7</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-semibold">National Crisis Hotlines</h3>
            <Button variant="destructive" className="w-full justify-start" asChild>
              <a href="tel:988">
                <Phone className="mr-2 h-4 w-4" />
                988 - Suicide & Crisis Lifeline
              </a>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <a href="tel:1-800-273-8255">
                <Phone className="mr-2 h-4 w-4" />
                1-800-273-8255 - National Helpline
              </a>
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Full crisis intervention features will be implemented in Phase 8
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default CrisisScreen;
