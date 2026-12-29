export interface ProfileData {
  displayName: string;
  handle: string;
  footerYear: string;
  avatarUrl: string;
  backgroundUrl: string;
}

export interface FeaturedButtonData {
  label: string;
  url: string;
}

export interface ChannelLink {
  id: string;
  title: string;
  imageUrl: string;
  url: string;
  visible: boolean;
  disabled?: boolean;
}

export interface PageState {
  profile: ProfileData;
  featuredButton: FeaturedButtonData;
  channels: ChannelLink[];
}

export const STORAGE_KEY = 'beka-oficial-links-v3';

export const DEFAULT_PAGE_STATE: PageState = {
  profile: {
    displayName: 'Beka.oficial',
    handle: '@BEKA.OFICIAL',
    footerYear: '2026',
    avatarUrl: '/assets/aistudio/avatar_c61ca3c8.jpeg',
    backgroundUrl: '/assets/aistudio/bg_f80d57ec.jpeg',
  },
  featuredButton: {
    label: 'PREVIAS GRATIS',
    url: 'https://t.me/+cwHvKftEMhgzMTBh',
  },
  channels: [
    {
      id: 'fatal-fans',
      title: 'Fatal Fans',
      imageUrl: '/assets/aistudio/card0_148eb8ee.jpeg',
      url: 'https://fatalfans.com/bekaofc2025',
      visible: true,
    },
    {
      id: 'privacy-vip',
      title: 'Privacy VIP',
      imageUrl: '/assets/aistudio/card1_1227a26f.jpeg',
      url: 'https://privacy.com.br/@bekinhamorena77',
      visible: true,
    },
    {
      id: 'privacy-free',
      title: 'Privacy Free',
      imageUrl: '/assets/aistudio/card2_db15f199.jpeg',
      url: 'https://privacy.com.br/@bekinhamorena77',
      visible: true,
    },
    {
      id: 'telegram-vip',
      title: 'Telegram VIP',
      imageUrl: '/assets/aistudio/card3_be340211.jpeg',
      url: 'https://t.me/Botbekaofc2025_bot',
      visible: true,
    },
    {
      id: 'onlyfans-vip',
      title: 'OnlyFans VIP',
      imageUrl: '/assets/aistudio/card4_60657e84.jpeg',
      url: '',
      visible: true,
      disabled: true,
    },
  ],
};

export function sanitizeExternalUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function loadPageState(): PageState {
  if (typeof window === 'undefined') {
    return DEFAULT_PAGE_STATE;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PAGE_STATE;
    const parsed = JSON.parse(raw) as Partial<PageState>;
    if (!parsed.profile || !Array.isArray(parsed.channels) || parsed.channels.length === 0) {
      return DEFAULT_PAGE_STATE;
    }
    return {
      profile: {
        ...DEFAULT_PAGE_STATE.profile,
        ...parsed.profile,
      },
      featuredButton: {
        ...DEFAULT_PAGE_STATE.featuredButton,
        ...(parsed.featuredButton ?? {}),
      },
      channels: parsed.channels.map((ch) => ({
        ...ch,
        visible: typeof ch.visible === 'boolean' ? ch.visible : true,
        url: typeof ch.url === 'string' ? ch.url : '',
        disabled: Boolean(ch.disabled),
      })),
    };
  } catch {
    return DEFAULT_PAGE_STATE;
  }
}
