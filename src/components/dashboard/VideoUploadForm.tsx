import { useState, ChangeEvent, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from '@/integrations/supabase/client';
import { showLoading, showSuccess, showError, dismissToast } from '@/utils/toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, Link as LinkIcon, Check, ChevronsUpDown } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface VideoUploadFormProps {
  onUploadSuccess: () => void;
}

type Language = {
    id: string;
    name: string;
};

export const VideoUploadForm = ({ onUploadSuccess }: VideoUploadFormProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState("");
  const [activeTab, setActiveTab] = useState("file");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [availableLanguages, setAvailableLanguages] = useState<Language[]>([]);
  const [loadingLanguages, setLoadingLanguages] = useState(true);
  const [sourceLanguage, setSourceLanguage] = useState('auto');
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(['en']);
  const [openMultiSelect, setOpenMultiSelect] = useState(false);

  useEffect(() => {
    const fetchLanguages = async () => {
        setLoadingLanguages(true);
        const { data, error } = await supabase.from('languages').select('id, name').order('name');
        if (error) {
            showError("Could not load available languages.");
        } else {
            setAvailableLanguages(data);
        }
        setLoadingLanguages(false);
    };
    fetchLanguages();
  }, []);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      setFile(event.target.files[0]);
      setUploadProgress(0);
    }
  };

  const handleLanguageChange = (langId: string) => {
    setSelectedLanguages(prev => 
        prev.includes(langId) 
        ? (prev.length > 1 ? prev.filter(l => l !== langId) : prev)
        : [...prev, langId]
    );
  };

  const handleSubmit = async () => {
    if (selectedLanguages.length === 0) {
        showError("Please select at least one target language.");
        return;
    }
    setIsSubmitting(true);

    if (activeTab === 'file') {
        await handleFileUpload();
    } else {
        await handleUrlImport();
    }

    setIsSubmitting(false);
  };

  const handleFileUpload = async () => {
    if (!file) {
      showError("Please select a file to upload.");
      return;
    }
    
    setUploadProgress(5);
    const toastId = showLoading("Uploading video...");

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not found.");

      const filePath = `${user.id}/${Date.now()}_${file.name}`;
      
      const { error: uploadError } = await supabase.storage.from('videos').upload(filePath, file);
      if (uploadError) throw uploadError;
      setUploadProgress(50);

      const { data: newVideo, error: dbError } = await supabase.from('videos').insert({
        user_id: user.id,
        file_name: file.name,
        storage_path: filePath,
        status: 'processing',
        source_type: 'upload'
      }).select().single();

      if (dbError) throw dbError;
      if (!newVideo) throw new Error("Failed to create video record in the database.");
      setUploadProgress(90);

      triggerProcessing(newVideo.id, toastId);
      
      setTimeout(() => {
        setFile(null);
        setUploadProgress(0);
      }, 1000);

    } catch (error: any) {
      dismissToast(toastId);
      showError(error.message || "Failed to upload video.");
      setUploadProgress(0);
    }
  };

  const handleUrlImport = async () => {
    if (!url || !url.startsWith('http')) {
        showError("Please enter a valid URL.");
        return;
    }
    const toastId = showLoading("Importing video...");

    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("User not found.");

        const { data: newVideo, error: dbError } = await supabase.from('videos').insert({
            user_id: user.id,
            file_name: `Video from: ${url.substring(0, 50)}...`,
            storage_path: url,
            status: 'processing',
            source_type: 'url'
        }).select().single();

        if (dbError) throw dbError;
        if (!newVideo) throw new Error("Failed to create video record in the database.");

        triggerProcessing(newVideo.id, toastId);
        setUrl("");

    } catch (error: any) {
        dismissToast(toastId);
        showError(error.message || "Failed to import video.");
    }
  };

  const triggerProcessing = (videoId: string, toastId: string | number) => {
    supabase.functions.invoke('process-video', {
        body: { videoId: videoId, sourceLanguage: sourceLanguage, languages: selectedLanguages },
    }).then(({ error: functionError }) => {
        if (functionError) {
            console.error("Error starting video processing:", functionError);
            showError("Video submitted, but processing failed to start.");
        }
    });

    dismissToast(toastId);
    showSuccess("Your video has been submitted for processing!");
    onUploadSuccess();
  }

  return (
    <Card className="border-primary/20">
        <CardHeader>
            <CardTitle>Add a New Video</CardTitle>
            <CardDescription>Upload a file or import from a URL, then select your languages.</CardDescription>
        </CardHeader>
        <CardContent>
            <Tabs defaultValue="file" onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-muted/50">
                    <TabsTrigger value="file" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-inner">Upload File</TabsTrigger>
                    <TabsTrigger value="url" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-inner">Import from URL</TabsTrigger>
                </TabsList>
                <TabsContent value="file" className="pt-4">
                    <Input type="file" accept="video/*" onChange={handleFileChange} className="flex-grow file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20" disabled={isSubmitting} />
                    {isSubmitting && activeTab === 'file' && <Progress value={uploadProgress} className="w-full mt-4" />}
                    {file && !isSubmitting && <p className="text-sm text-muted-foreground mt-2">Selected: {file.name}</p>}
                </TabsContent>
                <TabsContent value="url" className="pt-4">
                    <Input type="url" placeholder="https://www.youtube.com/watch?v=..." value={url} onChange={(e) => setUrl(e.target.value)} disabled={isSubmitting} />
                </TabsContent>
            </Tabs>
            
            <div className="grid md:grid-cols-2 gap-6 mt-6 border-t pt-6 border-dashed">
                <div>
                    <Label className="font-semibold text-primary/80">Video Language (Source)</Label>
                    {loadingLanguages ? <Skeleton className="h-10 w-full mt-2" /> : (
                        <Select value={sourceLanguage} onValueChange={setSourceLanguage} disabled={isSubmitting}>
                            <SelectTrigger className="w-full mt-2">
                                <SelectValue placeholder="Select source language" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="auto">Auto-Detect</SelectItem>
                                {availableLanguages.map(lang => (
                                    <SelectItem key={lang.id} value={lang.id}>{lang.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}
                </div>
                <div>
                    <Label className="font-semibold text-primary/80">Subtitle Languages (Target)</Label>
                    {loadingLanguages ? <Skeleton className="h-10 w-full mt-2" /> : (
                        <Popover open={openMultiSelect} onOpenChange={setOpenMultiSelect}>
                            <PopoverTrigger asChild>
                                <Button variant="outline" role="combobox" aria-expanded={openMultiSelect} className="w-full justify-between mt-2 h-auto min-h-10">
                                    <div className="flex gap-1 flex-wrap">
                                        {selectedLanguages.length > 0 ? (
                                            availableLanguages
                                                .filter(lang => selectedLanguages.includes(lang.id))
                                                .map(lang => <Badge key={lang.id} variant="secondary">{lang.name}</Badge>)
                                        ) : (
                                            "Select languages..."
                                        )}
                                    </div>
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                <Command>
                                    <CommandInput placeholder="Search language..." />
                                    <CommandList>
                                        <CommandEmpty>No language found.</CommandEmpty>
                                        <CommandGroup>
                                            {availableLanguages.map((lang) => (
                                                <CommandItem
                                                    key={lang.id}
                                                    onSelect={() => {
                                                        handleLanguageChange(lang.id);
                                                    }}
                                                >
                                                    <Check className={cn("mr-2 h-4 w-4", selectedLanguages.includes(lang.id) ? "opacity-100" : "opacity-0")} />
                                                    {lang.name}
                                                </CommandItem>
                                            ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                    )}
                </div>
            </div>
            <Button onClick={handleSubmit} disabled={isSubmitting || (activeTab === 'file' && !file) || (activeTab === 'url' && !url)} className="w-full mt-6">
                {isSubmitting ? 'Submitting...' : (activeTab === 'file' ? <><Upload className="mr-2 h-4 w-4" /> Upload & Process</> : <><LinkIcon className="mr-2 h-4 w-4" /> Import & Process</>)}
            </Button>
        </CardContent>
    </Card>
  );
};