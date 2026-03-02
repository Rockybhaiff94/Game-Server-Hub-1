import React, { useState } from "react";
import { Link } from "wouter";
import { Copy, Check, Users, ChevronUp, Gamepad2 } from "lucide-react";
import { type Server } from "@shared/schema";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { useVoteServer } from "@/hooks/use-servers";

// Fallback images
import fallbackBanner from "@assets/screenshot-1772424813983.png";

interface ServerCardProps {
  server: Server;
}

export function ServerCard({ server }: ServerCardProps) {
  const [copied, setCopied] = useState(false);
  const voteMutation = useVoteServer();

  const handleCopy = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(`${server.address}:${server.port}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleVote = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    voteMutation.mutate(server.id);
  };

  const isOnline = server.status === "online";

  return (
    <Link href={`/server/${server.id}`} className="block group">
      <div className="glass-card rounded-2xl overflow-hidden flex flex-col h-full relative">
        
        {/* Glow effect that appears on hover */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary/0 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

        {/* Banner Section */}
        <div className="h-40 w-full relative overflow-hidden bg-muted">
          <img 
            src={server.bannerUrl || fallbackBanner} 
            alt={server.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            onError={(e) => { (e.target as HTMLImageElement).src = fallbackBanner; }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
          
          <div className="absolute top-4 right-4 flex gap-2">
            <Badge variant="glass" className="bg-black/40 backdrop-blur-md border-white/20">
              <Gamepad2 className="w-3 h-3 mr-1" />
              {server.game}
            </Badge>
          </div>

          <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
            <div className="flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                {isOnline && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>}
                <span className={`relative inline-flex rounded-full h-3 w-3 ${isOnline ? 'bg-green-500' : 'bg-red-500'}`}></span>
              </span>
              <span className="text-xs font-medium text-white/90 drop-shadow-md">
                {isOnline ? 'Online' : 'Offline'}
              </span>
            </div>
          </div>
        </div>

        {/* Content Section */}
        <div className="p-5 flex flex-col flex-grow z-10">
          <h3 className="text-xl font-bold text-foreground mb-1 group-hover:text-primary transition-colors line-clamp-1">
            {server.name}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-grow">
            {server.description}
          </p>

          {/* IP Copy Button */}
          <button 
            onClick={handleCopy}
            className="w-full mb-4 flex items-center justify-between px-3 py-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
          >
            <span className="font-mono text-sm text-white/80 truncate">
              {server.address}:{server.port}
            </span>
            {copied ? (
              <Check className="w-4 h-4 text-green-400 shrink-0" />
            ) : (
              <Copy className="w-4 h-4 text-white/50 shrink-0" />
            )}
          </button>

          {/* Footer stats & actions */}
          <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
            <div className="flex items-center gap-4">
              <div className="flex items-center text-sm text-muted-foreground">
                <ChevronUp className="w-4 h-4 text-primary mr-1" />
                <span className="font-semibold text-white/90">{server.votes}</span>
              </div>
            </div>
            <Button 
              size="sm" 
              onClick={handleVote} 
              disabled={voteMutation.isPending}
              className="h-8"
            >
              {voteMutation.isPending ? "Voting..." : "Vote"}
            </Button>
          </div>
        </div>
      </div>
    </Link>
  );
}
