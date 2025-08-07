import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Save, Download } from 'lucide-react';

type SubtitleLine = {
  start: string;
  end: string;
  text: string;
};

interface SubtitleEditorProps {
  initialContent: SubtitleLine[];
  onSave: (newContent: SubtitleLine[]) => Promise<void>;
  language: string;
  videoFileName?: string;
}

export const SubtitleEditor = ({ initialContent, onSave, language, videoFileName }: SubtitleEditorProps) => {
  const [content, setContent] = useState<SubtitleLine[]>(initialContent);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setContent(initialContent);
  }, [initialContent]);

  const handleTextChange = (index: number, newText: string) => {
    const updatedContent = [...content];
    updatedContent[index].text = newText;
    setContent(updatedContent);
  };

  const handleSaveChanges = async () => {
    setIsSaving(true);
    await onSave(content);
    setIsSaving(false);
  };

  const formatSrtTime = (time: string) => time.replace('.', ',');

  const handleDownloadSrt = () => {
    const srtContent = content.map((line, i) => `${i + 1}\n${formatSrtTime(line.start)} --> ${formatSrtTime(line.end)}\n${line.text}\n`).join('\n');
    const blob = new Blob([srtContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${videoFileName || 'subtitles'}_${language}.srt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center gap-2">
            <div>
                <CardTitle>Editor ({language.toUpperCase()})</CardTitle>
                <CardDescription>Refine the generated text.</CardDescription>
            </div>
            <div className="flex gap-2 flex-shrink-0">
                <Button variant="outline" size="icon" onClick={handleDownloadSrt} title="Download .srt file"><Download className="w-4 h-4" /></Button>
                <Button onClick={handleSaveChanges} disabled={isSaving} size="icon" title="Save changes"><Save className="w-4 h-4" /></Button>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-4">
          {content.map((line, index) => (
            <div key={index} className="grid grid-cols-[1fr_auto_1fr_5fr] gap-2 items-center">
              <Input readOnly value={line.start} className="font-mono text-xs text-muted-foreground" />
              <span className="text-muted-foreground">-</span>
              <Input readOnly value={line.end} className="font-mono text-xs text-muted-foreground" />
              <Textarea
                value={line.text}
                onChange={(e) => handleTextChange(index, e.target.value)}
                className="w-full"
                rows={2}
              />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};