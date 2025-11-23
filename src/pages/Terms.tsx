import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";

const Terms = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-12 text-foreground">
            Terms and Conditions
          </h1>
          
          <Card className="bg-card border-border">
            <CardContent className="p-8">
              <div className="space-y-8">
                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">1. Acceptance of Terms</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    By accessing and using Valorform's services, you accept and agree to be bound by the terms and provisions of this agreement.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">2. Training Services</h2>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    Our training programs are designed to improve athletic performance and fitness levels. All programs are personalized based on scientific assessment and individual needs.
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    Participants must complete a health questionnaire before starting any training program. Medical clearance may be required in certain circumstances.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">3. Payment Terms</h2>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    All payments must be made in advance through our accepted payment methods: Credit Card, Debit Card, Wise, Revolut, Bank Transfer, Google Pay, or Apple Pay.
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    Monthly subscriptions are non-refundable. Unused sessions within a billing period do not carry over to the next period.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">4. Cancellation Policy</h2>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    Individual sessions must be cancelled at least 24 hours in advance to avoid charges. Monthly plans require 30 days notice for cancellation.
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    If an athlete arrives more than 10 minutes late for practice, the session will be cancelled. Any lateness will result in the late minutes being deducted from the session time.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">5. Liability Waiver</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Participants acknowledge that physical training involves inherent risks. Valorform and its trainers are not liable for injuries that may occur during training sessions, provided that proper safety protocols have been followed.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">6. Data Protection</h2>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    We collect and process personal data in accordance with GDPR and applicable data protection laws. Your data is used solely for:
                  </p>
                  <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                    <li>Providing and improving our training services</li>
                    <li>Communicating about your training program</li>
                    <li>Processing payments and managing subscriptions</li>
                    <li>Sending important service updates and notifications</li>
                  </ul>
                  <p className="text-muted-foreground leading-relaxed mt-3">
                    Your personal data is stored securely and never shared with third parties without your explicit consent, except as required by law.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">7. Your Rights</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    You have the right to access, correct, or delete your personal data at any time. You may also request data portability or withdraw consent for data processing. Contact us at contact@valorform.com to exercise these rights.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">8. Intellectual Property</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    All training programs, materials, and content provided by Valorform are protected by copyright and may not be reproduced or distributed without written permission.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">9. Changes to Terms</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    We reserve the right to modify these terms at any time. Users will be notified of significant changes via email. Continued use of our services after changes constitutes acceptance of the new terms.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">10. Contact</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    For questions about these terms, please contact us at contact@valorform.com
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

export default Terms;
