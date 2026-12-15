import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar, Clock, TrendingUp, User, FileText, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useUserProfile } from "@/hooks/useUserProfile";
import { SessionBooking } from "@/components/SessionBooking";
import { MyBookings } from "@/components/MyBookings";
import { MyPurchases } from "@/components/MyPurchases";
import { MyPaymentFailures } from "@/components/MyPaymentFailures";
import { CustomerPortalButtons } from "@/components/CustomerPortalButtons";
import { StripePaymentMethodsCheck } from "@/components/StripePaymentMethodsCheck";
import { LastPurchaseReceipt } from "@/components/LastPurchaseReceipt";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const MemberDashboard = () => {
  const { t } = useTranslation();
  const { user, profile, loading } = useUserProfile();
  
  // Mock data - in real app this would come from backend
  const memberData = {
    plan: "Elite Athlete - 3 Pack",
    nextSession: "March 28, 2024 at 10:00 AM",
    sessionsCompleted: 12,
    sessionsTotal: 24,
    memberSince: "January 2024"
  };

  const upcomingSessions = [
    { date: "March 28, 2024", time: "10:00 AM", type: t("dashboard.gymTraining"), coach: "Coach Smith" },
    { date: "March 30, 2024", time: "2:00 PM", type: t("dashboard.nutritionConsultation"), coach: "Coach Johnson" },
    { date: "April 1, 2024", time: "10:00 AM", type: t("dashboard.psychologySession"), coach: "Dr. Brown" },
  ];

  const recentProgress = [
    { metric: t("dashboard.strength"), value: "+15%", trend: "up" },
    { metric: t("dashboard.endurance"), value: "+22%", trend: "up" },
    { metric: t("dashboard.bodyFat"), value: "-3.2%", trend: "down" },
  ];

  const getInitials = () => {
    if (profile?.full_name) {
      return profile.full_name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
    }
    return user?.email?.[0]?.toUpperCase() || "U";
  };

  const displayName = profile?.full_name || user?.email?.split("@")[0] || "Athlete";

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main id="main-content">
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              {t("dashboard.title")}
            </h1>
            <Link to="/settings">
              <Button variant="outline" size="icon" aria-label="Account settings">
                <Settings className="h-5 w-5" />
              </Button>
            </Link>
          </div>

          {/* Welcome Card */}
          <Card className="bg-gradient-to-br from-primary/20 to-card border-primary mb-8">
            <CardContent className="p-8">
              <div className="flex items-center gap-4 mb-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={profile?.avatar_url || undefined} alt={displayName} />
                  <AvatarFallback className="bg-primary/30 text-primary text-xl">
                    {getInitials()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h2 className="text-2xl font-bold text-foreground">{t("dashboard.welcomeBack", { name: displayName })}</h2>
                  <p className="text-muted-foreground">{t("dashboard.memberSince", { date: memberData.memberSince })}</p>
                </div>
              </div>
              <div className="grid md:grid-cols-3 gap-4 mt-6">
                <div className="bg-background/50 p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">{t("dashboard.currentPlan")}</p>
                  <p className="font-bold text-foreground">{memberData.plan}</p>
                </div>
                <div className="bg-background/50 p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">{t("dashboard.nextSession")}</p>
                  <p className="font-bold text-foreground">{memberData.nextSession}</p>
                </div>
                <div className="bg-background/50 p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">{t("dashboard.sessionsProgress")}</p>
                  <p className="font-bold text-foreground">{memberData.sessionsCompleted}/{memberData.sessionsTotal}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="overview" className="w-full mb-8">
            <TabsList>
              <TabsTrigger value="overview">{t("dashboard.tabOverview") || "Overview"}</TabsTrigger>
              <TabsTrigger value="billing">{t("dashboard.tabBilling") || "Billing"}</TabsTrigger>
              <TabsTrigger value="issues">{t("dashboard.tabIssues") || "Payment issues"}</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="mt-6">
              <div className="grid md:grid-cols-2 gap-8">
                <MyPurchases />
                <MyBookings />
              </div>
            </TabsContent>
            <TabsContent value="billing" className="mt-6">
              <div className="grid md:grid-cols-2 gap-8">
                <LastPurchaseReceipt />
                <CustomerPortalButtons />
                <MyPurchases />
                <StripePaymentMethodsCheck />
              </div>
            </TabsContent>
            <TabsContent value="issues" className="mt-6">
              <div className="grid md:grid-cols-2 gap-8">
                <MyPaymentFailures />
              </div>
            </TabsContent>
          </Tabs>

          <div className="grid md:grid-cols-2 gap-8">



            {/* Book New Session */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <Calendar className="h-5 w-5 text-primary" />
                  {t("dashboard.bookNewSessionTitle") || "Book a Session"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  {t("dashboard.bookNewSessionDesc") || "Schedule your next training session with our expert coaches."}
                </p>
                <SessionBooking trigger={
                  <Button className="w-full">
                    {t("dashboard.bookNewSession")}
                  </Button>
                } />
              </CardContent>
            </Card>

            {/* Progress Metrics */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  {t("dashboard.recentProgress")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentProgress.map((item, index) => (
                    <div key={index} className="p-4 bg-background rounded-lg border border-border">
                      <div className="flex justify-between items-center">
                        <span className="text-foreground font-semibold">{item.metric}</span>
                        <span className={`text-2xl font-bold ${
                          item.trend === "up" ? "text-green-500" : "text-primary"
                        }`}>
                          {item.value}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <Button className="w-full mt-4" variant="outline">
                  {t("dashboard.viewFullReport")}
                </Button>
              </CardContent>
            </Card>
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  {t("dashboard.recentProgress")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentProgress.map((item, index) => (
                    <div key={index} className="p-4 bg-background rounded-lg border border-border">
                      <div className="flex justify-between items-center">
                        <span className="text-foreground font-semibold">{item.metric}</span>
                        <span className={`text-2xl font-bold ${
                          item.trend === "up" ? "text-green-500" : "text-primary"
                        }`}>
                          {item.value}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <Button className="w-full mt-4" variant="outline">
                  {t("dashboard.viewFullReport")}
                </Button>
              </CardContent>
            </Card>

            {/* Documents & Resources */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <FileText className="h-5 w-5 text-primary" />
                  {t("dashboard.myDocuments")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button variant="outline" className="w-full justify-start">
                    {t("dashboard.trainingPlanPDF")}
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    {t("dashboard.nutritionGuidelines")}
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    {t("dashboard.progressReports")}
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    {t("dashboard.exerciseLibrary")}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground">{t("dashboard.quickActions")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link to="/checkout">
                  <Button className="w-full">{t("dashboard.upgradePlan")}</Button>
                </Link>
                <Link to="/">
                  <Button variant="outline" className="w-full">{t("dashboard.contactCoach")}</Button>
                </Link>
                <Link to="/view-plans">
                  <Button variant="outline" className="w-full">{t("dashboard.browseServices")}</Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <ScrollToTop />
      </main>
      <Footer />
    </div>
  );
};

export default MemberDashboard;
