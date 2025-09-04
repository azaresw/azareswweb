import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart3, 
  Bot, 
  Edit, 
  Settings, 
  LogOut, 
  Plus,
  Trash2,
  Save
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/api";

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
  monitoringUrl?: string; // Added for monitoring URL
}

interface SiteContent {
  section: string;
  content: string;
}

interface Settings {
  key: string;
  value: string;
}

interface BotStats {
  totalServers: number;
  totalUsers: number;
  commandsToday: number;
  uptime: string;
  activeBots: number;
  totalBots: number;
}

interface AdminDashboardProps {
  onLogout: () => void;
}

export function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [activeSection, setActiveSection] = useState("overview");
  const [editingBot, setEditingBot] = useState<DiscordBot | null>(null);
  const [editingContent, setEditingContent] = useState<SiteContent | null>(null);
  const [editingSettings, setEditingSettings] = useState<{[key: string]: string}>({});
  const [isCreatingBot, setIsCreatingBot] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: bots = [] } = useQuery<DiscordBot[]>({
    queryKey: ["/api/bots"],
  });

  const { data: content = [] } = useQuery<SiteContent[]>({
    queryKey: ["/api/content"],
  });

  const { data: settings = [] } = useQuery<Settings[]>({
    queryKey: ["/api/settings"],
  });

  const { data: stats } = useQuery<BotStats>({
    queryKey: ["/api/stats"],
    refetchInterval: 30000,
  });

  const createBotMutation = useMutation({
    mutationFn: async (data: Omit<DiscordBot, 'id'>) => {
      return apiRequest('POST', '/api/bots', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bots"] });
      setIsCreatingBot(false);
      setEditingBot(null);
      toast({
        title: "Bot Created",
        description: "Bot has been created successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Creation Failed",
        description: "Failed to create bot.",
        variant: "destructive",
      });
    },
  });

  const updateBotMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<DiscordBot> }) => {
      return apiRequest('PUT', `/api/bots/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bots"] });
      setEditingBot(null);
      toast({
        title: "Bot Updated",
        description: "Bot information has been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Failed to update bot information.",
        variant: "destructive",
      });
    },
  });

  const deleteBotMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/bots/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bots"] });
      toast({
        title: "Bot Removed",
        description: "Bot has been removed from the showcase.",
      });
    },
    onError: () => {
      toast({
        title: "Delete Failed",
        description: "Failed to remove bot.",
        variant: "destructive",
      });
    },
  });

  const updateContentMutation = useMutation({
    mutationFn: async ({ section, content }: { section: string; content: string }) => {
      return apiRequest('PUT', `/api/content/${section}`, { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/content"] });
      setEditingContent(null);
      toast({
        title: "Content Updated",
        description: "Content has been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Failed to update content.",
        variant: "destructive",
      });
    },
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async ({ key, value }: { key: string; value: string }) => {
      return apiRequest('PUT', `/api/settings/${key}`, { value });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/discord/user"] }); // Refresh Discord user data
      setEditingSettings({});
      toast({
        title: "Settings Updated",
        description: "Settings have been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Failed to update settings.",
        variant: "destructive",
      });
    },
  });

  const handleBotCreate = (newBot: Omit<DiscordBot, 'id'>) => {
    createBotMutation.mutate(newBot);
  };

  const handleBotUpdate = (updatedBot: DiscordBot) => {
    updateBotMutation.mutate({ id: updatedBot.id, data: updatedBot });
  };

  const handleAddNewBot = () => {
    setIsCreatingBot(true);
    setEditingBot({
      id: 'new',
      name: '',
      description: '',
      icon: '',
      status: 'online',
      serverCount: 0,
      category: 'utility',
      inviteUrl: '',
      websiteUrl: '',
      monitoringUrl: ''
    });
  };

  const handleContentUpdate = (updatedContent: SiteContent) => {
    updateContentMutation.mutate(updatedContent);
  };

  const handleSettingsUpdate = (key: string, value: string) => {
    updateSettingsMutation.mutate({ key, value });
  };

  const navItems = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "bots", label: "Manage Bots", icon: Bot },
    { id: "content", label: "Edit Content", icon: Edit },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-background/90">
      <div className="admin-overlay fixed inset-0"></div>
      <div className="flex h-screen relative z-10">
        {/* Admin Sidebar */}
        <div className="w-64 sidebar-glassmorphic p-6">
          <div className="flex items-center space-x-3 mb-8">
            <Settings className="w-8 h-8 text-primary" />
            <h2 className="text-xl font-bold gradient-text">Admin Panel</h2>
          </div>

          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <Button
                  key={item.id}
                  data-testid={`nav-admin-${item.id}`}
                  variant="ghost"
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full justify-start ${
                    isActive 
                      ? "text-primary bg-primary/10 border border-primary/20" 
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  <Icon className="w-4 h-4 mr-3" />
                  {item.label}
                </Button>
              );
            })}
          </nav>

          <Button
            data-testid="button-admin-logout"
            onClick={onLogout}
            variant="ghost"
            className="w-full mt-8 text-destructive hover:text-destructive-foreground hover:bg-destructive/10"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>

        {/* Admin Content */}
        <div className="flex-1 p-6 overflow-auto">
          {activeSection === "overview" && (
            <div>
              <h3 className="text-2xl font-bold text-foreground mb-6">Admin Overview</h3>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="glassmorphic border-border/50">
                  <CardContent className="p-6 text-center">
                    <div className="text-3xl font-bold gradient-text">{stats?.totalBots || 0}</div>
                    <div className="text-muted-foreground">Total Bots</div>
                  </CardContent>
                </Card>
                <Card className="glassmorphic border-border/50">
                  <CardContent className="p-6 text-center">
                    <div className="text-3xl font-bold gradient-text">{stats?.totalServers.toLocaleString() || "0"}</div>
                    <div className="text-muted-foreground">Total Servers</div>
                  </CardContent>
                </Card>
                <Card className="glassmorphic border-border/50">
                  <CardContent className="p-6 text-center">
                    <div className="text-3xl font-bold gradient-text">{stats ? `${Math.floor(stats.totalUsers / 1000)}K` : "0"}</div>
                    <div className="text-muted-foreground">Total Users</div>
                  </CardContent>
                </Card>
              </div>
              {/* Bot Status Section - Conditionally rendered */}
              {bots.some(bot => bot.monitoringUrl) && stats && (
                <div className="mt-8">
                  <h3 className="text-2xl font-bold text-foreground mb-4">Bot Status</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {bots.filter(bot => bot.monitoringUrl).map((bot) => (
                      <Card key={bot.id} className="glassmorphic border-border/50">
                        <CardContent className="p-6 flex items-center justify-between">
                          <div>
                            <h4 className="text-lg font-semibold text-foreground">{bot.name}</h4>
                            <p className={`text-sm font-medium ${bot.status === 'online' ? 'text-green-400' : 'text-red-400'}`}>
                              {bot.status === 'online' ? 'Online' : 'Offline'}
                            </p>
                            <div className="text-xs text-muted-foreground">Uptime: {stats.uptime}</div>
                          </div>
                          <Badge variant={bot.status === 'online' ? 'default' : 'destructive'}>
                            {bot.status === 'online' ? 'UP' : 'DOWN'}
                          </Badge>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeSection === "bots" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-foreground">Manage Bots</h3>
                <Button
                  data-testid="button-add-bot"
                  onClick={handleAddNewBot}
                  className="bg-gradient-to-r from-primary to-accent"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add New Bot
                </Button>
              </div>

              <div className="space-y-4">
                {/* Render create new bot form when isCreatingBot is true */}
                {isCreatingBot && editingBot && (
                  <Card key="new-bot" className="glassmorphic border-border/50">
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-lg font-semibold text-foreground">Create New Bot</h4>
                        </div>
                        <Input
                          data-testid="input-edit-bot-name-new"
                          value={editingBot.name}
                          onChange={(e) => setEditingBot({ ...editingBot, name: e.target.value })}
                          placeholder="Bot Name"
                          className="bg-input border-border"
                        />
                        <Textarea
                          data-testid="textarea-edit-bot-description-new"
                          value={editingBot.description}
                          onChange={(e) => setEditingBot({ ...editingBot, description: e.target.value })}
                          placeholder="Bot Description"
                          className="bg-input border-border"
                        />
                        <div className="grid grid-cols-2 gap-4">
                          <Input
                            data-testid="input-edit-bot-servers-new"
                            type="number"
                            value={editingBot.serverCount}
                            onChange={(e) => setEditingBot({ ...editingBot, serverCount: parseInt(e.target.value) || 0 })}
                            placeholder="Server Count"
                            className="bg-input border-border"
                          />
                          <select
                            data-testid="select-edit-bot-status-new"
                            value={editingBot.status}
                            onChange={(e) => setEditingBot({ ...editingBot, status: e.target.value })}
                            className="px-4 py-2 bg-input border border-border rounded-lg text-foreground"
                          >
                            <option value="online">Online</option>
                            <option value="offline">Offline</option>
                            <option value="beta">Beta</option>
                          </select>
                        </div>
                        <Input
                          data-testid="input-edit-bot-monitoring-new"
                          value={editingBot.monitoringUrl || ''}
                          onChange={(e) => setEditingBot({ ...editingBot, monitoringUrl: e.target.value })}
                          placeholder="Monitoring URL (optional) - URL to ping for uptime"
                          className="bg-input border-border"
                        />
                        <Input
                          data-testid="input-edit-bot-invite-new"
                          value={editingBot.inviteUrl || ''}
                          onChange={(e) => setEditingBot({ ...editingBot, inviteUrl: e.target.value })}
                          placeholder="Invite URL (optional)"
                          className="bg-input border-border"
                        />
                        <Input
                          data-testid="input-edit-bot-website-new"
                          value={editingBot.websiteUrl || ''}
                          onChange={(e) => setEditingBot({ ...editingBot, websiteUrl: e.target.value })}
                          placeholder="Website URL (optional)"
                          className="bg-input border-border"
                        />
                        <Input
                          data-testid="input-edit-bot-icon-new"
                          value={editingBot.icon || ''}
                          onChange={(e) => setEditingBot({ ...editingBot, icon: e.target.value })}
                          placeholder="Icon class (e.g., fas fa-robot)"
                          className="bg-input border-border"
                        />
                        <select
                          data-testid="select-edit-bot-category-new"
                          value={editingBot.category}
                          onChange={(e) => setEditingBot({ ...editingBot, category: e.target.value })}
                          className="px-4 py-2 bg-input border border-border rounded-lg text-foreground"
                        >
                          <option value="utility">Utility</option>
                          <option value="moderation">Moderation</option>
                          <option value="music">Music</option>
                          <option value="gaming">Gaming</option>
                          <option value="ai">AI</option>
                        </select>
                        <div className="flex space-x-2">
                          <Button
                            data-testid="button-save-bot-new"
                            onClick={() => {
                              const { id, ...botData } = editingBot;
                              handleBotCreate(botData);
                            }}
                            disabled={createBotMutation.isPending}
                            className="bg-gradient-to-r from-primary to-accent"
                          >
                            <Save className="w-4 h-4 mr-2" />
                            Create Bot
                          </Button>
                          <Button
                            data-testid="button-cancel-edit-new"
                            variant="outline"
                            onClick={() => {
                              setEditingBot(null);
                              setIsCreatingBot(false);
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {bots.map((bot) => (
                  <Card key={bot.id} className="glassmorphic border-border/50">
                    <CardContent className="p-6">
                      {editingBot?.id === bot.id && !isCreatingBot ? (
                        <div className="space-y-4">
                          <Input
                            data-testid={`input-edit-bot-name-${bot.id}`}
                            value={editingBot.name}
                            onChange={(e) => setEditingBot({ ...editingBot, name: e.target.value })}
                            placeholder="Bot Name"
                            className="bg-input border-border"
                          />
                          <Textarea
                            data-testid={`textarea-edit-bot-description-${bot.id}`}
                            value={editingBot.description}
                            onChange={(e) => setEditingBot({ ...editingBot, description: e.target.value })}
                            placeholder="Bot Description"
                            className="bg-input border-border"
                          />
                          <div className="grid grid-cols-2 gap-4">
                            <Input
                              data-testid={`input-edit-bot-servers-${bot.id}`}
                              type="number"
                              value={editingBot.serverCount}
                              onChange={(e) => setEditingBot({ ...editingBot, serverCount: parseInt(e.target.value) || 0 })}
                              placeholder="Server Count"
                              className="bg-input border-border"
                            />
                            <select
                              data-testid={`select-edit-bot-status-${bot.id}`}
                              value={editingBot.status}
                              onChange={(e) => setEditingBot({ ...editingBot, status: e.target.value })}
                              className="px-4 py-2 bg-input border border-border rounded-lg text-foreground"
                            >
                              <option value="online">Online</option>
                              <option value="offline">Offline</option>
                              <option value="beta">Beta</option>
                            </select>
                          </div>
                          {/* Added monitoring URL input */}
                          <Input
                            data-testid={`input-edit-bot-monitoring-${bot.id}`}
                            value={editingBot.monitoringUrl || ''}
                            onChange={(e) => setEditingBot({ ...editingBot!, monitoringUrl: e.target.value })}
                            placeholder="Monitoring URL (optional) - URL to ping for uptime"
                            className="bg-input border-border"
                          />
                          <div className="flex space-x-2">
                            <Button
                              data-testid={`button-save-bot-${bot.id}`}
                              onClick={() => {
                                if (isCreatingBot) {
                                  const { id, ...botData } = editingBot;
                                  handleBotCreate(botData);
                                } else {
                                  handleBotUpdate(editingBot);
                                }
                              }}
                              disabled={updateBotMutation.isPending || createBotMutation.isPending}
                              className="bg-gradient-to-r from-primary to-accent"
                            >
                              <Save className="w-4 h-4 mr-2" />
                              {isCreatingBot ? 'Create' : 'Save'}
                            </Button>
                            <Button
                              data-testid={`button-cancel-edit-${bot.id}`}
                              variant="outline"
                              onClick={() => {
                                setEditingBot(null);
                                setIsCreatingBot(false);
                              }}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="text-lg font-semibold text-foreground">{bot.name}</h4>
                            <p className="text-muted-foreground">{bot.description}</p>
                            <div className="flex items-center space-x-4 mt-2">
                              <Badge variant={bot.status === 'online' ? 'default' : 'secondary'}>
                                {bot.status}
                              </Badge>
                              <span className="text-sm text-muted-foreground">
                                {bot.serverCount.toLocaleString()} servers
                              </span>
                            </div>
                            {bot.monitoringUrl && (
                              <div className="text-sm text-muted-foreground mt-1">
                                Monitoring: {bot.monitoringUrl}
                              </div>
                            )}
                          </div>
                          <div className="flex space-x-2">
                            <Button
                              data-testid={`button-edit-bot-${bot.id}`}
                              size="sm"
                              variant="outline"
                              onClick={() => setEditingBot(bot)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              data-testid={`button-delete-bot-${bot.id}`}
                              size="sm"
                              variant="outline"
                              onClick={() => deleteBotMutation.mutate(bot.id)}
                              disabled={deleteBotMutation.isPending}
                              className="text-destructive hover:text-destructive-foreground hover:bg-destructive/10"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {activeSection === "content" && (
            <div>
              <h3 className="text-2xl font-bold text-foreground mb-6">Edit All Site Content</h3>
              <p className="text-muted-foreground mb-6">
                Customize all the text content on your website, including contact information, titles, and descriptions.
              </p>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {content.map((item) => {
                  const isLongContent = ['about', 'contact', 'footer_text'].includes(item.section);
                  const friendlyName = item.section.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

                  return (
                    <Card key={item.section} className="glassmorphic border-border/50">
                      <CardContent className="p-6">
                        <h4 className="text-lg font-semibold text-foreground mb-4">
                          {friendlyName}
                        </h4>
                        {editingContent?.section === item.section ? (
                          <div className="space-y-4">
                            {isLongContent ? (
                              <Textarea
                                data-testid={`textarea-edit-content-${item.section}`}
                                value={editingContent.content}
                                onChange={(e) => setEditingContent({ ...editingContent, content: e.target.value })}
                                rows={4}
                                className="bg-input border-border"
                                placeholder={`Enter ${friendlyName.toLowerCase()}...`}
                              />
                            ) : (
                              <Input
                                data-testid={`input-edit-content-${item.section}`}
                                value={editingContent.content}
                                onChange={(e) => setEditingContent({ ...editingContent, content: e.target.value })}
                                className="bg-input border-border"
                                placeholder={`Enter ${friendlyName.toLowerCase()}...`}
                              />
                            )}
                            <div className="flex space-x-2">
                              <Button
                                data-testid={`button-save-content-${item.section}`}
                                onClick={() => handleContentUpdate(editingContent)}
                                disabled={updateContentMutation.isPending}
                                className="bg-gradient-to-r from-primary to-accent"
                              >
                                <Save className="w-4 h-4 mr-2" />
                                Save
                              </Button>
                              <Button
                                data-testid={`button-cancel-content-${item.section}`}
                                variant="outline"
                                onClick={() => setEditingContent(null)}
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div>
                            <p className="text-muted-foreground mb-4 break-words">
                              {item.content.length > 100 ? `${item.content.substring(0, 100)}...` : item.content}
                            </p>
                            <Button
                              data-testid={`button-edit-content-${item.section}`}
                              size="sm"
                              variant="outline"
                              onClick={() => setEditingContent(item)}
                            >
                              <Edit className="w-4 h-4 mr-2" />
                              Edit
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {activeSection === "settings" && (
            <div>
              <h3 className="text-2xl font-bold text-foreground mb-6">Settings</h3>

              <div className="space-y-6">
                <Card className="glassmorphic border-border/50">
                  <CardContent className="p-6">
                    <h4 className="text-lg font-semibold text-foreground mb-4">Discord Integration Status</h4>
                    <p className="text-sm text-muted-foreground mb-6">
                      Discord integration is now managed securely via environment variables.
                    </p>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center">
                            <Settings className="w-4 h-4 text-green-400" />
                          </div>
                          <div>
                            <div className="font-medium text-green-400">Discord Bot Token</div>
                            <div className="text-xs text-green-300">Configured via environment variables</div>
                          </div>
                        </div>
                        <Badge className="bg-green-500/20 text-green-400 border-green-500/30">SECURE</Badge>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center">
                            <Settings className="w-4 h-4 text-green-400" />
                          </div>
                          <div>
                            <div className="font-medium text-green-400">Discord User ID</div>
                            <div className="text-xs text-green-300">Configured via environment variables</div>
                          </div>
                        </div>
                        <Badge className="bg-green-500/20 text-green-400 border-green-500/30">SECURE</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="glassmorphic border-border/50">
                  <CardContent className="p-6">
                    <h4 className="text-lg font-semibold text-foreground mb-4">Security Information</h4>
                    <div className="space-y-3 text-sm text-muted-foreground">
                      <div className="flex items-start space-x-2">
                        <span className="text-primary font-semibold">✓</span>
                        <span>Discord credentials are stored as encrypted environment variables</span>
                      </div>
                      <div className="flex items-start space-x-2">
                        <span className="text-primary font-semibold">✓</span>
                        <span>Tokens are not visible in your code or database</span>
                      </div>
                      <div className="flex items-start space-x-2">
                        <span className="text-primary font-semibold">✓</span>
                        <span>Environment variables are managed securely by Replit</span>
                      </div>
                      <div className="flex items-start space-x-2">
                        <span className="text-primary font-semibold">✓</span>
                        <span>No need to manage sensitive data through the admin panel</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}