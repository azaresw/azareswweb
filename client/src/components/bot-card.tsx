import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight } from "lucide-react";

interface DiscordBot {
  id: string;
  name: string;
  description: string;
  icon: string;
  status: string;
  serverCount: number;
  category: string;
  inviteUrl?: string;
  websiteUrl?: string;
  monitoringUrl?: string; // Added monitoringUrl
  uptime?: number; // Added uptime
}

interface BotCardProps {
  bot: DiscordBot;
}

const categoryColors = {
  moderation: "from-green-500 to-emerald-600",
  music: "from-purple-500 to-pink-600",
  gaming: "from-blue-500 to-cyan-600",
  utility: "from-orange-500 to-red-600",
  ai: "from-teal-500 to-green-600",
};

const statusColors = {
  online: "bg-green-500",
  offline: "bg-red-500",
  beta: "bg-yellow-500",
};

const statusLabels = {
  online: "Online",
  offline: "Offline",
  beta: "Beta",
};

export function BotCard({ bot }: BotCardProps) {
  const gradientClass = categoryColors[bot.category as keyof typeof categoryColors] || categoryColors.utility;
  const statusColor = statusColors[bot.status as keyof typeof statusColors] || statusColors.online;
  const statusLabel = statusLabels[bot.status as keyof typeof statusLabels] || "Online";

  const handleInvite = () => {
    if (bot.inviteUrl) {
      window.open(bot.inviteUrl, '_blank');
    }
  };

  return (
    <Card className="glassmorphic border-border/50 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 group">
      <CardContent className="p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className={`w-12 h-12 bg-gradient-to-br ${gradientClass} rounded-xl flex items-center justify-center`}>
            <i className={`${bot.icon} text-white text-lg`}></i>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">{bot.name}</h3>
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 ${statusColor} rounded-full`}></div>
              <span className={`text-sm ${bot.status === 'online' ? 'text-green-400' : bot.status === 'beta' ? 'text-yellow-400' : 'text-red-400'}`}>
                {statusLabel}
              </span>
            </div>
          </div>
        </div>

        <p className="text-muted-foreground text-sm mb-4 leading-relaxed">
          {bot.description}
        </p>

        <div className="flex items-center justify-between text-sm">
          <div className="text-muted-foreground">
            <span data-testid={`bot-server-count-${bot.id}`}>
              {bot.serverCount.toLocaleString()}
            </span> servers
          </div>
          <Button
            data-testid={`button-invite-${bot.id}`}
            size="sm"
            variant="ghost"
            onClick={handleInvite}
            className="text-primary hover:text-accent transition-colors group-hover:translate-x-1 transform duration-200 p-0"
          >
            <span>{bot.status === 'beta' ? 'Join Beta' : 'Invite Bot'}</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </CardContent>
      {/* Conditionally render bot status if monitoringUrl is present */}
      {bot.monitoringUrl && (
        <CardContent className="p-6 pt-0">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2">
              <Badge
                variant={bot.status === 'online' ? 'default' : 'secondary'}
                className={bot.status === 'online' ? 'bg-green-500 hover:bg-green-600' : ''}
              >
                {bot.status === 'online' ? '🟢 Online' : '🔴 Offline'}
              </Badge>
              {bot.monitoringUrl && bot.uptime !== undefined && (
                <Badge variant="outline" className="text-xs">
                  {bot.uptime.toFixed(1)}% uptime
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
}