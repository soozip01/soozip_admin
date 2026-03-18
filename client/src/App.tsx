import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import AdminLayout from "./components/AdminLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ProductReview from "./pages/ProductReview";
import ProductList from "./pages/ProductList";
import OrderList from "./pages/OrderList";
import Claims from "./pages/Claims";
import MemberList from "./pages/MemberList";
import PartnerList from "./pages/PartnerList";
import NoticeList from "./pages/NoticeList";
import NoticeCreate from "./pages/NoticeCreate";
import Settlement from "./pages/Settlement";
import Banners from "./pages/Banners";
import Settings from "./pages/Settings";
import StylingHome from "./pages/StylingHome";
import DesignerManagement from "./pages/DesignerManagement";
import StylingPackages from "./pages/StylingPackages";
import PackageShare from "./pages/PackageShare";
import { useEffect } from "react";

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/login");
    }
  }, [isAuthenticated, setLocation]);

  if (!isAuthenticated) return null;

  return (
    <AdminLayout>
      <Component />
    </AdminLayout>
  );
}

/** 스타일링 관리 전용 - AdminLayout 없이 독립 렌더링 (모바일 최적화 UI) */
function StylingRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/login");
    }
  }, [isAuthenticated, setLocation]);

  if (!isAuthenticated) return null;

  return <Component />;
}

function Router() {
  const { isAuthenticated } = useAuth();
  const [location, setLocation] = useLocation();

  useEffect(() => {
    if (isAuthenticated && location === "/login") {
      setLocation("/");
    }
  }, [isAuthenticated, location, setLocation]);

  return (
    <Switch>
      {/* 공개 라우트 - 로그인 불필요 */}
      <Route path="/package/:id" component={PackageShare} />
      <Route path="/login" component={Login} />
      {/* 관리자 라우트 */}
      <Route path="/" component={() => <ProtectedRoute component={Dashboard} />} />
      <Route path="/products/review" component={() => <ProtectedRoute component={ProductReview} />} />
      <Route path="/products/list" component={() => <ProtectedRoute component={ProductList} />} />
      <Route path="/orders/list" component={() => <ProtectedRoute component={OrderList} />} />
      <Route path="/orders/claims" component={() => <ProtectedRoute component={Claims} />} />
      <Route path="/members/list" component={() => <ProtectedRoute component={MemberList} />} />
      <Route path="/members/partners" component={() => <ProtectedRoute component={PartnerList} />} />
      <Route path="/notices/list" component={() => <ProtectedRoute component={NoticeList} />} />
      <Route path="/notices/create" component={() => <ProtectedRoute component={NoticeCreate} />} />
      <Route path="/styling/surveys" component={() => <StylingRoute component={StylingHome} />} />
      <Route path="/styling/designer" component={() => <StylingRoute component={DesignerManagement} />} />
      <Route path="/styling/packages" component={() => <StylingRoute component={StylingPackages} />} />
      <Route path="/settlement" component={() => <ProtectedRoute component={Settlement} />} />
      <Route path="/banners" component={() => <ProtectedRoute component={Banners} />} />
      <Route path="/settings" component={() => <ProtectedRoute component={Settings} />} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <AuthProvider>
          <TooltipProvider>
            <Toaster position="top-right" />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
