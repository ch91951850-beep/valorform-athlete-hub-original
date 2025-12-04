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

interface ContactFormProps {
  showCategorySelection?: boolean;
}

export const ContactForm = ({ showCategorySelection = false }: ContactFormProps) => {
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    // Prevent links in form fields
    const messageValue = formData.get('message') as string;
    const improvementValue = formData.get('improvement') as string;
    const whyValue = formData.get('why') as string;
    
    const urlPattern = /(https?:\/\/[^\s]+)|(www\.[^\s]+)|([a-zA-Z0-9]+-?[a-zA-Z0-9]+\.(com|org|net|edu|gov|co\.[a-z]{2}))/gi;
    
    if (urlPattern.test(messageValue) || urlPattern.test(improvementValue) || urlPattern.test(whyValue)) {
      toast({
        title: "Error",
        description: "Links are not allowed in the contact form.",
        variant: "destructive",
      });
      return;
    }

    // Build email body
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const category = formData.get('category') as string;
    const language = formData.get('language') as string;
    const trainingType = formData.get('trainingType') as string;
    const currentFrequency = formData.get('currentFrequency') as string;
    const desiredFrequency = formData.get('desiredFrequency') as string;
    const subject = formData.get('subject') as string;

    const emailBody = `
Name: ${name}
Email: ${email}
${category ? `Category: ${category}` : ''}
Language: ${language}
Training Type: ${trainingType}
Current Training Frequency: ${currentFrequency}/week
Desired Training Frequency: ${desiredFrequency}/week

What needs improvement:
${improvementValue}

Why:
${whyValue}

Message:
${messageValue}
    `.trim();

    const mailtoLink = `mailto:startupidea2026@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(emailBody)}`;
    window.location.href = mailtoLink;
    
    toast({
      title: "Form submitted!",
      description: "Your email client should open shortly.",
    });
    e.currentTarget.reset();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Name *</label>
        <Input name="name" required className="bg-background border-border" />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Email *</label>
        <Input name="email" type="email" required className="bg-background border-border" />
      </div>

      {showCategorySelection && (
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">I am interested in *</label>
          <Select name="category" required>
            <SelectTrigger className="bg-background border-border">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="football">Football Training</SelectItem>
              <SelectItem value="fitness">Fitness Enthusiast</SelectItem>
              <SelectItem value="elite">Elite Athlete</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}
      
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Language *</label>
        <Select name="language" required>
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
        <label className="block text-sm font-medium text-foreground mb-2">Training Type *</label>
        <Select name="trainingType" required>
          <SelectTrigger className="bg-background border-border">
            <SelectValue placeholder="Select training type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="personal">Personal Training</SelectItem>
            <SelectItem value="team">Team Training</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Current Training Frequency *</label>
          <Select name="currentFrequency" required>
            <SelectTrigger className="bg-background border-border">
              <SelectValue placeholder="Times/week" />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 14 }, (_, i) => i + 1).map((num) => (
                <SelectItem key={num} value={num.toString()}>
                  {num}/week
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Desired Training Frequency *</label>
          <Select name="desiredFrequency" required>
            <SelectTrigger className="bg-background border-border">
              <SelectValue placeholder="Times/week" />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 14 }, (_, i) => i + 1).map((num) => (
                <SelectItem key={num} value={num.toString()}>
                  {num}/week
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">What do you need to improve? *</label>
        <Textarea 
          name="improvement"
          required 
          className="bg-background border-border min-h-24"
          placeholder="Describe the areas you want to focus on..."
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Why do you want to improve? *</label>
        <Textarea 
          name="why"
          required 
          className="bg-background border-border min-h-24"
          placeholder="Share your motivation and goals..."
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Reason for Contact (Email Subject) *</label>
        <Input 
          name="subject"
          required 
          className="bg-background border-border" 
          placeholder="This will be the email subject" 
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Message *</label>
        <Textarea 
          name="message"
          required 
          className="bg-background border-border min-h-32"
          placeholder="Any additional information..."
        />
      </div>
      
      <Button type="submit" className="w-full shadow-accent-glow" size="lg">
        Submit
      </Button>
    </form>
  );
};
