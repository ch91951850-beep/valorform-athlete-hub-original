import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Check } from "lucide-react";
import { useState } from "react";
import footballImage from "@/assets/services/football-training.jpg";

const FootballTrainingCategory = () => {
  const { toast } = useToast();
  const [selectedPacks, setSelectedPacks] = useState<string[]>([]);

  const trainingPacks = [
    "Speed",
    "Agility & COD",
    "Conditioning",
    "Power",
    "Skills",
    "Tactics",
    "Game Intelligence",
    "Mobility",
  ];

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    toast({
      title: "Form submitted!",
      description: "We'll get back to you soon.",
    });
  };

  const togglePack = (pack: string) => {
    setSelectedPacks(prev =>
      prev.includes(pack) ? prev.filter(p => p !== pack) : [...prev, pack]
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">
            Football Training
          </h1>
          
          <img 
            src={footballImage} 
            alt="Football Training" 
            className="w-full h-64 object-cover rounded-lg mb-8 shadow-lg"
          />
          
          <Card className="bg-card border-border mb-12">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">What is it?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Football Training is sport-specific programming designed to enhance your performance on the pitch. These are specialized sessions that target the exact physical demands of football—combining speed, agility, power, conditioning, and technical skills.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">Why is it important?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                General fitness isn't enough for football excellence. The sport requires unique combinations of explosive power, rapid direction changes, sustained high-intensity efforts, and technical precision under fatigue. Sport-specific training bridges the gap between being fit and being football-ready.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">What is it for?</h2>
              <p className="text-muted-foreground leading-relaxed">
                This training is for players who want to maximize their on-field performance. Whether you're aiming to increase your speed, improve your endurance, sharpen your skills, or develop tactical intelligence, these programs are designed to make you a more complete and competitive footballer.
              </p>
            </CardContent>
          </Card>

          <h2 className="text-3xl font-bold mb-8 text-center text-foreground">
            Pricing & Training Packs
          </h2>

          <div className="grid md:grid-cols-2 gap-6 mb-12">
            <Card className="bg-card border-border">
              <CardContent className="p-6">
                <h3 className="text-xl font-bold mb-4 text-foreground">Individual Sessions</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">1 Training Session</span>
                    <span className="text-2xl font-bold text-primary">£20</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">1 Evaluation</span>
                    <span className="text-2xl font-bold text-primary">£15</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardContent className="p-6">
                <h3 className="text-xl font-bold mb-4 text-foreground">Monthly Plans</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">1 Month</span>
                    <span className="text-2xl font-bold text-foreground">£80</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">3 Months</span>
                    <span className="text-2xl font-bold text-foreground">£150</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">6 Months</span>
                    <span className="text-2xl font-bold text-foreground">£350</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">12 Months</span>
                    <span className="text-2xl font-bold text-primary">£700</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-card border-border mb-12">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold mb-6 text-foreground">Select Your Training Focus (1-8 Packs)</h3>
              <p className="text-muted-foreground mb-6">Choose which areas you want to focus on:</p>
              <div className="grid md:grid-cols-2 gap-4 mb-6">
                {trainingPacks.map((pack) => (
                  <div
                    key={pack}
                    className="flex items-center space-x-3 p-4 rounded-md border border-border hover:border-primary transition-colors cursor-pointer"
                    onClick={() => togglePack(pack)}
                  >
                    <Checkbox
                      checked={selectedPacks.includes(pack)}
                      onCheckedChange={() => togglePack(pack)}
                    />
                    <label className="cursor-pointer text-foreground">{pack}</label>
                  </div>
                ))}
              </div>
              <p className="text-sm text-muted-foreground">
                Selected: {selectedPacks.length} pack{selectedPacks.length !== 1 ? 's' : ''}
              </p>
            </CardContent>
          </Card>

          <h2 className="text-3xl font-bold mb-8 text-center text-foreground">
            Contact Us - Football Training
          </h2>
          
          <Card className="bg-card border-border">
            <CardContent className="p-8">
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

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default FootballTrainingCategory;
