import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const EliteAthletesCategory = () => {
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    toast({
      title: "Form submitted!",
      description: "We'll get back to you soon.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">
            Elite Athletes
          </h1>
          
          <Card className="bg-card border-border mb-12">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">Who are you?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                You're an athlete who is 100% committed to reaching your highest potential. Performance isn't just important to you—it's everything. You're willing to make significant sacrifices, dedicate the necessary time, and follow detailed programs because you understand that excellence requires total commitment. You're not satisfied with being good; you want to be the best version of yourself possible.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">What this means</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Our elite programs demand maximum effort and provide maximum support. We leave no stone unturned—comprehensive diagnostics, precise training programming, detailed nutrition plans, psychological coaching, and constant monitoring. Every variable is optimized, every detail matters. This is for athletes who want complete, professional-level support.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">Your benefits</h2>
              <p className="text-muted-foreground leading-relaxed">
                You'll have access to the same level of sports science and coaching that professional athletes receive. We'll push you to new levels, track every metric, and continually refine your program based on data and results. This is where commitment meets expertise to produce exceptional performance.
              </p>
            </CardContent>
          </Card>

          <h2 className="text-3xl font-bold mb-8 text-center text-foreground">
            Contact Us
          </h2>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Fitness Enthusiast Contact Form */}
            <Card className="bg-card border-border">
              <CardContent className="p-8">
                <h3 className="text-2xl font-bold mb-6 text-primary">Fitness Enthusiast</h3>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Name</label>
                    <Input required className="bg-background border-border" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Email</label>
                    <Input type="email" required className="bg-background border-border" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Language</label>
                    <Select>
                      <SelectTrigger className="bg-background border-border">
                        <SelectValue placeholder="Select language" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="english">English</SelectItem>
                        <SelectItem value="german">German</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Training Type</label>
                    <Select>
                      <SelectTrigger className="bg-background border-border">
                        <SelectValue placeholder="Select training type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="personal">Personal Training</SelectItem>
                        <SelectItem value="team">Team Training</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Reason for Contact</label>
                    <Input required className="bg-background border-border" placeholder="This will be the email subject" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Message</label>
                    <Textarea required className="bg-background border-border min-h-32" />
                  </div>
                  <Button type="submit" className="w-full shadow-accent-glow" size="lg">
                    Submit
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Elite Athlete Contact Form */}
            <Card className="bg-card border-border">
              <CardContent className="p-8">
                <h3 className="text-2xl font-bold mb-6 text-primary">Elite Athlete</h3>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Name</label>
                    <Input required className="bg-background border-border" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Email</label>
                    <Input type="email" required className="bg-background border-border" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Language</label>
                    <Select>
                      <SelectTrigger className="bg-background border-border">
                        <SelectValue placeholder="Select language" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="english">English</SelectItem>
                        <SelectItem value="german">German</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Training Type</label>
                    <Select>
                      <SelectTrigger className="bg-background border-border">
                        <SelectValue placeholder="Select training type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="personal">Personal Training</SelectItem>
                        <SelectItem value="team">Team Training</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Reason for Contact</label>
                    <Input required className="bg-background border-border" placeholder="This will be the email subject" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Message</label>
                    <Textarea required className="bg-background border-border min-h-32" />
                  </div>
                  <Button type="submit" className="w-full shadow-accent-glow" size="lg">
                    Submit
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default EliteAthletesCategory;
