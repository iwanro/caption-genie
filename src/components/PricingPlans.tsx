import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useProfile } from "@/hooks/useProfile";
import { supabase } from "@/integrations/supabase/client";
import { showLoading, dismissToast, showSuccess, showError } from "@/utils/toast";
import { Skeleton } from "@/components/ui/skeleton";

const plans = [
  {
    title: "Creator",
    price: "$29",
    description: "For individual creators getting started.",
    features: ["5 videos / month", "Subtitles in 5 languages", "Basic analytics"],
    cta: "Choose Plan"
  },
  {
    title: "Pro",
    price: "$99",
    description: "For growing channels and businesses.",
    features: ["20 videos / month", "Subtitles in 15+ languages", "Advanced analytics", "YouTube & Vimeo Integration"],
    cta: "Choose Plan",
    popular: true
  },
  {
    title: "Agency",
    price: "$199",
    description: "For agencies managing multiple clients.",
    features: ["Unlimited videos", "All languages", "Team accounts", "Priority support"],
    cta: "Contact Us"
  }
];

interface PricingPlansProps {
  isLanding?: boolean;
}

export const PricingPlans = ({ isLanding = false }: PricingPlansProps) => {
  const navigate = useNavigate();
  const { profile, loading: loadingProfile } = useProfile();
  const [isUpdating, setIsUpdating] = useState(false);

  const handleCtaClick = async (planTitle: string) => {
    const planIdentifier = planTitle.toLowerCase();

    if (isLanding) {
      if (planIdentifier === 'agency') {
        navigate('/contact');
      } else {
        navigate('/login');
      }
      return;
    }

    if (planIdentifier === 'agency') {
      navigate('/contact');
      return;
    }

    setIsUpdating(true);
    const toastId = showLoading("Updating your plan...");

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const { error } = await supabase
        .from('profiles')
        .update({ plan: planIdentifier })
        .eq('id', user.id);

      if (error) throw error;

      dismissToast(toastId);
      showSuccess("Your plan has been updated successfully!");
      navigate('/dashboard');
    } catch (error: any) {
      dismissToast(toastId);
      showError(error.message || "Failed to update your plan.");
    } finally {
      setIsUpdating(false);
    }
  };

  if (!isLanding && loadingProfile) {
    return (
        <div className="grid lg:grid-cols-3 gap-8 mt-12 max-w-5xl mx-auto">
            <Skeleton className="h-[400px] w-full" />
            <Skeleton className="h-[400px] w-full" />
            <Skeleton className="h-[400px] w-full" />
        </div>
    )
  }

  return (
    <div className="grid lg:grid-cols-3 gap-8 mt-12 max-w-5xl mx-auto">
      {plans.map(plan => {
        const isCurrentPlan = !isLanding && profile?.plan === plan.title.toLowerCase();
        return (
          <Card key={plan.title} className={`transition-all hover:scale-105 ${plan.popular ? 'border-2 border-primary shadow-primary/20 shadow-xl' : ''}`}>
            <CardHeader>
              <CardTitle>{plan.title}</CardTitle>
              <CardDescription>{plan.description}</CardDescription>
              <div className="text-4xl font-bold pt-4">{plan.price}<span className="text-sm font-normal text-muted-foreground">/month</span></div>
            </CardHeader>
            <CardContent className="space-y-2">
              {plan.features.map(feature => (
                <div key={feature} className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  <span>{feature}</span>
                </div>
              ))}
            </CardContent>
            <CardFooter>
              <Button 
                className="w-full" 
                variant={isCurrentPlan ? 'secondary' : (plan.popular ? 'default' : 'outline')} 
                onClick={() => handleCtaClick(plan.title)}
                disabled={isCurrentPlan || isUpdating}
              >
                {isCurrentPlan ? 'Current Plan' : (isUpdating ? 'Updating...' : plan.cta)}
              </Button>
            </CardFooter>
          </Card>
        )
      })}
    </div>
  );
};