import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useActor } from "../hooks/useActor";

export default function ProfileSetup() {
  const { actor } = useActor();
  const qc = useQueryClient();
  const [name, setName] = useState("");

  const { mutate, isPending } = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.saveCallerUserProfile({ name: name.trim() });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["currentUserProfile"] });
      toast.success("Profile saved!");
    },
    onError: () => toast.error("Failed to save profile"),
  });

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-8">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
            <ShoppingBag className="w-7 h-7 text-primary" />
          </div>
        </div>
        <div className="bg-card rounded-2xl border border-border shadow-card p-8">
          <h2 className="text-2xl font-bold text-foreground mb-2 text-center">
            Set Up Your Profile
          </h2>
          <p className="text-muted-foreground text-sm mb-6 text-center">
            Please enter your name to get started.
          </p>
          <div className="space-y-4">
            <div>
              <Label htmlFor="profile-name">Your Name</Label>
              <Input
                id="profile-name"
                data-ocid="profile.input"
                className="mt-1"
                placeholder="e.g. Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && name.trim() && mutate()}
              />
            </div>
            <Button
              data-ocid="profile.submit_button"
              className="w-full"
              onClick={() => mutate()}
              disabled={!name.trim() || isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                </>
              ) : (
                "Continue to Dashboard"
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
