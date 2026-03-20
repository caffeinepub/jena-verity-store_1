import { Button } from "@/components/ui/button";
import {
  BarChart3,
  CreditCard,
  Loader2,
  Package,
  ShoppingBag,
} from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginScreen() {
  const { login, loginStatus } = useInternetIdentity();
  const isLoggingIn = loginStatus === "logging-in";

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left panel */}
      <div
        className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12"
        style={{ background: "oklch(0.52 0.195 258)" }}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <ShoppingBag className="w-6 h-6 text-white" />
          </div>
          <span className="text-white font-bold text-xl">
            Jena Verity Store
          </span>
        </div>
        <div>
          <h1 className="text-4xl font-bold text-white leading-tight mb-6">
            Manage your store
            <br />
            with ease
          </h1>
          <div className="space-y-4">
            {[
              { icon: Package, label: "Track inventory in real-time" },
              {
                icon: BarChart3,
                label: "View daily, monthly & yearly earnings",
              },
              { icon: CreditCard, label: "Online & offline payment tracking" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-3">
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4 text-white" />
                </div>
                <span className="text-white/90 text-sm">{label}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="text-white/60 text-sm">
          © {new Date().getFullYear()} Jena Verity Store. All rights reserved.
        </p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
              <ShoppingBag className="w-6 h-6 text-primary" />
            </div>
            <span className="font-bold text-xl text-foreground">
              Jena Verity Store
            </span>
          </div>

          <div className="bg-card rounded-2xl border border-border shadow-card p-8">
            <h2 className="text-2xl font-bold text-foreground mb-2">
              Welcome back
            </h2>
            <p className="text-muted-foreground text-sm mb-8">
              Sign in to manage your store inventory, sales, and earnings.
            </p>

            <Button
              data-ocid="login.primary_button"
              onClick={() => login()}
              disabled={isLoggingIn}
              className="w-full h-11 text-base"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Signing
                  in...
                </>
              ) : (
                "Sign in with Internet Identity"
              )}
            </Button>

            <p className="text-center text-xs text-muted-foreground mt-6">
              Secure authentication powered by Internet Computer
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
