// @ts-nocheck
import { serve } from "https://deno.land/std@0.190.0/http/server.ts"
import { createClient, SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface RequestBody {
  videoId: string;
  sourceLanguage?: string;
  languages?: string[];
}

interface SubtitleLine {
  start: string;
  end: string;
  text: string;
}

const mockText: Record<string, string[]> = {
  'en': ["Hello and welcome to our video!", "This is a demonstration of Global Caption Genie.", "The subtitles are generated automatically."],
  'ro': ["Bună ziua și bun venit la videoclipul nostru!", "Aceasta este o demonstrație a Global Caption Genie.", "Subtitrările sunt generate automat."],
  'es': ["¡Hola y bienvenido a nuestro video!", "Esta es una demostración de Global Caption Genie.", "Los subtítulos se generan automáticamente."],
  'fr': ["Bonjour et bienvenue dans notre vidéo!", "Ceci est une démonstration de Global Caption Genie.", "Les sous-titres sont générés automatiquement."],
  'de': ["Hallo und willkommen zu unserem Video!", "Dies ist eine Demonstration von Global Caption Genie.", "Die Untertitel werden automatisch generiert."],
  'default': ["(Text for this language is not available)", "This is a demonstration.", "Subtitles are generated automatically."]
};

const getYouTubeVideoId = (url: string): string | null => {
    if (!url) return null;
    try {
        const urlObj = new URL(url);
        if (urlObj.hostname === 'youtu.be') {
            return urlObj.pathname.slice(1);
        }
        if (urlObj.hostname.includes('youtube.com')) {
            const videoId = urlObj.searchParams.get('v');
            if (videoId) return videoId;
        }
        return null;
    } catch (e) {
        console.error("Could not parse YouTube URL:", e);
        return null;
    }
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const { videoId, sourceLanguage = 'auto', languages = ['en'] }: RequestBody = await req.json()
    if (!videoId) {
      throw new Error("`videoId` is missing from the request body.")
    }

    const supabaseAdmin: SupabaseClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    await new Promise(resolve => setTimeout(resolve, 5000));

    const { data: videoData, error: videoError } = await supabaseAdmin
      .from('videos')
      .select('user_id, source_type, source_url')
      .eq('id', videoId)
      .single();

    if (videoError) throw videoError;
    if (!videoData) throw new Error('Video not found, could not get user_id.');

    for (const lang of languages) {
      const textLines = mockText[lang] || mockText['default'];
      const dummySubtitles: SubtitleLine[] = [
        { start: "00:00:01.000", end: "00:00:03.500", text: textLines[0] },
        { start: "00:00:04.000", end: "00:00:06.000", text: textLines[1] },
        { start: "00:00:06.500", end: "00:00:09.000", text: textLines[2] }
      ];

      const { error: subtitleError } = await supabaseAdmin
        .from('subtitles')
        .insert({
          video_id: videoId,
          user_id: videoData.user_id,
          language: lang,
          content: dummySubtitles
        });

      if (subtitleError) {
        console.error(`Error inserting subtitles for language ${lang}:`, subtitleError);
      }
    }

    const updatePayload: { status: string; thumbnail_url?: string | null; source_type?: string } = { 
        status: 'completed'
    };

    if (videoData.source_type === 'url' && videoData.source_url) {
        const youtubeId = getYouTubeVideoId(videoData.source_url);
        if (youtubeId) {
            updatePayload.thumbnail_url = `https://img.youtube.com/vi/${youtubeId}/mqdefault.jpg`;
            updatePayload.source_type = 'youtube';
        }
    }

    const { error: updateError } = await supabaseAdmin
      .from('videos')
      .update(updatePayload)
      .eq('id', videoId)

    if (updateError) throw updateError;

    return new Response(JSON.stringify({ message: `Video ${videoId} processed successfully.` }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})