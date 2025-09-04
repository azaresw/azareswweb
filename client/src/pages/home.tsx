import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/ui/sidebar";
import { DiscordCard } from "@/components/discord-card";
import { BotCard } from "@/components/bot-card";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { 
  Mail, 
  Github, 
  MessageSquare, 
  Globe,
  Eye,
  Heart,
  Share,
  Code,
  Bot,
  Play,
  ExternalLink,
  Settings,
  NotebookPen,
  TrendingUp,
  Users,
  Server,
  Zap
} from "lucide-react";

interface DiscordUser {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  status: string;
}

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
}

interface SiteContent {
  section: string;
  content: string;
}

interface BotStats {
  totalServers: number;
  totalUsers: number;
  commandsToday: number;
  uptime: string;
  responseTime: string;
  apiCalls: number;
  errorRate: string;
  activeBots: number;
  totalBots: number;
}

export default function Home() {
  const { toast } = useToast();
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    service: "Custom Bot Development",
    message: ""
  });

  const { data: discordUser } = useQuery<DiscordUser>({
    queryKey: ["/api/discord/user"],
  });

  const { data: bots = [] } = useQuery<DiscordBot[]>({
    queryKey: ["/api/bots"],
  });

  const { data: content = [] } = useQuery<SiteContent[]>({
    queryKey: ["/api/content"],
  });

  const { data: stats } = useQuery<BotStats>({
    queryKey: ["/api/stats"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const aboutContent = content.find(c => c.section === "about")?.content || 
    "I'm a passionate Discord bot developer specializing in creating powerful, scalable, and user-friendly bots that enhance server communities.";
  
  const emailContent = content.find(c => c.section === "email")?.content || "contact@azaresw.dev";
  const githubUsername = content.find(c => c.section === "github_username")?.content || "azaresw";
  const discordUsername = content.find(c => c.section === "discord_username")?.content || "azaresw";
  const websiteTitle = content.find(c => c.section === "website_title")?.content || "AZARESW";
  const heroSubtitle = content.find(c => c.section === "hero_subtitle")?.content || "Discord Bot Developer";
  const contactAvailability = content.find(c => c.section === "contact_availability")?.content || "Available worldwide";
  const contactResponseTime = content.find(c => c.section === "contact_response_time")?.content || "Usually responds within 24 hours";
  const footerText = content.find(c => c.section === "footer_text")?.content || "I'm always excited to work on innovative Discord bot projects and collaborate with passionate communities. Let's create something extraordinary together!";

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // In a real implementation, this would send to your contact API
    toast({
      title: "Message Sent!",
      description: "Thank you for your message. I'll get back to you within 24 hours.",
    });
    
    setContactForm({
      name: "",
      email: "",
      service: "Custom Bot Development",
      message: ""
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-background/90">
      <Sidebar />
      
      <div className="pl-64">
        {/* Hero Section */}
        <section className="min-h-screen flex flex-col items-center justify-center px-6 relative overflow-hidden">
          {/* Background Animation Elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-primary/20 to-accent/20 rounded-full blur-3xl animate-float"></div>
            <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-accent/20 to-primary/20 rounded-full blur-3xl animate-float-delayed"></div>
          </div>

          <div className="relative z-10 text-center">
            {/* Large Title */}
            <h1 className="text-8xl lg:text-9xl font-black mb-8 gradient-text animate-pulse-slow">
              {websiteTitle}
            </h1>

            {/* Discord Profile Card */}
            <DiscordCard user={discordUser} />

            {/* Action Buttons */}
            <div className="flex flex-wrap justify-center gap-4 mt-8">
              <Button 
                data-testid="button-view-bots"
                className="bg-gradient-to-r from-primary to-accent hover:shadow-lg hover:shadow-primary/25 transition-all duration-200"
                onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
              >
                <Eye className="w-4 h-4 mr-2" />
                View Bots
              </Button>
              <Button 
                data-testid="button-contact"
                variant="outline" 
                className="border-border hover:bg-secondary/30"
                onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
              >
                <Mail className="w-4 h-4 mr-2" />
                Contact Me
              </Button>
              <Button 
                data-testid="button-resume"
                variant="outline" 
                className="border-accent/30 text-accent hover:bg-accent/10"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Resume
              </Button>
            </div>
          </div>

          {/* Bot Status Widget */}
          <Card className="absolute bottom-8 right-8 w-80 glassmorphic border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3 mb-2">
                <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-foreground">BOT STATUS</h3>
                  <p className="text-xs text-muted-foreground">Live • Online & Running</p>
                </div>
              </div>
              <div className="flex items-center justify-between mb-3">
                <Badge className="bg-green-500/20 text-green-400 border-green-500/30">LIVE</Badge>
                <div className="flex items-center space-x-2">
                  <Button size="sm" variant="ghost" className="w-6 h-6 p-0">
                    <Play className="w-3 h-3" />
                  </Button>
                  <Button size="sm" variant="ghost" className="w-6 h-6 p-0">
                    <ExternalLink className="w-3 h-3" />
                  </Button>
                </div>
              </div>
              <Button 
                data-testid="button-bot-dashboard"
                size="sm" 
                className="w-full bg-gradient-to-r from-primary to-accent"
              >
                <Settings className="w-3 h-3 mr-1" />
                Open Bot Dashboard
              </Button>
            </CardContent>
          </Card>
        </section>

        {/* About Section */}
        <section id="about" className="py-20 px-6">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-4xl font-bold gradient-text text-center mb-12">About Me</h2>
            <Card className="glassmorphic border-border/50">
              <CardContent className="p-8">
                <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                  {aboutContent}
                </p>
                <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                  When I'm not coding bots, you'll find me exploring new APIs, contributing to open-source projects, or helping fellow developers in Discord communities. I believe in creating tools that make digital communities more engaging and efficient.
                </p>

                {/* Tech Stack */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                  <div className="text-center">
                    <h3 className="text-sm font-semibold text-foreground mb-4">Bot Development</h3>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <div>Discord.js</div>
                      <div>Node.js</div>
                      <div>JavaScript</div>
                      <div>TypeScript</div>
                    </div>
                  </div>
                  <div className="text-center">
                    <h3 className="text-sm font-semibold text-foreground mb-4">Databases</h3>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <div>MongoDB</div>
                      <div>PostgreSQL</div>
                      <div>Redis</div>
                      <div>SQLite</div>
                    </div>
                  </div>
                  <div className="text-center">
                    <h3 className="text-sm font-semibold text-foreground mb-4">APIs & Services</h3>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <div>Discord API</div>
                      <div>REST APIs</div>
                      <div>WebSockets</div>
                      <div>OAuth2</div>
                    </div>
                  </div>
                  <div className="text-center">
                    <h3 className="text-sm font-semibold text-foreground mb-4">Tools</h3>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <div>Docker</div>
                      <div>PM2</div>
                      <div>Git</div>
                      <div>VS Code</div>
                    </div>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-8 border-t border-border">
                  <div className="text-center">
                    <div className="text-3xl font-bold gradient-text">{stats?.totalBots || 15}+</div>
                    <div className="text-sm text-muted-foreground">Bots Created</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold gradient-text">3+</div>
                    <div className="text-sm text-muted-foreground">Years Experience</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold gradient-text">{stats && stats.totalUsers > 0 ? Math.floor(stats.totalUsers / 1000) + 'K+' : '0'}</div>
                    <div className="text-sm text-muted-foreground">Users Served</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold gradient-text">∞</div>
                    <div className="text-sm text-muted-foreground">Coffee Cups</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Discord Bots Section */}
        <section id="projects" className="py-20 px-6">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold gradient-text text-center mb-4">My Discord Bots</h2>
            <p className="text-center text-muted-foreground mb-12">A collection of my Discord bots, each designed to enhance server communities.</p>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {bots.map((bot) => (
                <BotCard key={bot.id} bot={bot} />
              ))}
            </div>
          </div>
        </section>

        {/* Bot Stats Section */}
        <section id="stats" className="py-20 px-6">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold gradient-text text-center mb-12">Live Bot Statistics</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card className="glassmorphic border-border/50">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold text-foreground">Server Status</h3>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-sm text-green-400">ONLINE</span>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground flex items-center">
                        <Server className="w-4 h-4 mr-2" />
                        Total Servers
                      </span>
                      <span className="text-2xl font-bold gradient-text">{stats?.totalServers.toLocaleString() || "0"}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground flex items-center">
                        <Users className="w-4 h-4 mr-2" />
                        Total Users
                      </span>
                      <span className="text-2xl font-bold gradient-text">{stats?.totalUsers.toLocaleString() || "0"}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground flex items-center">
                        <Zap className="w-4 h-4 mr-2" />
                        Commands Today
                      </span>
                      <span className="text-2xl font-bold gradient-text">{stats?.commandsToday.toLocaleString() || "0"}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground flex items-center">
                        <TrendingUp className="w-4 h-4 mr-2" />
                        Uptime
                      </span>
                      <span className="text-lg font-semibold text-green-400">{stats?.uptime || "0%"}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="glassmorphic border-border/50">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold text-foreground">Performance Metrics</h3>
                    <Button size="sm" variant="ghost">
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Response Time</span>
                      <span className="text-lg font-semibold text-green-400">{stats?.responseTime || "0ms"}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Memory Usage</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-20 h-2 bg-secondary rounded-full overflow-hidden">
                          <div className="w-3/4 h-full bg-gradient-to-r from-green-500 to-yellow-500 rounded-full"></div>
                        </div>
                        <span className="text-sm font-medium text-foreground">72%</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">API Calls/min</span>
                      <span className="text-lg font-semibold text-primary">{stats?.apiCalls.toLocaleString() || "0"}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Error Rate</span>
                      <span className="text-lg font-semibold text-green-400">{stats?.errorRate || "0%"}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="py-20 px-6">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-4xl font-bold gradient-text text-center mb-4">Get In Touch</h2>
            <p className="text-center text-muted-foreground mb-12">
              Need a custom Discord bot for your server? Let's discuss your project and bring your ideas to life.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Contact Form */}
              <Card className="glassmorphic border-border/50">
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold text-foreground mb-6">Send a Message</h3>
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <Input
                      data-testid="input-contact-name"
                      placeholder="Your Name"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      required
                      className="bg-input border-border"
                    />
                    <Input
                      data-testid="input-contact-email"
                      type="email"
                      placeholder="Email Address"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      required
                      className="bg-input border-border"
                    />
                    <select
                      data-testid="select-service-type"
                      value={contactForm.service}
                      onChange={(e) => setContactForm({ ...contactForm, service: e.target.value })}
                      className="w-full px-4 py-3 bg-input border border-border rounded-lg text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                    >
                      <option>Custom Bot Development</option>
                      <option>Bot Feature Addition</option>
                      <option>Bot Hosting & Maintenance</option>
                      <option>Consultation</option>
                      <option>Other</option>
                    </select>
                    <Textarea
                      data-testid="textarea-contact-message"
                      placeholder="Tell me about your project..."
                      rows={4}
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      required
                      className="bg-input border-border resize-none"
                    />
                    <Button 
                      data-testid="button-send-message"
                      type="submit" 
                      className="w-full bg-gradient-to-r from-primary to-accent hover:shadow-lg hover:shadow-primary/25 transition-all duration-200"
                    >
                      <NotebookPen className="w-4 h-4 mr-2" />
                      Send Message
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Contact Methods */}
              <div className="space-y-6">
                <Card className="glassmorphic border-border/50">
                  <CardContent className="p-6">
                    <h3 className="text-xl font-semibold text-foreground mb-6">Contact Methods</h3>
                    
                    <div className="space-y-4">
                      <a 
                        data-testid="link-contact-email"
                        href="mailto:contact@azaresw.dev" 
                        className="flex items-center space-x-3 p-3 rounded-lg hover:bg-primary/5 transition-colors group"
                      >
                        <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center group-hover:bg-primary/30 transition-colors">
                          <Mail className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <div className="font-medium text-foreground">Email</div>
                          <div className="text-sm text-muted-foreground">contact@azaresw.dev</div>
                        </div>
                      </a>

                      <a 
                        data-testid="link-github"
                        href="https://github.com/azaresw" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center space-x-3 p-3 rounded-lg hover:bg-accent/5 transition-colors group"
                      >
                        <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center group-hover:bg-accent/30 transition-colors">
                          <Github className="w-5 h-5 text-accent" />
                        </div>
                        <div>
                          <div className="font-medium text-foreground">GitHub</div>
                          <div className="text-sm text-muted-foreground">@azaresw</div>
                        </div>
                      </a>

                      <a 
                        data-testid="link-discord"
                        href="#" 
                        className="flex items-center space-x-3 p-3 rounded-lg hover:bg-primary/5 transition-colors group"
                      >
                        <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center group-hover:bg-primary/30 transition-colors">
                          <MessageSquare className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <div className="font-medium text-foreground">Discord</div>
                          <div className="text-sm text-muted-foreground">azaresw</div>
                        </div>
                      </a>
                    </div>
                  </CardContent>
                </Card>

                <Card className="glassmorphic border-border/50">
                  <CardContent className="p-6">
                    <h4 className="text-lg font-semibold text-foreground mb-4">Let's Build Something</h4>
                    <p className="text-muted-foreground text-sm mb-4">Available worldwide</p>
                    <p className="text-muted-foreground text-sm mb-6">Usually responds within 24 hours</p>
                    <p className="text-foreground leading-relaxed">
                      I'm always excited to work on innovative Discord bot projects and collaborate with passionate communities. Let's create something extraordinary together!
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
