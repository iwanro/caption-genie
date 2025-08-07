import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { useNavigate, Link } from 'react-router-dom';
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Home } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) {
        navigate('/dashboard');
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-50">
      <div className="relative w-full max-w-md p-8 space-y-8 bg-white rounded-2xl shadow-lg">
        <Link to="/" className="absolute top-4 right-4">
          <Button variant="ghost" size="icon" aria-label="Home">
            <Home className="h-5 w-5" />
          </Button>
        </Link>
        <div className="text-center">
            <h1 className="text-3xl font-bold">Access Your Account</h1>
            <p className="text-muted-foreground">Sign in or create an account to continue.</p>
        </div>
        <Auth
          supabaseClient={supabase}
          appearance={{ theme: ThemeSupa }}
          providers={['google', 'github']}
          socialLayout="horizontal"
          theme="light"
        />
      </div>
    </div>
  );
};

export default Login;