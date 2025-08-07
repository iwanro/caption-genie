import { VideoList } from '@/components/dashboard/VideoList';
import { VideoUploadForm } from '@/components/dashboard/VideoUploadForm';
import { DashboardStats } from '@/components/dashboard/DashboardStats';
import { UserNav } from '@/components/dashboard/UserNav';
import { Skeleton } from '@/components/ui/skeleton';
import { useVideos } from '@/hooks/useVideos';
import { useProfile } from '@/hooks/useProfile';
import { UpgradePlanNotice } from '@/components/dashboard/UpgradePlanNotice';
import { Button } from '@/components/ui/button';
import { Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const PLAN_LIMITS: Record<string, number> = {
  creator: 5,
  pro: 20,
  agency: Infinity,
};

const Dashboard = () => {
  const { videos, loading: loadingVideos, fetchVideos, handleDelete } = useVideos();
  const { profile, loading: loadingProfile } = useProfile();
  const navigate = useNavigate();

  const videoCount = videos.length;
  const plan = profile?.plan || 'creator';
  const limit = PLAN_LIMITS[plan] ?? 5;
  const limitReached = videoCount >= limit;

  const isLoading = loadingVideos || loadingProfile;

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-background via-primary/5 to-secondary/5 dark:via-primary/10 dark:to-secondary/10">
      <div className="container mx-auto p-4 sm:p-8">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Dashboard</h1>
            <Button variant="outline" size="icon" onClick={() => navigate('/')} title="Go to Homepage">
              <Home className="h-4 w-4" />
              <span className="sr-only">Homepage</span>
            </Button>
          </div>
          <UserNav />
        </div>
        
        <DashboardStats videos={videos} loading={isLoading} />
        
        {isLoading ? (
          <Skeleton className="h-40 w-full mb-8" />
        ) : limitReached ? (
          <UpgradePlanNotice />
        ) : (
          <div className="animate-glow rounded-xl mb-8">
            <VideoUploadForm onUploadSuccess={fetchVideos} />
          </div>
        )}

        <VideoList videos={videos} onDelete={handleDelete} loading={isLoading} />
      </div>
    </div>
  );
};

export default Dashboard;