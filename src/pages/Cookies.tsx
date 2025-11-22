import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

const Cookies = () => {
  const { toast } = useToast();

  const handleCookieChoice = (choice: string) => {
    toast({
      title: "Cookie preferences saved",
      description: `You have selected: ${choice}`,
    });
    // Here you would implement actual cookie consent logic
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-12 text-foreground">
            Cookie Policy
          </h1>
          
          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">What Are Cookies?</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Cookies are small text files that are placed on your device when you visit our website. They help us provide you with a better experience by remembering your preferences and understanding how you use our site.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">Types of Cookies We Use</h2>
                  
                  <div className="space-y-4 mt-4">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground mb-2">Necessary Cookies</h3>
                      <p className="text-muted-foreground">
                        These cookies are essential for the website to function properly. They enable basic features like page navigation, access to secure areas, and shopping cart functionality.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-foreground mb-2">Performance Cookies</h3>
                      <p className="text-muted-foreground">
                        These cookies help us understand how visitors interact with our website by collecting anonymous information about pages visited, time spent on pages, and any error messages received.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-foreground mb-2">Functionality Cookies</h3>
                      <p className="text-muted-foreground">
                        These cookies allow our website to remember choices you make (such as language preference) and provide enhanced, personalized features.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-foreground mb-2">Marketing Cookies</h3>
                      <p className="text-muted-foreground">
                        These cookies track your browsing habits to deliver targeted advertising that is relevant to you and your interests.
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">Managing Your Cookie Preferences</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    You can choose your cookie preferences at any time using the options below. Please note that blocking some types of cookies may impact your experience on our website.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-6 text-foreground">Your Cookie Choices</h2>
              <div className="flex flex-col gap-4">
                <Button 
                  size="lg" 
                  className="w-full shadow-accent-glow"
                  onClick={() => handleCookieChoice("Accept All Cookies")}
                >
                  Accept All Cookies
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="w-full"
                  onClick={() => handleCookieChoice("Necessary Cookies Only")}
                >
                  Necessary Cookies Only
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="w-full"
                  onClick={() => handleCookieChoice("Reject All Cookies")}
                >
                  Reject All Cookies
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default Cookies;
