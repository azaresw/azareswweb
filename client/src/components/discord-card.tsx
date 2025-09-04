import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Eye, 
  Heart, 
  Share, 
  Code, 
  Bot, 
  MessageSquare, 
  Github, 
  Mail, 
  Globe 
} from "lucide-react";

interface DiscordUser {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  status: string;
}

interface DiscordCardProps {
  user?: DiscordUser;
}

export function DiscordCard({ user }: DiscordCardProps) {
  const displayName = user?.displayName || "Azaresw";
  const username = user?.username || "azaresw";
  const avatar = user?.avatar;

  return (
    <Card className="glassmorphic border-border/50 w-full max-w-md mx-auto">
      <CardContent className="p-8">
        <div className="flex items-center justify-between mb-6 text-sm text-muted-foreground">
          <div className="flex items-center space-x-4">
            <span className="flex items-center space-x-1">
              <Eye className="w-4 h-4" />
              <span>1,247</span>
            </span>
            <span className="flex items-center space-x-1">
              <Heart className="w-4 h-4" />
              <span>0</span>
            </span>
            <span className="flex items-center space-x-1">
              <Share className="w-4 h-4" />
              <span>0</span>
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <Code className="w-4 h-4" />
            <Bot className="w-4 h-4" />
            <MessageSquare className="w-4 h-4" />
          </div>
        </div>

        {/* Avatar */}
        <Avatar className="w-24 h-24 mx-auto mb-4 ring-4 ring-primary/30 shadow-xl shadow-primary/25">
          <AvatarImage src={avatar} alt={displayName} />
          <AvatarFallback className="text-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground">
            {displayName.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>

        <h2 className="text-2xl font-bold gradient-text mb-2 text-center">
          {displayName}.js
        </h2>
        <p className="text-muted-foreground text-sm text-center mb-6">
          Discord Bot Developer
        </p>

        {/* Social Links */}
        <div className="flex justify-center space-x-4">
          <Button
            data-testid="social-discord"
            size="sm"
            variant="ghost"
            className="w-10 h-10 p-0 bg-primary/20 hover:bg-primary/30 rounded-full"
          >
            <MessageSquare className="w-4 h-4 text-primary" />
          </Button>
          <Button
            data-testid="social-github"
            size="sm"
            variant="ghost"
            className="w-10 h-10 p-0 bg-secondary/20 hover:bg-secondary/30 rounded-full"
            asChild
          >
            <a href="https://github.com/azaresw" target="_blank" rel="noopener noreferrer">
              <Github className="w-4 h-4 text-accent" />
            </a>
          </Button>
          <Button
            data-testid="social-email"
            size="sm"
            variant="ghost"
            className="w-10 h-10 p-0 bg-accent/20 hover:bg-accent/30 rounded-full"
            asChild
          >
            <a href="mailto:contact@azaresw.dev">
              <Mail className="w-4 h-4 text-accent" />
            </a>
          </Button>
          <Button
            data-testid="social-website"
            size="sm"
            variant="ghost"
            className="w-10 h-10 p-0 bg-primary/20 hover:bg-primary/30 rounded-full"
          >
            <Globe className="w-4 h-4 text-primary" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
