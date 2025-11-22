import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";

const Imprint = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-12 text-foreground">
            Imprint
          </h1>
          
          <Card className="bg-card border-border">
            <CardContent className="p-8">
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold mb-3 text-primary">Company Information</h2>
                  <p className="text-muted-foreground mb-2">
                    <strong className="text-foreground">Company Name:</strong> Valorform
                  </p>
                  <p className="text-muted-foreground mb-2">
                    <strong className="text-foreground">Address:</strong> [Your Company Address]
                  </p>
                  <p className="text-muted-foreground mb-2">
                    <strong className="text-foreground">Registration Number:</strong> [Registration Number]
                  </p>
                  <p className="text-muted-foreground mb-2">
                    <strong className="text-foreground">VAT Number:</strong> [VAT Number]
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-3 text-primary">Contact Details</h2>
                  <p className="text-muted-foreground mb-2">
                    <strong className="text-foreground">Email:</strong> contact@valorform.com
                  </p>
                  <p className="text-muted-foreground mb-2">
                    <strong className="text-foreground">Phone:</strong> [Phone Number]
                  </p>
                  <p className="text-muted-foreground mb-2">
                    <strong className="text-foreground">Website:</strong> www.valorform.com
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-3 text-primary">Responsible for Content</h2>
                  <p className="text-muted-foreground">
                    <strong className="text-foreground">Name:</strong> [Responsible Person Name]
                  </p>
                  <p className="text-muted-foreground">
                    <strong className="text-foreground">Position:</strong> [Position/Title]
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-3 text-primary">Dispute Resolution</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    The European Commission provides a platform for online dispute resolution (ODR): 
                    <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline ml-1">
                      https://ec.europa.eu/consumers/odr
                    </a>
                  </p>
                  <p className="text-muted-foreground mt-2 leading-relaxed">
                    We are not willing or obliged to participate in dispute resolution proceedings before a consumer arbitration board.
                  </p>
                </div>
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

export default Imprint;
