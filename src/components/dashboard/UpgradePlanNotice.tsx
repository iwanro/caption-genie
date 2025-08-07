import { Card, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Zap } from "lucide-react";

export const UpgradePlanNotice = () => {
  const navigate = useNavigate();

  return (
    <Card className="mb-8 bg-primary/10 border-primary/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-primary" />
          You've Reached Your Upload Limit
        </CardTitle>
        <CardDescription>
          You've used all the video uploads included in your current plan. To upload more content, please upgrade your subscription.
        </CardDescription>
      </CardHeader>
      <CardFooter>
        <Button onClick={() => navigate('/pricing')}>Upgrade Your Plan</Button>
      </CardFooter>
    </Card>
  );
};