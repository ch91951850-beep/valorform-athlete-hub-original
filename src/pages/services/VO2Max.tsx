import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import { Activity, TrendingUp, Target, BarChart3 } from "lucide-react";
import vo2MaxImage from "@/assets/services/vo2-max.jpg";
import { useTranslation } from "react-i18next";
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";

const VO2Max = () => {
  const { t } = useTranslation();
  const { addItem } = useCart();
  const { toast } = useToast();
  const { formatPrice } = useCurrencyFormat();

  const handleAddToCart = () => {
    addItem({
      id: "vo2max-test-single",
      name: t("services.vo2Max"),
      price: "£100",
      duration: "Single Session",
      category: "service",
      quantity: 1,
      priceId: "price_1THgvtCG0ladOQmH439cQNmB",
    });
    toast({
      title: t("common.addedToCart"),
      description: `${t("services.vo2Max")} ${t("common.hasBeenAdded")}`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <Activity className="h-12 w-12 text-primary" />
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              {t("services.vo2Max")}
            </h1>
          </div>
          
          <img 
            src={vo2MaxImage} 
            alt={t("services.vo2Max")} 
            className="w-full h-64 object-cover rounded-lg mb-8 shadow-lg"
          />
          
          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8 space-y-8">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-primary/10 p-2 rounded-lg">
                    <Target className="h-6 w-6 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground">{t("servicePages.whatItIs")}</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  {t("whatWeDo.vo2Max.description")}
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-bold text-foreground">{t("servicePages.benefitsInSport")}</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  {t("servicePages.vo2Benefits")}
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-primary/10 p-2 rounded-lg">
                    <BarChart3 className="h-6 w-6 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground">{t("servicePages.performanceImpact")}</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  {t("servicePages.vo2Impact")}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-primary/50 border-2 mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-6 text-foreground">{t("servicePages.pricing")}</h2>
              
              <div className="bg-background/50 rounded-lg p-6 mb-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-semibold text-foreground mb-1">{t("services.vo2Max")}</h3>
                    <p className="text-muted-foreground">{t("whatWeDo.vo2Max.description")}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-4xl font-bold text-primary">{formatPrice(149)}</p>
                    <p className="text-sm text-muted-foreground">{t("servicePages.perTest")}</p>
                  </div>
                </div>
              </div>

              <div className="bg-primary/5 rounded-lg p-6 mb-6 border border-primary/20">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-semibold text-foreground mb-1">{t("servicePages.lactateVo2Combo")}</h3>
                    <p className="text-muted-foreground">{t("servicePages.comboDescription")}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground line-through">{formatPrice(278)}</p>
                    <p className="text-4xl font-bold text-primary">{formatPrice(229)}</p>
                    <p className="text-sm text-primary font-semibold">{t("servicePages.saveAmount", { amount: formatPrice(49) })}</p>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <Button 
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  size="lg"
                  onClick={handleAddToCart}
                >
                  {t("servicePages.addToCart")}
                </Button>
                <Button 
                  className="w-full"
                  size="lg"
                  variant="outline"
                  onClick={() => {
                    addItem({
                      id: "lactate-vo2max-combo",
                      name: t("servicePages.lactateVo2Combo"),
                      price: "£150",
                      duration: "Single Session",
                      category: "service",
                      quantity: 1,
                      priceId: "price_1THgwJCG0ladOQmHY9NxICjm",
                    });
                    toast({
                      title: t("common.addedToCart"),
                      description: `${t("servicePages.lactateVo2Combo")} ${t("common.hasBeenAdded")}`,
                    });
                  }}
                >
                  {t("servicePages.addComboToCart")}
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

export default VO2Max;
