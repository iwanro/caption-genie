import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Search, Upload, Link as LinkIcon, Hourglass, Film } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";

export type Video = {
  id: string;
  created_at: string;
  file_name: string;
  status: string;
  storage_path: string;
  source_type: 'upload' | 'youtube';
  source_url: string | null;
  thumbnail_url: string | null;
};

interface VideoListProps {
  videos: Video[];
  onDelete: (id: string, storagePath: string) => void;
  loading: boolean;
}

const VideoListSkeleton = () => (
  <Card>
    <CardHeader>
      <CardTitle>My Videos</CardTitle>
      <CardDescription>A list of your recently uploaded videos.</CardDescription>
    </CardHeader>
    <CardContent>
      <div className="relative mb-4 max-w-sm">
        <Skeleton className="h-10 w-full" />
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[60%]">Video</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Added At</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...Array(3)].map((_, i) => (
            <TableRow key={i}>
              <TableCell>
                <div className="flex items-center gap-4">
                  <Skeleton className="h-10 w-16 rounded-md" />
                  <div className="space-y-1">
                    <Skeleton className="h-5 w-48" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
              </TableCell>
              <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
              <TableCell><Skeleton className="h-5 w-24" /></TableCell>
              <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto rounded-md" /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </CardContent>
  </Card>
);


export const VideoList = ({ videos, onDelete, loading }: VideoListProps) => {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredVideos = videos.filter((video) =>
    video.file_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <VideoListSkeleton />;
  }

  if (videos.length === 0) {
    return (
      <div className="p-16 border-2 border-dashed rounded-lg bg-gradient-to-br from-muted/30 to-primary/10 text-center">
        <div className="mb-4">
            <Film className="mx-auto h-12 w-12 text-primary/50" />
        </div>
        <h3 className="text-xl font-semibold">No Videos Yet</h3>
        <p className="text-muted-foreground mt-2">
          Upload your first video to get started!
        </p>
      </div>
    );
  }

  return (
    <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle>My Videos</CardTitle>
        <CardDescription>A list of your recently uploaded videos.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative mb-4 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search videos by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow className="border-b-2 border-primary/10 hover:bg-transparent">
                <TableHead className="w-[60%] font-semibold text-muted-foreground">Video</TableHead>
                <TableHead className="font-semibold text-muted-foreground">Status</TableHead>
                <TableHead className="font-semibold text-muted-foreground">Added At</TableHead>
                <TableHead className="text-right font-semibold text-muted-foreground">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredVideos.length > 0 ? (
                filteredVideos.map((video) => (
                  <TableRow key={video.id} className="border-b border-border/50 last:border-b-0 transition-colors hover:bg-primary/5">
                    <TableCell>
                      <div className="flex items-center gap-4">
                        <img 
                          src={video.thumbnail_url || '/placeholder.svg'} 
                          alt={video.file_name} 
                          className="h-10 w-16 object-cover rounded-md bg-muted ring-1 ring-muted-foreground/10 shadow-sm"
                        />
                        <div className="flex-grow overflow-hidden">
                          {video.status === 'completed' ? (
                            <Link to={`/video/${video.id}`} className="hover:underline text-primary truncate font-semibold block" title={video.file_name}>
                              {video.file_name}
                            </Link>
                          ) : (
                            <span className="truncate font-semibold block" title={video.file_name}>{video.file_name}</span>
                          )}
                          <div className="text-xs text-muted-foreground flex items-center gap-1 capitalize">
                            {video.source_type === 'upload' ? <Upload className="h-3 w-3" /> : <LinkIcon className="h-3 w-3" />}
                            <span>{video.source_type}</span>
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={video.status === 'completed' ? 'default' : 'secondary'} className="flex items-center w-fit">
                        {video.status === 'processing' && <Hourglass className="mr-1 h-3 w-3 animate-spin" />}
                        <span className="capitalize">{video.status}</span>
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{new Date(video.created_at).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive hover:bg-destructive/10">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone. This will permanently delete the video
                              <span className="font-semibold"> {video.file_name} </span>
                              and all associated subtitles from our servers.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => onDelete(video.id, video.storage_path)}>
                              Continue
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    No videos found for "{searchTerm}".
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};