import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { showError } from '@/utils/toast';

export type Profile = {
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null;
  plan: string;
  email: string | null;
};

export const useProfile = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data, error } = await supabase
        .from('profiles')
        .select('first_name, last_name, avatar_url, plan')
        .eq('id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        showError('Error fetching profile.');
        console.error(error);
        setProfile({
          first_name: null,
          last_name: null,
          avatar_url: null,
          plan: 'creator',
          email: user.email || null,
        });
      } else {
        setProfile({
          first_name: data?.first_name || null,
          last_name: data?.last_name || null,
          avatar_url: data?.avatar_url || null,
          plan: data?.plan || 'creator',
          email: user.email || null,
        });
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchProfile();
    
    const profileListener = supabase.channel('public:profiles').on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => fetchProfile()).subscribe();

    return () => {
        supabase.removeChannel(profileListener);
    }
  }, [fetchProfile]);

  return { profile, loading, refetch: fetchProfile };
};