import { Toaster } from "@/components/ui/sonner";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import Layout from "./components/Layout";
import LoginScreen from "./components/LoginScreen";
import ProfileSetup from "./components/ProfileSetup";
import { useActor } from "./hooks/useActor";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import Dashboard from "./pages/Dashboard";
import Inventory from "./pages/Inventory";
import Payments from "./pages/Payments";
import Sales from "./pages/Sales";

export type Page = "dashboard" | "inventory" | "sales" | "payments";

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const { actor, isFetching: actorFetching } = useActor();
  const [currentPage, setCurrentPage] = useState<Page>("dashboard");

  const {
    data: userProfile,
    isLoading: profileLoading,
    isFetched: profileFetched,
  } = useQuery({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  const { data: isAdmin } = useQuery({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !actorFetching,
  });

  const isAuthenticated = !!identity;
  const showProfileSetup =
    isAuthenticated &&
    !actorFetching &&
    profileFetched &&
    !profileLoading &&
    userProfile === null;

  if (isInitializing || (isAuthenticated && actorFetching)) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground text-sm">
            Loading Jena Verity Store...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <LoginScreen />
        <Toaster />
      </>
    );
  }

  if (showProfileSetup) {
    return (
      <>
        <ProfileSetup />
        <Toaster />
      </>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <Dashboard />;
      case "inventory":
        return <Inventory isAdmin={isAdmin ?? false} />;
      case "sales":
        return <Sales isAdmin={isAdmin ?? false} />;
      case "payments":
        return <Payments />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <>
      <Layout
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        userName={userProfile?.name ?? "Admin"}
        isAdmin={isAdmin ?? false}
      >
        {renderPage()}
      </Layout>
      <Toaster />
    </>
  );
}
