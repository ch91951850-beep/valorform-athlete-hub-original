import { useState } from "react";
import { Link } from "react-router-dom";
import { User, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CartDrawer } from "@/components/CartDrawer";
import { NewsletterPopover } from "@/components/NewsletterPopover";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useTranslation } from "react-i18next";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import logo from "@/assets/logo.jpg";

export const Navigation = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t } = useTranslation();

  const services = [
    { titleKey: "services.fatAnalysis", path: "/services/fat-analysis" },
    { titleKey: "services.footballTraining", path: "/services/football-training" },
    { titleKey: "services.fullBodyWeight", path: "/services/full-body-weight" },
    { titleKey: "services.gymTraining", path: "/services/gym-training" },
    { titleKey: "services.lactateTest", path: "/services/lactate-test" },
    { titleKey: "services.nutrition", path: "/services/nutrition" },
    { titleKey: "services.performanceDiagnostic", path: "/services/performance-diagnostic" },
    { titleKey: "services.psychology", path: "/services/psychology" },
    { titleKey: "services.vo2Max", path: "/services/vo2-max" },
  ];

  const viewPlanOptions = [
    { titleKey: "nav.fitnessEnthusiasts", path: "/categories/normal-people" },
    { titleKey: "nav.eliteAthletes", path: "/categories/elite-athletes" },
    { titleKey: "nav.footballTraining", path: "/categories/football-training" },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <img src={logo} alt="Valorform Logo" className="h-12 w-auto" />
            <span className="text-2xl font-bold text-primary transition-colors">
              Valorform
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <NavigationMenu>
              <NavigationMenuList>
                <NavigationMenuItem>
                  <Link to="/">
                    <NavigationMenuLink className="px-4 py-2 text-primary hover:text-primary/80 transition-colors font-semibold">
                      {t('nav.home')}
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <NavigationMenuLink className="px-4 py-2 text-primary hover:text-primary/80 transition-colors font-semibold cursor-pointer" onClick={() => {
                    const element = document.getElementById('who-are-we');
                    element?.scrollIntoView({ behavior: 'smooth' });
                  }}>
                    {t('nav.whoAreWe')}
                  </NavigationMenuLink>
                </NavigationMenuItem>
                
                <NavigationMenuItem>
                  <NavigationMenuTrigger className="text-primary hover:text-primary/80 font-semibold">
                    <Link to="/what-are-we-doing">{t('nav.whatAreWeDoing')}</Link>
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <div className="grid w-[400px] gap-2 p-4">
                      {services.map((service) => (
                        <Link key={service.titleKey} to={service.path}>
                          <NavigationMenuLink className="block px-4 py-2 rounded-md hover:bg-muted transition-colors text-foreground">
                            {t(service.titleKey)}
                          </NavigationMenuLink>
                        </Link>
                      ))}
                    </div>
                  </NavigationMenuContent>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <Link to="/reviews">
                    <NavigationMenuLink className="px-4 py-2 text-primary hover:text-primary/80 transition-colors font-semibold">
                      {t('nav.caseStudy')}
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <NavigationMenuTrigger className="text-primary hover:text-primary/80 font-semibold">
                    {t('nav.viewPlans')}
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <div className="grid w-[300px] gap-2 p-4">
                      {viewPlanOptions.map((option) => (
                        <Link key={option.titleKey} to={option.path}>
                          <NavigationMenuLink className="block px-4 py-2 rounded-md hover:bg-muted transition-colors text-foreground">
                            {t(option.titleKey)}
                          </NavigationMenuLink>
                        </Link>
                      ))}
                      <Link to="/view-plans">
                        <NavigationMenuLink className="block px-4 py-2 rounded-md hover:bg-muted transition-colors text-muted-foreground border-t border-border mt-2 pt-4">
                          {t('nav.viewAllPlans')}
                        </NavigationMenuLink>
                      </Link>
                    </div>
                  </NavigationMenuContent>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <NewsletterPopover />
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
          </div>

          {/* User Actions */}
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <CartDrawer />
            <Link to="/login">
              <Button variant="ghost" size="icon" className="text-primary hover:text-primary/80">
                <User className="h-5 w-5" />
              </Button>
            </Link>

            {/* Mobile Menu Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border">
            <div className="flex flex-col gap-2">
              <Link to="/" className="px-4 py-2 text-foreground hover:bg-muted rounded-md transition-colors">
                {t('nav.home')}
              </Link>
              <div className="px-4 py-2">
                <Link to="/what-are-we-doing">
                  <p className="text-sm font-semibold text-muted-foreground mb-2 hover:text-primary transition-colors">{t('nav.whatAreWeDoing')}</p>
                </Link>
                <div className="flex flex-col gap-1 pl-4">
                  {services.map((service) => (
                    <Link key={service.titleKey} to={service.path} className="py-1 text-sm text-foreground hover:text-primary transition-colors">
                      {t(service.titleKey)}
                    </Link>
                  ))}
                </div>
              </div>
              <Link to="/reviews" className="px-4 py-2 text-foreground hover:bg-muted rounded-md transition-colors">
                {t('nav.caseStudy')}
              </Link>
              <div className="px-4 py-2">
                <p className="text-sm font-semibold text-muted-foreground mb-2">{t('nav.viewPlans')}</p>
                <div className="flex flex-col gap-1 pl-4">
                  {viewPlanOptions.map((option) => (
                    <Link key={option.titleKey} to={option.path} className="py-1 text-sm text-foreground hover:text-primary transition-colors">
                      {t(option.titleKey)}
                    </Link>
                  ))}
                  <Link to="/view-plans" className="py-1 text-sm text-muted-foreground border-t border-border mt-2 pt-2">
                    {t('nav.viewAllPlans')}
                  </Link>
                </div>
              </div>
              <div className="px-4 py-2 border-t border-border">
                <NewsletterPopover />
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};
