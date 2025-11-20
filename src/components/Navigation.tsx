import { useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingCart, User, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import logo from "@/assets/logo.jpg";

const services = [
  "Fat Analysis",
  "Football Training",
  "Full Body Weight",
  "Gym Training",
  "Lactate Test",
  "Nutrition",
  "Performance Diagnostic",
  "Private Training Session",
  "Psychology",
  "Team Training Session",
];

export const Navigation = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartItems] = useState(0);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <img src={logo} alt="Valorform Logo" className="h-12 w-auto" />
            <span className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors">
              Valorform
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <NavigationMenu>
              <NavigationMenuList>
                <NavigationMenuItem>
                  <Link to="/">
                    <NavigationMenuLink className="px-4 py-2 text-foreground hover:text-primary transition-colors">
                      Home
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>
                
                <NavigationMenuItem>
                  <NavigationMenuTrigger className="text-foreground hover:text-primary">
                    What are we doing
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <div className="grid w-[400px] gap-2 p-4">
                      {services.map((service) => (
                        <NavigationMenuLink
                          key={service}
                          className="block px-4 py-2 rounded-md hover:bg-muted transition-colors text-foreground"
                        >
                          {service}
                        </NavigationMenuLink>
                      ))}
                    </div>
                  </NavigationMenuContent>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <Link to="/reviews">
                    <NavigationMenuLink className="px-4 py-2 text-foreground hover:text-primary transition-colors">
                      Review
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <Link to="/view-plans">
                    <NavigationMenuLink className="px-4 py-2 text-foreground hover:text-primary transition-colors">
                      View Plan
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
          </div>

          {/* User Actions */}
          <div className="flex items-center gap-4">
            <Link to="/login">
              <Button variant="ghost" size="icon" className="relative">
                <User className="h-5 w-5" />
                {cartItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                    {cartItems}
                  </span>
                )}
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
                Home
              </Link>
              <div className="px-4 py-2">
                <p className="text-sm font-semibold text-muted-foreground mb-2">What are we doing</p>
                <div className="flex flex-col gap-1 pl-4">
                  {services.map((service) => (
                    <a key={service} href="#" className="py-1 text-sm text-foreground hover:text-primary transition-colors">
                      {service}
                    </a>
                  ))}
                </div>
              </div>
              <Link to="/reviews" className="px-4 py-2 text-foreground hover:bg-muted rounded-md transition-colors">
                Review
              </Link>
              <Link to="/view-plans" className="px-4 py-2 text-foreground hover:bg-muted rounded-md transition-colors">
                View Plan
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};
