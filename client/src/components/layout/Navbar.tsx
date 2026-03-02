import { Link, useLocation } from "wouter";
import { Search, Plus, Menu, LogIn, LogOut, User } from "lucide-react";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import logoUrl from "@assets/logo.svg";
import { useAuth } from "@/hooks/use-auth";

export function Navbar() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated, logout } = useAuth();

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const q = formData.get("q") as string;
    if (q) {
      setLocation(`/?search=${encodeURIComponent(q)}`);
    } else {
      setLocation(`/`);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full glass-panel border-b-white/5 border-t-0 border-l-0 border-r-0 rounded-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center gap-8">
            <Link href="/" className="flex items-center gap-3 group">
              <img 
                src={logoUrl} 
                alt="ServerForge Logo" 
                className="w-10 h-10 drop-shadow-[0_0_10px_rgba(124,58,237,0.5)] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3" 
              />
              <span className="font-display font-black text-2xl tracking-wide bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
                Server<span className="text-primary">Forge</span>
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-6">
              <Link href="/" className="text-sm font-medium text-white/70 hover:text-white transition-colors">Browse</Link>
              <Link href="/?sortBy=recent" className="text-sm font-medium text-white/70 hover:text-white transition-colors">New Servers</Link>
            </nav>
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-4">
            <form onSubmit={handleSearch} className="hidden lg:block relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                name="q"
                placeholder="Search servers..." 
                className="pl-10 h-10 rounded-full bg-white/5 border-white/10"
              />
            </form>

            <Button variant="ghost" size="icon" className="lg:hidden text-white/70">
              <Search className="w-5 h-5" />
            </Button>

            {isAuthenticated ? (
              <>
                <Link href="/submit">
                  <Button variant="default" className="rounded-full shadow-primary/20 shadow-lg">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Server
                  </Button>
                </Link>
                <div className="hidden md:flex items-center gap-3 ml-2 border-l border-white/10 pl-4">
                  {user?.profileImageUrl ? (
                    <img src={user.profileImageUrl} alt="Profile" className="w-8 h-8 rounded-full border border-white/20" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/50">
                      <User className="w-4 h-4 text-primary" />
                    </div>
                  )}
                  <Button variant="ghost" size="icon" onClick={() => logout()} title="Logout">
                    <LogOut className="w-4 h-4" />
                  </Button>
                </div>
              </>
            ) : (
              <Button variant="outline" className="rounded-full" onClick={() => window.location.href = '/api/login'}>
                <LogIn className="w-4 h-4 mr-2" />
                Login
              </Button>
            )}

            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="w-6 h-6" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
