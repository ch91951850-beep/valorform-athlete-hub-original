import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

interface TeamTrainingRequestFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const TeamTrainingRequestForm = ({ open, onOpenChange }: TeamTrainingRequestFormProps) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    currentLevel: "",
    numberOfPlayers: "",
    period: "",
    goals: "",
    components: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Create mailto link
    const subject = encodeURIComponent("Team Training Request");
    const body = encodeURIComponent(
      `Team Training Request\n\n` +
      `Name: ${formData.name}\n` +
      `Email: ${formData.email}\n` +
      `Current Level: ${formData.currentLevel}\n` +
      `Number of Players: ${formData.numberOfPlayers}\n` +
      `Period: ${formData.period}\n` +
      `Goals: ${formData.goals}\n` +
      `Components: ${formData.components}`
    );
    
    window.location.href = `mailto:startupidea2026@gmail.com?subject=${subject}&body=${body}`;
    
    toast({
      title: "Request Sent",
      description: "Your team training request has been submitted. We'll contact you soon!",
    });
    
    onOpenChange(false);
    setFormData({
      name: "",
      email: "",
      currentLevel: "",
      numberOfPlayers: "",
      period: "",
      goals: "",
      components: "",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Team Training Request</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Your name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="your.email@example.com"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="currentLevel">Current Team Level *</Label>
            <Select
              required
              value={formData.currentLevel}
              onValueChange={(value) => setFormData({ ...formData, currentLevel: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select team level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="beginner">Beginner</SelectItem>
                <SelectItem value="intermediate">Intermediate</SelectItem>
                <SelectItem value="advanced">Advanced</SelectItem>
                <SelectItem value="elite">Elite</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="numberOfPlayers">Number of Players *</Label>
            <Input
              id="numberOfPlayers"
              type="number"
              min="1"
              required
              value={formData.numberOfPlayers}
              onChange={(e) => setFormData({ ...formData, numberOfPlayers: e.target.value })}
              placeholder="e.g., 15"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="period">Training Period *</Label>
            <Select
              required
              value={formData.period}
              onValueChange={(value) => setFormData({ ...formData, period: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 Month</SelectItem>
                <SelectItem value="3">3 Months</SelectItem>
                <SelectItem value="6">6 Months</SelectItem>
                <SelectItem value="12">12 Months</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="components">Components to Include *</Label>
            <Textarea
              id="components"
              required
              value={formData.components}
              onChange={(e) => setFormData({ ...formData, components: e.target.value })}
              placeholder="e.g., Football Training, Gym Training, Nutrition, Psychology"
              className="min-h-[80px]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="goals">Training Goals *</Label>
            <Textarea
              id="goals"
              required
              value={formData.goals}
              onChange={(e) => setFormData({ ...formData, goals: e.target.value })}
              placeholder="What do you hope to achieve from the periodized training plan?"
              className="min-h-[100px]"
            />
          </div>

          <div className="flex gap-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              Submit Request
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
