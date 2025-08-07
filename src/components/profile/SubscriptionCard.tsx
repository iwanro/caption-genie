import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";

interface SubscriptionCardProps {
  currentPlan: string;
}

export const SubscriptionCard = ({ currentPlan }: SubscriptionCardProps) => {
  const navigate = useNavigate();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Subscription</CardTitle>
        <CardDescription>Manage your current subscription plan.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <p className="font-medium">Current Plan</p>
          <Badge variant="secondary" className="capitalize">{currentPlan || 'N/A'}</Badge>
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={() => navigate('/pricing')}>
          {currentPlan === 'agency' ? 'View Plans' : 'Upgrade Plan'}
        </Button>
      </CardFooter>
    </Card>
  );
};