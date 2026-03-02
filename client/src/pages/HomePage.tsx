import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useServers } from "@/hooks/use-servers";
import { ServerCard } from "@/components/ServerCard";
import { AppLayout } from "@/components/layout/AppLayout";
import { Sidebar } from "@/components/layout/Sidebar";
import { Server, Loader2 } from "lucide-react";

export function HomePage() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  
  const search = searchParams.get("search") || undefined;
  const game = searchParams.get("game") || undefined;
  const sortBy = (searchParams.get("sortBy") as 'votes' | 'recent') || undefined;

  const { data: servers, isLoading, error } = useServers({ search, game, sortBy });

  const pageTitle = search 
    ? `Search: ${search}` 
    : game 
      ? `${game} Servers` 
      : "Trending Servers";

  return (
    <AppLayout>
      <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
        <Sidebar />
        
        <div className="flex-1 min-w-0">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-display font-bold text-white mb-2">
              {pageTitle}
            </h1>
            <p className="text-muted-foreground text-lg">
              Find and join the best community servers ranked by players.
            </p>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
              <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
              <p>Fetching servers...</p>
            </div>
          ) : error ? (
            <div className="glass-card p-8 rounded-2xl text-center border-destructive/50">
              <p className="text-destructive font-semibold">Failed to load servers.</p>
              <p className="text-muted-foreground mt-2">Please try again later.</p>
            </div>
          ) : servers?.length === 0 ? (
            <div className="glass-card p-16 rounded-2xl text-center flex flex-col items-center">
              <Server className="w-16 h-16 text-white/20 mb-4" />
              <h3 className="text-2xl font-bold text-white mb-2">No servers found</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                We couldn't find any servers matching your criteria. Try adjusting your filters or be the first to add one!
              </p>
            </div>
          ) : (
            <motion.div 
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, staggerChildren: 0.1 }}
            >
              {servers?.map((server, i) => (
                <motion.div
                  key={server.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                >
                  <ServerCard server={server} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
