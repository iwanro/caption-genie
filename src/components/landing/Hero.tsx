import { Button } from "@/components/ui/button";
import { Star } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const Hero = () => {
  const navigate = useNavigate();

  return (
    <section className="container grid lg:grid-cols-2 gap-12 items-center py-20 md:py-32">
      <div className="flex flex-col gap-6">
        <div className="relative">
          <div className="absolute -inset-2 bg-gradient-to-r from-primary to-secondary rounded-full blur-3xl opacity-20 dark:opacity-40"></div>
          <h1 className="relative text-5xl md:text-7xl font-black tracking-tighter bg-gradient-to-br from-primary to-secondary bg-clip-text text-transparent">
            Instant, Culturally-Aware Captions for a Global Audience.
          </h1>
        </div>
        <p className="text-lg md:text-xl text-muted-foreground">
          Transform your content with AI-powered subtitles that preserve nuance, humor, and context in 15+ languages. Reach the world, one caption at a time.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Button size="lg" onClick={() => navigate('/login')} className="shadow-lg shadow-primary/20 hover:scale-105 transition-transform">Start Free Trial</Button>
          <Button size="lg" variant="outline" onClick={() => navigate('/contact')} className="hover:scale-105 transition-transform">Book a Demo</Button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="flex text-yellow-400">
              <Star className="w-4 h-4 fill-current" />
              <Star className="w-4 h-4 fill-current" />
              <Star className="w-4 h-4 fill-current" />
              <Star className="w-4 h-4 fill-current" />
              <Star className="w-4 h-4 fill-current" />
            </div>
            <span className="font-medium">5.0 on Capterra</span>
          </div>
          <div className="font-medium">99% Customer Satisfaction</div>
          <div className="font-medium">1,200+ Teams using Genie</div>
        </div>
      </div>
      <div>
        <div className="relative p-2 rounded-2xl bg-gradient-to-br from-primary to-secondary">
          <img 
            src="https://images.unsplash.com/photo-1587440871875-191322ee64b0?q=80&w=1200&auto=format&fit=crop" 
            alt="A dynamic mockup of the Global Caption Genie product interface being designed on a whiteboard." 
            className="rounded-xl shadow-2xl aspect-video object-cover" 
          />
        </div>
      </div>
    </section>
  );
};