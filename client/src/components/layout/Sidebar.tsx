import { Link, useLocation } from "wouter";
import { Gamepad2, Shield, Flame, Target, Box, Swords, Compass } from "lucide-react";
import { clsx } from "clsx";

const GAMES = [
  { id: "", name: "All Servers", icon: Compass },
  { id: "Minecraft", name: "Minecraft", icon: Box },
  { id: "GTA RP", name: "GTA RP", icon: Shield },
  { id: "Rust", name: "Rust", icon: Flame },
  { id: "FiveM", name: "FiveM", icon: Target },
  { id: "CS2", name: "CS2", icon: Swords },
  { id: "Valorant", name: "Valorant", icon: Gamepad2 },
];

export function Sidebar() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const currentGame = searchParams.get("game") || "";

  return (
    <aside className="w-full md:w-64 flex-shrink-0 flex flex-col gap-8">
      <div>
        <h3 className="font-display text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4 px-3">
          Games
        </h3>
        <div className="flex flex-col gap-1">
          {GAMES.map((game) => {
            const isActive = currentGame === game.id && location === "/";
            const Icon = game.icon;
            const href = game.id ? `/?game=${encodeURIComponent(game.id)}` : "/";

            return (
              <Link 
                key={game.name}
                href={href} 
                className={clsx(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group",
                  isActive 
                    ? "bg-primary/10 text-primary font-medium" 
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                )}
              >
                <Icon className={clsx(
                  "w-5 h-5 transition-transform duration-200 group-hover:scale-110",
                  isActive ? "text-primary" : "text-white/40 group-hover:text-white/80"
                )} />
                {game.name}
              </Link>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
