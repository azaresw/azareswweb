import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { 
  Home, 
  User, 
  Bot, 
  BarChart3, 
  Mail, 
  Github, 
  MessageSquare, 
  ExternalLink 
} from "lucide-react";

interface DiscordUser {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  status: string;
}

export function Sidebar() {
  const { data: discordUser } = useQuery<DiscordUser>({
    queryKey: ["/api/discord/user"],
  });

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="fixed inset-y-0 left-0 z-50 w-64 sidebar-glassmorphic">
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className="flex items-center space-x-3 p-6 border-b border-border">
          <Avatar className="w-10 h-10 ring-2 ring-primary">
            <AvatarImage 
              src={discordUser?.avatar} 
              alt={discordUser?.displayName || "Azaresw"} 
            />
            <AvatarFallback>AZ</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-lg font-bold text-foreground">
              {discordUser?.displayName || "Azaresw"}
            </h2>
            <div className="flex items-center space-x-2">
              <span className="text-xs text-muted-foreground">Dev Mode: </span>
              <span className="text-xs text-destructive">Off</span>
              <span className="text-xs">🏴‍☠️ Off</span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          <Button
            data-testid="nav-dashboard"
            variant="ghost"
            className="w-full justify-start text-primary bg-primary/10 border border-primary/20"
            onClick={() => scrollToSection('hero')}
          >
            <Home className="w-4 h-4 mr-3" />
            Dashboard
          </Button>
          
          <Button
            data-testid="nav-about"
            variant="ghost"
            className="w-full justify-start text-muted-foreground hover:text-foreground hover:bg-muted/50"
            onClick={() => scrollToSection('about')}
          >
            <User className="w-4 h-4 mr-3" />
            About Me
          </Button>
          
          <Button
            data-testid="nav-projects"
            variant="ghost"
            className="w-full justify-start text-muted-foreground hover:text-foreground hover:bg-muted/50"
            onClick={() => scrollToSection('projects')}
          >
            <Bot className="w-4 h-4 mr-3" />
            Discord Bots
          </Button>
          
          <Button
            data-testid="nav-stats"
            variant="ghost"
            className="w-full justify-start text-muted-foreground hover:text-foreground hover:bg-muted/50"
            onClick={() => scrollToSection('stats')}
          >
            <BarChart3 className="w-4 h-4 mr-3" />
            Bot Stats
          </Button>
          
          <Button
            data-testid="nav-contact"
            variant="ghost"
            className="w-full justify-start text-muted-foreground hover:text-foreground hover:bg-muted/50"
            onClick={() => scrollToSection('contact')}
          >
            <Mail className="w-4 h-4 mr-3" />
            Contact
          </Button>

          <div className="pt-4 border-t border-border">
            <h3 className="px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
              External
            </h3>
            <Button
              data-testid="nav-github"
              variant="ghost"
              className="w-full justify-start text-muted-foreground hover:text-foreground hover:bg-muted/50"
              asChild
            >
              <a href="https://github.com/azaresw" target="_blank" rel="noopener noreferrer">
                <Github className="w-4 h-4 mr-3" />
                GitHub
                <ExternalLink className="w-3 h-3 ml-auto" />
              </a>
            </Button>
          </div>
        </nav>

        {/* Join Discord Button */}
        <div className="p-4 border-t border-border">
          <Button 
            data-testid="button-join-discord"
            className="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground hover:shadow-lg hover:shadow-primary/25 transition-all duration-200"
            asChild
          >
            <a href="#" target="_blank" rel="noopener noreferrer">
              <MessageSquare className="w-4 h-4 mr-2" />
              Join Discord
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}
