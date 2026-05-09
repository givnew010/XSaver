// src/utils/tweetParser.ts
// يستخرج بيانات التغريدة من رابط X/Twitter

export interface ParsedTweet {
  url: string;
  handle?: string;
  tweetId?: string;
  isValid: boolean;
}

/**
 * يحلّل رابط X/Twitter ويستخرج بيانات التغريدة
 */
export function parseTweetUrl(input: string): ParsedTweet {
  const trimmed = input.trim();

  // نمط: https://x.com/user/status/id أو https://twitter.com/user/status/id
  const patterns = [
    /https?:\/\/(?:www\.)?(?:x|twitter)\.com\/(@?[\w]+)\/status\/(\d+)/i,
    /https?:\/\/(?:www\.)?(?:x|twitter)\.com\/i\/web\/status\/(\d+)/i,
  ];

  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match) {
      return {
        url: trimmed,
        handle: match[1] ? `@${match[1].replace('@', '')}` : undefined,
        tweetId: match[2] || match[1],
        isValid: true,
      };
    }
  }

  return { url: trimmed, isValid: false };
}

/**
 * يتحقق إذا كان النص رابط X/Twitter
 */
export function isXUrl(text: string): boolean {
  return /https?:\/\/(?:www\.)?(?:x|twitter)\.com/i.test(text);
}

/**
 * يستخرج الرابط الأول من نص
 */
export function extractUrl(text: string): string | null {
  const match = text.match(/https?:\/\/[^\s]+/);
  return match ? match[0] : null;
}

/**
 * ينظّف نص المنشور من الروابط والهاشتاقات الزائدة
 */
export function cleanTweetText(text: string): string {
  return text
    .replace(/https?:\/\/t\.co\/\S+/g, '') // روابط t.co المختصرة
    .replace(/\s+/g, ' ')
    .trim();
}
