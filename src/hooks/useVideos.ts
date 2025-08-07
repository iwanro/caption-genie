import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { showError, showSuccess } from '@/utils/toast';
import type { Video } from '@/components/dashboard/VideoList';

export const useVideos = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchVideos = useCallback(async () => {
    const { data, error } = await supabase
      .from('videos')
      .select('id, created_at, file_name, status, storage_path, source_type, source_url, thumbnail_url')
      .order('created_at', { ascending: false });

    if (error) {
      showError("Error fetching videos.");
      console.error(error);
    } else {
      setVideos(data as Video[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchVideos();

    const channel = supabase
      .channel('videos-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'videos' },
        () => {
          // Add a small delay to allow the database to update before refetching
          setTimeout(() => fetchVideos(), 1000);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchVideos]);

  const handleDelete = async (id: string, storagePath: string) => {
    const { error: storageError } = await supabase.storage.from('videos').remove([storagePath]);
    if (storageError) {
        showError("Error deleting video from storage.");
        return;
    }

    const { error: dbError } = await supabase.from('videos').delete().match({ id });
    if (dbError) {
        showError("Error deleting video record.");
    } else {
        showSuccess("Video deleted successfully.");
        // The real-time subscription will handle the UI update, no need to call fetchVideos manually.
    }
  };

  return { videos, loading, fetchVideos, handleDelete };
};