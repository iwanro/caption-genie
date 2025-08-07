import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export const Features = () => {
  return (
    <section id="features" className="container py-20 md:py-32">
      <div className="grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <img 
            src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=1200&auto=format&fit=crop" 
            alt="A team collaborating on the captioning process, illustrating the workflow." 
            className="rounded-2xl shadow-lg aspect-video object-cover" 
          />
        </div>
        <div>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">How Global Caption Genie Works</h2>
          <p className="mt-4 text-lg text-muted-foreground">
            A simple, powerful process to take your content global.
          </p>
          <Accordion type="single" collapsible className="w-full mt-6">
            <AccordionItem value="item-1">
              <AccordionTrigger>1. Upload Your Video</AccordionTrigger>
              <AccordionContent>
                Drag and drop your video file into our secure uploader. We support all major video formats.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
              <AccordionTrigger>2. Select Languages</AccordionTrigger>
              <AccordionContent>
                Choose from over 15 languages. Select one or many, and our AI will generate subtitles for each.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3">
              <AccordionTrigger>3. Go Global</AccordionTrigger>
              <AccordionContent>
                Download your subtitle files (.srt, .vtt) or push them directly to your connected YouTube or Vimeo account.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    </section>
  );
};