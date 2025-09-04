interface DiscordUser {
  id: string;
  username: string;
  global_name: string | null;
  avatar: string | null;
}

export class DiscordService {
  private baseUrl = 'https://discord.com/api/v10';
  private token: string;

  constructor() {
    this.token = process.env.DISCORD_BOT_TOKEN || process.env.DISCORD_TOKEN || '';
  }

  async getUser(userId: string): Promise<DiscordUser | null> {
    if (!this.token) {
      console.warn('Discord token not provided, returning null');
      return null;
    }

    try {
      const response = await fetch(`${this.baseUrl}/users/${userId}`, {
        headers: {
          'Authorization': `Bot ${this.token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        console.error('Discord API error:', response.status, response.statusText);
        return null;
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching Discord user:', error);
      return null;
    }
  }

  getAvatarUrl(user: DiscordUser): string {
    if (user.avatar) {
      return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=256`;
    }
    // Default avatar
    const defaultNum = parseInt(user.id) % 5;
    return `https://cdn.discordapp.com/embed/avatars/${defaultNum}.png`;
  }
}

export const discordService = new DiscordService();
