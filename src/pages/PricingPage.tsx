import { PricingPlans } from "@/components/PricingPlans";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const PricingPage = () => {
  return (
    <div className="container mx-auto p-4 sm:p-8">
        <div className="mb-6">
            <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm hover:underline text-muted-foreground">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
            </Link>
        </div>
        <div className="text-center">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Affordable Plans for Everyone</h1>
            <p className="mt-4 text-lg text-muted-foreground">
            Choose the plan that's right for you. Change your plan anytime.
            </p>
        </div>
        <PricingPlans />
    </div>
  );
};

export default PricingPage;