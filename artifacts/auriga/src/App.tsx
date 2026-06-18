import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import { Dashboard } from "@/pages/dashboard";
import { Failures } from "@/pages/failures";
import { ResearchDebt } from "@/pages/research-debt";
import { Improvements } from "@/pages/improvements";
import { Experiments } from "@/pages/experiments";
import { KnowledgeBase } from "@/pages/knowledge-base";
import { Validations } from "@/pages/validations";
import { Simulations } from "@/pages/simulations";
import { DataRequests } from "@/pages/data-requests";
import { Models } from "@/pages/models";
import { Observations } from "@/pages/observations";
import NotFound from "@/pages/not-found";
import { useEffect } from "react";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/failures" component={Failures} />
        <Route path="/research-debt" component={ResearchDebt} />
        <Route path="/improvements" component={Improvements} />
        <Route path="/experiments" component={Experiments} />
        <Route path="/knowledge-base" component={KnowledgeBase} />
        <Route path="/validations" component={Validations} />
        <Route path="/simulations" component={Simulations} />
        <Route path="/data-requests" component={DataRequests} />
        <Route path="/models" component={Models} />
        <Route path="/observations" component={Observations} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
