import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { showError, showSuccess, showLoading, dismissToast } from '@/utils/toast';
import { Skeleton } from '@/components/ui/skeleton';
import { SubtitleEditor } from '@/components/dashboard/SubtitleEditor';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type SubtitleLine = { start: string; end: string; text: string; };
type Subtitle = { id: string; language: string; content: SubtitleLine[]; };
type VideoDetailsData = { file_name: string; storage_path: string; source_type: 'upload' | 'url' };
type Language = { id: string; name: string; };

const generateVtt = (content: SubtitleLine[]): string => {
  let vtt = 'WEBVTT\n\n';
  content.forEach(line => {
    vtt += `${line.start} --> ${line.end}\n${line.text}\n\n`;
  });
  return vtt;
};

const VideoDetails = () => {
  const { videoId } = useParams<{ videoId: string }>();
  const [video, setVideo] = useState<VideoDetailsData | null>(null);
  const [subtitles, setSubtitles] = useState<Subtitle[]>([]);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [vttUrls, setVttUrls] = useState<Record<string, string>>({});
  const [availableLanguages, setAvailableLanguages] = useState<Language[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!videoId) return;
    const fetchData = async () => {
      setLoading(true);
      try {
        const { data: langData, error: langError } = await supabase.from('languages').select('id, name');
        if (langError) throw langError;
        setAvailableLanguages(langData);

        const { data: videoData, error: videoError } = await supabase.from('videos').select('file_name, storage_path, source_type').eq('id', videoId).single();
        if (videoError) throw videoError;
        setVideo(videoData);

        if (videoData.source_type === 'upload') {
            const { data: urlData, error: urlError } = await supabase.storage.from('videos').createSignedUrl(videoData.storage_path, 3600);
            if (urlError) {
                showError("Could not load the video.");
            } else {
                setVideoUrl(urlData.signedUrl);
            }
        }

        const { data: subData, error: subError } = await supabase.from('subtitles').select('id, language, content').eq('video_id', videoId);
        if (subError) throw subError;
        
        const subs = subData as Subtitle[];
        setSubtitles(subs);

        const generatedVttUrls: Record<string, string> = {};
        subs.forEach(sub => {
          const vttContent = generateVtt(sub.content);
          const blob = new Blob([vttContent], { type: 'text/vtt' });
          generatedVttUrls[sub.language] = URL.createObjectURL(blob);
        });
        setVttUrls(generatedVttUrls);

      } catch (error: any) {
        showError(error.message || "An error occurred while fetching data.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();

    return () => {
      Object.values(vttUrls).forEach(URL.revokeObjectURL);
    };
  }, [videoId]);

  const handleSaveSubtitles = async (subtitleId: string, newContent: SubtitleLine[]) => {
    const toastId = showLoading("Saving changes...");
    const { error } = await supabase
      .from('subtitles')
      .update({ content: newContent })
      .eq('id', subtitleId);

    dismissToast(toastId);
    if (error) {
      showError("Error saving subtitles: " + error.message);
    } else {
      showSuccess("Subtitles saved successfully!");
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-4 sm:p-8">
        <Skeleton className="h-8 w-48 mb-4" />
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2"><Skeleton className="w-full aspect-video" /></div>
          <div><Skeleton className="w-full h-96" /></div>
        </div>
      </div>
    );
  }

  if (!video) return <div className="container mx-auto p-8">Video not found.</div>;

  return (
    <div className="container mx-auto p-4 sm:p-8">
      <div className="flex justify-between items-center mb-4">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm hover:underline text-muted-foreground">
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>
      </div>
      <h1 className="text-3xl font-bold mb-6 truncate" title={video.file_name}>{video.file_name}</h1>
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          {video.source_type === 'upload' && videoUrl ? (
            <video controls crossOrigin="anonymous" src={videoUrl} className="w-full rounded-lg bg-black aspect-video">
              {subtitles.map((sub, index) => (
                <track
                  key={sub.id}
                  kind="subtitles"
                  srcLang={sub.language}
                  label={availableLanguages.find(l => l.id === sub.language)?.name || sub.language.toUpperCase()}
                  src={vttUrls[sub.language]}
                  default={index === 0}
                />
              ))}
              Your browser does not support the video tag.
            </video>
          ) : video.source_type === 'url' ? (
            <div className="w-full aspect-video bg-slate-200 dark:bg-slate-800 rounded-lg flex flex-col items-center justify-center p-4 text-center">
              <h3 className="font-semibold text-lg">External Video Source</h3>
              <a href={video.storage_path} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline break-all my-2">{video.storage_path}</a>
              <p className="text-sm text-muted-foreground mt-2">Player preview for external videos is not yet available. You can still edit the generated subtitles on the right.</p>
            </div>
          ) : (
            <div className="w-full aspect-video bg-slate-200 rounded-lg flex items-center justify-center"><p>Video player could not be loaded.</p></div>
          )}
        </div>
        <div className="md:col-span-1">
          {subtitles.length > 0 ? (
            <Tabs defaultValue={subtitles.length > 0 ? subtitles[0].language : ''} className="w-full">
              <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${subtitles.length > 0 ? subtitles.length : 1}, 1fr)`}}>
                {subtitles.map(sub => (
                  <TabsTrigger key={sub.id} value={sub.language}>{sub.language.toUpperCase()}</TabsTrigger>
                ))}
              </TabsList>
              {subtitles.map(sub => (
                <TabsContent key={sub.id} value={sub.language}>
                  <SubtitleEditor
                    initialContent={sub.content}
                    language={sub.language}
                    onSave={(newContent) => handleSaveSubtitles(sub.id, newContent)}
                    videoFileName={video.file_name.split('.').slice(0, -1).join('.')}
                  />
                </TabsContent>
              ))}
            </Tabs>
          ) : (
            <div className="p-8 border-2 border-dashed rounded-lg bg-slate-50 text-center text-muted-foreground">
              <p>Subtitles are still processing or were not found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoDetails;