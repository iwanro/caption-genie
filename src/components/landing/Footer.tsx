import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { showSuccess, showError } from "@/utils/toast";

export const Footer = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      showError("Please enter your email address.");
      return;
    }
    setLoading(true);

    const { error } = await supabase.from("subscribers").insert({ email });

    if (error) {
      if (error.code === '23505') { // Unique constraint violation
        showError("This email is already subscribed.");
      } else {
        showError("Failed to subscribe. Please try again.");
      }
    } else {
      showSuccess("Thank you for subscribing!");
      setEmail("");
    }
    setLoading(false);
  };

  return (
    <footer className="border-t border-primary/10 py-12 bg-card">
      <div className="container grid gap-8 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4 lg:col-span-1">
          <h3 className="font-black text-lg bg-gradient-to-br from-primary to-secondary bg-clip-text text-transparent">Global Caption Genie</h3>
          <p className="text-muted-foreground text-sm">AI-powered subtitles for a global audience.</p>
          <form onSubmit={handleSubmit} className="flex space-x-2">
            <Input 
              type="email" 
              placeholder="Email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
            <Button type="submit" disabled={loading}>
              {loading ? "Subscribing..." : "Subscribe"}
            </Button>
          </form>
          <p className="text-xs text-muted-foreground">Get product updates and news.</p>
        </div>
        <div className="space-y-2">
          <h4 className="font-semibold text-foreground">Product</h4>
          <ul className="space-y-1">
            <li><a href="#features" className="text-sm text-muted-foreground hover:text-primary transition-colors">Features</a></li>
            <li><a href="#pricing" className="text-sm text-muted-foreground hover:text-primary transition-colors">Pricing</a></li>
            <li><Link to="/demo" className="text-sm text-muted-foreground hover:text-primary transition-colors">Book a Demo</Link></li>
          </ul>
        </div>
        <div className="space-y-2">
          <h4 className="font-semibold text-foreground">Company</h4>
          <ul className="space-y-1">
            <li><Link to="/about" className="text-sm text-muted-foreground hover:text-primary transition-colors">About Us</Link></li>
            <li><Link to="/careers" className="text-sm text-muted-foreground hover:text-primary transition-colors">Careers</Link></li>
            <li><Link to="/contact" className="text-sm text-muted-foreground hover:text-primary transition-colors">Contact</Link></li>
          </ul>
        </div>
        <div className="space-y-2">
          <h4 className="font-semibold text-foreground">Legal</h4>
          <ul className="space-y-1">
            <li><Link to="/privacy" className="text-sm text-muted-foreground hover:text-primary transition-colors">Privacy Policy</Link></li>
            <li><Link to="/terms" className="text-sm text-muted-foreground hover:text-primary transition-colors">Terms of Service</Link></li>
          </ul>
        </div>
      </div>
      <div className="container mt-8 flex flex-col sm:flex-row justify-center items-center text-center sm:text-left gap-4">
        <span className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} Global Caption Genie. All rights reserved.
        </span>
      </div>
    </footer>
  );
};