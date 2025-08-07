import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";

const testimonials = [
  {
    name: "Content Creator Carl",
    avatar: "CC",
    title: "YouTuber",
    quote: "Global Caption Genie tripled my international viewership. The AI actually gets my jokes, which is more than I can say for some of my friends!",
  },
  {
    name: "Business Owner Betty",
    avatar: "BB",
    title: "Small Business Owner",
    quote: "Compliance with accessibility laws used to be a headache. Now, it's a one-click process. Incredibly efficient and affordable.",
  },
  {
    name: "Agency Manager Alex",
    avatar: "AM",
    title: "Media Agency",
    quote: "Managing subtitles for multiple clients was a logistical nightmare. Genie streamlined our entire workflow. A total game-changer for us.",
  },
  {
    name: "Indie Filmmaker",
    avatar: "IF",
    title: "Director",
    quote: "The nuance preservation is unreal. It captured the specific dialect and tone of my film perfectly for the Spanish subtitles.",
  },
  {
    name: "E-Learning Instructor",
    avatar: "EI",
    title: "Educator",
    quote: "My courses are now accessible to students worldwide. The accuracy is top-notch, which is crucial for technical content.",
  },
];

export const Testimonials = () => {
  return (
    <section id="testimonials" className="py-20 md:py-32 bg-accent/20">
      <div className="container text-center">
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Loved by Creators and Businesses</h2>
        <p className="mt-4 text-lg text-muted-foreground">
          Don't just take our word for it. Here's what our users are saying.
        </p>
      </div>
      <div className="relative mt-12 w-full overflow-hidden">
        <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
          {[...testimonials, ...testimonials].map((testimonial, index) => (
            <Card key={index} className="w-[350px] md:w-[450px] mx-4 flex-shrink-0 bg-card shadow-lg">
              <CardContent className="p-6">
                <blockquote className="text-lg">"{testimonial.quote}"</blockquote>
                <div className="mt-4 flex items-center gap-4">
                  <Avatar>
                    <AvatarImage src={`https://api.dicebear.com/8.x/lorelei/svg?seed=${testimonial.name}`} />
                    <AvatarFallback>{testimonial.avatar}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.title}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-accent/20 to-transparent"></div>
        <div className="pointer-events-none absolute inset-y-0 right-0 w-1/4 bg-gradient-to-l from-accent/20 to-transparent"></div>
      </div>
    </section>
  );
};