import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateServer } from "@/hooks/use-servers";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { insertServerSchema } from "@shared/schema";
import { Server, Globe, Hash, Image as ImageIcon, AlignLeft, Gamepad2, Info } from "lucide-react";

// Client-side form schema needs to coerce numbers
const formSchema = insertServerSchema.extend({
  port: z.coerce.number().min(1).max(65535, "Invalid port"),
  tags: z.string().transform(str => str.split(',').map(s => s.trim()).filter(Boolean))
});

type FormData = z.infer<typeof formSchema>;

export function SubmitServerPage() {
  const [, setLocation] = useLocation();
  const createMutation = useCreateServer();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      game: "Minecraft",
      status: "online",
      port: 25565
    }
  });

  const onSubmit = async (data: FormData) => {
    try {
      setSubmitError(null);
      const newServer = await createMutation.mutateAsync(data);
      setLocation(`/server/${newServer.id}`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to create server");
    }
  };

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-10 text-center">
          <h1 className="text-4xl md:text-5xl font-display font-black text-white mb-4">
            Add Your Server
          </h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Join thousands of communities on ServerForge. Listing is free, fast, and brings players instantly.
          </p>
        </div>

        <div className="glass-panel p-8 md:p-12 rounded-[2rem] border-t border-primary/20 shadow-[0_0_50px_rgba(124,58,237,0.05)] relative overflow-hidden">
          {/* Decorative background glow */}
          <div className="absolute top-0 right-0 -mt-20 -mr-20 w-64 h-64 bg-primary/20 blur-[100px] rounded-full pointer-events-none" />
          
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 relative z-10">
            
            {submitError && (
              <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-xl text-destructive text-sm flex items-center gap-2">
                <Info className="w-4 h-4" />
                {submitError}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-white flex items-center gap-2">
                  <Server className="w-4 h-4 text-primary" /> Server Name
                </label>
                <Input 
                  {...register("name")} 
                  placeholder="e.g. Hypixel Network" 
                  className={errors.name ? "border-destructive focus-visible:ring-destructive" : ""}
                />
                {errors.name && <p className="text-destructive text-xs mt-1">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-white flex items-center gap-2">
                  <Gamepad2 className="w-4 h-4 text-accent" /> Game
                </label>
                <select 
                  {...register("game")} 
                  className="flex h-12 w-full rounded-xl border border-white/10 bg-background/50 backdrop-blur-sm px-4 py-2 text-sm text-foreground shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary/50"
                >
                  <option value="Minecraft">Minecraft</option>
                  <option value="GTA RP">GTA RP</option>
                  <option value="Rust">Rust</option>
                  <option value="FiveM">FiveM</option>
                  <option value="CS2">CS2</option>
                  <option value="Valorant">Valorant</option>
                </select>
                {errors.game && <p className="text-destructive text-xs mt-1">{errors.game.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="md:col-span-2 space-y-2">
                <label className="text-sm font-semibold text-white flex items-center gap-2">
                  <Globe className="w-4 h-4 text-white/70" /> IP Address / Hostname
                </label>
                <Input 
                  {...register("address")} 
                  placeholder="e.g. play.hypixel.net" 
                />
                {errors.address && <p className="text-destructive text-xs mt-1">{errors.address.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-white flex items-center gap-2">
                  <Hash className="w-4 h-4 text-white/70" /> Port
                </label>
                <Input 
                  type="number"
                  {...register("port")} 
                  placeholder="25565" 
                />
                {errors.port && <p className="text-destructive text-xs mt-1">{errors.port.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-white flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-white/70" /> Banner Image URL (Optional)
              </label>
              <Input 
                {...register("bannerUrl")} 
                placeholder="https://example.com/banner.jpg" 
              />
              <p className="text-xs text-muted-foreground mt-1">Provide a direct link to a high-quality banner image.</p>
              {errors.bannerUrl && <p className="text-destructive text-xs mt-1">{errors.bannerUrl.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-white flex items-center gap-2">
                <AlignLeft className="w-4 h-4 text-white/70" /> Description
              </label>
              <textarea 
                {...register("description")} 
                rows={5}
                placeholder="Describe your server, features, rules, and community..."
                className="flex w-full rounded-xl border border-white/10 bg-background/50 backdrop-blur-sm px-4 py-3 text-sm text-foreground shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary/50 resize-y"
              />
              {errors.description && <p className="text-destructive text-xs mt-1">{errors.description.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-white flex items-center gap-2">
                <Hash className="w-4 h-4 text-white/70" /> Tags
              </label>
              <Input 
                {...register("tags")} 
                placeholder="survival, pvp, economy (comma separated)" 
              />
              {errors.tags && <p className="text-destructive text-xs mt-1">{errors.tags.message}</p>}
            </div>

            <div className="pt-6 border-t border-white/10">
              <Button 
                type="submit" 
                size="lg" 
                className="w-full text-lg shadow-[0_0_30px_rgba(124,58,237,0.3)] hover:shadow-[0_0_40px_rgba(124,58,237,0.5)] h-16 rounded-2xl"
                isLoading={isSubmitting || createMutation.isPending}
              >
                Launch Server on ServerForge
              </Button>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
