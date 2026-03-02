import { useRoute } from "wouter";
import { useServer, useVoteServer } from "@/hooks/use-servers";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Loader2, Copy, Check, ChevronUp, Users, Calendar, Server as ServerIcon, Globe, Tag } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";

import fallbackBanner from "@assets/ogImage.jpg";

export function ServerDetailsPage() {
  const [, params] = useRoute("/server/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;
  
  const { data: server, isLoading, error } = useServer(id);
  const voteMutation = useVoteServer();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!server) return;
    navigator.clipboard.writeText(`${server.address}:${server.port}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  if (error || !server) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <h2 className="text-2xl font-bold text-white mb-2">Server not found</h2>
          <p className="text-muted-foreground">The server you're looking for doesn't exist or has been removed.</p>
        </div>
      </AppLayout>
    );
  }

  const isOnline = server.status === "online";

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto">
        {/* Hero Banner Section */}
        <div className="relative h-64 md:h-96 rounded-3xl overflow-hidden mb-8 group">
          <img 
            src={server.bannerUrl || fallbackBanner} 
            alt={server.name}
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
            onError={(e) => { (e.target as HTMLImageElement).src = fallbackBanner; }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
          
          <div className="absolute bottom-0 left-0 w-full p-6 md:p-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <Badge variant="accent" className="px-3 py-1 text-sm bg-accent/20 border-accent/40 backdrop-blur-md">
                  {server.game}
                </Badge>
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-sm">
                  <span className="relative flex h-2.5 w-2.5">
                    {isOnline && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>}
                    <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isOnline ? 'bg-green-500' : 'bg-red-500'}`}></span>
                  </span>
                  <span className="text-white/90">{isOnline ? 'Online' : 'Offline'}</span>
                </div>
              </div>
              <h1 className="text-4xl md:text-6xl font-display font-black text-white text-glow mb-2">
                {server.name}
              </h1>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                variant="glass" 
                size="lg"
                onClick={handleCopy}
                className="font-mono gap-3"
              >
                {copied ? <Check className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5 text-white/70" />}
                {server.address}:{server.port}
              </Button>
              
              <Button 
                size="lg" 
                className="gap-2 bg-primary hover:bg-primary/90 shadow-[0_0_20px_rgba(124,58,237,0.4)]"
                onClick={() => voteMutation.mutate(server.id)}
                disabled={voteMutation.isPending}
              >
                <ChevronUp className="w-5 h-5" />
                {voteMutation.isPending ? "Voting..." : `Vote (${server.votes})`}
              </Button>
            </div>
          </div>
        </div>

        {/* Content Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 space-y-8">
            <section className="glass-panel p-8 rounded-3xl">
              <h2 className="text-2xl font-display font-bold mb-4 flex items-center gap-2">
                <ServerIcon className="w-6 h-6 text-primary" />
                About Server
              </h2>
              <div className="prose prose-invert max-w-none text-muted-foreground/90 whitespace-pre-wrap leading-relaxed">
                {server.description}
              </div>
            </section>
            
            {server.tags && server.tags.length > 0 && (
              <section className="glass-panel p-8 rounded-3xl">
                <h2 className="text-xl font-display font-bold mb-4 flex items-center gap-2">
                  <Tag className="w-5 h-5 text-accent" />
                  Tags
                </h2>
                <div className="flex flex-wrap gap-2">
                  {server.tags.map(tag => (
                    <Badge key={tag} variant="outline" className="px-3 py-1 bg-white/5 border-white/10 text-sm">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </section>
            )}
          </div>

          <div className="space-y-6">
            <div className="glass-panel p-6 rounded-3xl space-y-6">
              <h3 className="font-display text-lg font-bold border-b border-white/10 pb-4">
                Server Info
              </h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <Globe className="w-4 h-4" /> IP Address
                  </span>
                  <span className="font-mono text-sm font-medium text-white">{server.address}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <ServerIcon className="w-4 h-4" /> Port
                  </span>
                  <span className="font-mono text-sm font-medium text-white">{server.port}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <Calendar className="w-4 h-4" /> Added
                  </span>
                  <span className="text-sm font-medium text-white">
                    {server.createdAt ? format(new Date(server.createdAt), 'MMM d, yyyy') : 'Unknown'}
                  </span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </AppLayout>
  );
}
