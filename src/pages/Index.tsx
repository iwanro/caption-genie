import { Features } from "@/components/landing/Features";
import { Footer } from "@/components/landing/Footer";
import { Header } from "@/components/landing/Header";
import { Hero } from "@/components/landing/Hero";
import { PricingPlans } from "@/components/PricingPlans";
import { Testimonials } from "@/components/landing/Testimonials";

const Index = () => {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-grow">
        <Hero />
        <Features />
        <Testimonials />
        <section id="pricing" className="container py-20 md:py-32">
          <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Affordable Plans for Everyone</h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Choose the plan that's right for you. Cancel anytime.
            </p>
          </div>
          <PricingPlans isLanding={true} />
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Index;