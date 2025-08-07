import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Video, Film, Hourglass } from "lucide-react";
import type { Video as VideoType } from "./VideoList";
import { Skeleton } from "@/components/ui/skeleton";

interface DashboardStatsProps {
  videos: VideoType[];
  loading: boolean;
}

const DashboardStatsSkeleton = () => (
  <div className="grid gap-4 md:grid-cols-3 mb-8">
    {[...Array(3)].map((_, i) => (
      <Card key={i} className="border-t-4">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-4" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-8 w-10" />
        </CardContent>
      </Card>
    ))}
  </div>
);

export const DashboardStats = ({ videos, loading }: DashboardStatsProps) => {
  if (loading) {
    return <DashboardStatsSkeleton />;
  }

  const totalVideos = videos.length;
  const completedVideos = videos.filter(v => v.status === 'completed').length;
  const processingVideos = videos.filter(v => v.status === 'processing').length;

  return (
    <div className="grid gap-4 md:grid-cols-3 mb-8">
      <Card className="transition-all hover:scale-105 hover:shadow-lg border-t-4 border-primary">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Videos</CardTitle>
          <Video className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalVideos}</div>
        </CardContent>
      </Card>
      <Card className="transition-all hover:scale-105 hover:shadow-lg border-t-4 border-accent">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Completed</CardTitle>
          <Film className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{completedVideos}</div>
        </CardContent>
      </Card>
      <Card className="transition-all hover:scale-105 hover:shadow-lg border-t-4 border-secondary">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Processing</CardTitle>
          <Hourglass className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{processingVideos}</div>
        </CardContent>
      </Card>
    </div>
  );
};