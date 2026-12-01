import { toPng, toBlob } from 'html-to-image';

export const POSTER_JOKES = [
  'রাইডার বলছে: ভাই, আর ৫ মিনিট!',
  'আপনার খাবার ঢাকার জ্যামে আটকে গেছে!',
  'আপনার কাচ্চি ঢাকার জ্যামে আটকে গেছে!',
  'রাইডার ভুল গলিতে ঢুকে পড়েছে!',
  'রাইডার এখনো বাসার গলি খুঁজছেন!',
  'ম্যাপে ২ মিনিট, বাস্তবে অনিশ্চিত!',
  'ডেলিভারি হচ্ছে... কল্পনায়! 😭',
  'রাইডার খাবার নিয়ে অন্য মাত্রায় প্রবেশ করেছেন!',
  'রাইডার বিজয় সরণিতে চা খাচ্ছে, খাবার আর আসবে না!',
];

export type PosterThemeId = 'classic' | 'midnight' | 'spice';

export interface PosterThemeOption {
  id: PosterThemeId;
  label: string;
  emoji: string;
}

export const POSTER_THEMES: PosterThemeOption[] = [
  { id: 'spice', label: 'টং-চায়ের আড্ডা', emoji: '🔥' },
  { id: 'classic', label: 'ক্লাসিক রসিদ', emoji: '🧾' },
  { id: 'midnight', label: 'রাতের ক্ষুধা', emoji: '🌙' },
];

export const POSTER_STAMPS = [
  '১০০% কাল্পনিক',
  'ডেলিভারি: অনিশ্চিত ∞',
  'জ্যামে আটকে 🚧',
];

export interface HeadlineVariant {
  id: string;
  label: string;
  line1: string;
  line2: string;
}

export const HEADLINE_VARIANTS: HeadlineVariant[] = [
  { id: 'default', label: 'ডিফল্ট', line1: 'অর্ডার কনফার্ম!', line2: 'কিন্তু খাবার আসবে না! 💀' },
  { id: 'hungry', label: 'ক্ষুধা বনাম কল্পনা', line1: 'ক্ষুধা সত্যি!', line2: 'খাবার শুধুই কল্পনায়! 😭' },
  { id: 'humanity', label: 'মানবিকতা', line1: 'কাল্পনিক অর্ডারে', line2: 'বাস্তব মানবিকতা! ❤️' },
  { id: 'cook', label: 'নিজে রাঁধুন', line1: 'খাবার তো এল না!', line2: 'এবার নিজে রেঁধে খান! 👨‍🍳' },
];

function hashOrderCode(orderCode: string): number {
  if (!orderCode) return 0;
  let hash = 0;
  for (let i = 0; i < orderCode.length; i++) {
    hash = (hash << 5) - hash + orderCode.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

/**
 * Deterministically picks a joke based on order code so it remains consistent
 * between preview, download, and copy caption.
 */
export function getPosterJoke(orderCode: string): string {
  if (!orderCode) return POSTER_JOKES[0];
  const idx = hashOrderCode(orderCode) % POSTER_JOKES.length;
  return POSTER_JOKES[idx];
}

/**
 * Formats full order code (e.g. KB-87AD-1179-E8D2) into short display code (e.g. KB-87AD)
 */
export const FOODIE_TITLES = [
  'প্রধান আশাবাদী খাদক 👑',
  'আন্তর্জাতিক কাচ্চি গবেষক 🍛',
  'মধ্যরাতের ভোজন যোদ্ধা 🌙',
  'চিরন্তন চাখোর ও ফুডি ☕',
  'ধৈর্যশীল বীর ভোজনরসিক 🏆',
  'ভুড়ি বাড়ানোর মিশন প্রধান 🍔',
];

/**
 * Deterministically assigns a funny foodie rank title based on the order code.
 */
export function getFoodieTitle(orderCode: string): string {
  if (!orderCode) return FOODIE_TITLES[0];
  const idx = hashOrderCode(orderCode) % FOODIE_TITLES.length;
  return FOODIE_TITLES[idx];
}

export function formatShortOrderCode(code: string): string {
  if (!code) return 'KB-0000';
  const parts = code.split('-');
  if (parts.length >= 2) {
    return `${parts[0]}-${parts[1]}`;
  }
  return code.slice(0, 8);
}

/**
 * Generates natural, funny Bengali caption for social sharing.
 */
export function generatePosterCaption(
  firstItemName: string,
  riderJoke: string,
  orderCode: string,
  customerName?: string,
  foodieTitle?: string
): string {
  const shortCode = formatShortOrderCode(orderCode);
  const dish = firstItemName ? `${firstItemName}` : 'খাবার';
  const person = customerName ? `${customerName}` : 'আমি';
  const titleLine = foodieTitle ? `উপাধি: ${foodieTitle}\n` : '';

  return `${dish} অর্ডার করেছেন ${person}! এখন শুধুই অনন্তকাল অপেক্ষা! 😭🍛

${titleLine}রাইডারের বার্তা: "${riderJoke}"

অর্ডার #${shortCode} | কাল্পনিক অর্ডারে বাস্তব মানবিকতা
খাবার আসবে না, তবে ৫ পয়সা খাদ্য তহবিলে জমা হয়েছে! ❤️
উদ্যোগে: fb.com/me.assaduzzaman
👉 khabarasbena.site
#খাবারআসবেনা #KhabarAsbeNa #Assaduzzaman`;
}

/**
 * Wait for web fonts and images in element to load
 */
async function waitForFontsAndImages(element: HTMLElement): Promise<void> {
  if (document.fonts) {
    await Promise.allSettled([
      document.fonts.ready,
      document.fonts.load('600 18px "Hind Siliguri"'),
      document.fonts.load('700 24px "Hind Siliguri"'),
      document.fonts.load('700 32px "Noto Sans Bengali"'),
    ]);
  }

  const images = Array.from(element.querySelectorAll('img'));
  await Promise.all(
    images.map((img) => {
      if (img.complete) return Promise.resolve();
      return new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
        setTimeout(resolve, 1500); // safety timeout
      });
    })
  );
}

function getExportOptions() {
  return {
    width: 1080,
    height: 1350,
    pixelRatio: 1, // Already exactly 1080x1350
    cacheBust: true,
    skipFonts: false,
    quality: 1,
    style: {
      margin: '0',
      transform: 'none',
    },
    filter: (node: HTMLElement) => {
      // Exclude interactive share buttons if nested
      if (node instanceof HTMLElement && node.dataset.noExport === 'true') {
        return false;
      }
      return true;
    },
  };
}

/**
 * Exports the poster DOM element to a high-resolution PNG data URL at 1080x1350
 */
export async function exportPosterToDataUrl(element: HTMLElement): Promise<string> {
  await waitForFontsAndImages(element);
  return toPng(element, getExportOptions());
}

/**
 * Exports the poster DOM element to a high-resolution PNG Blob at 1080x1350
 */
export async function exportPosterToBlob(element: HTMLElement): Promise<Blob> {
  await waitForFontsAndImages(element);
  const blob = await toBlob(element, getExportOptions());

  if (!blob) {
    throw new Error('পোস্টার ইমেজ ব্লব তৈরি করতে ব্যর্থ হয়েছে।');
  }
  return blob;
}

/**
 * Downloads the poster as a PNG file
 */
export async function downloadPosterPng(
  element: HTMLElement,
  orderCode: string
): Promise<void> {
  const shortCode = formatShortOrderCode(orderCode);
  const dataUrl = await exportPosterToDataUrl(element);

  const link = document.createElement('a');
  link.download = `khabarasbena-order-${shortCode}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Shares poster via Web Share API if supported with File object;
 * returns true if native share dialog opened, false if fallback needed.
 */
export async function sharePosterFile(
  element: HTMLElement,
  orderCode: string,
  caption: string
): Promise<{ shared: boolean; downloaded: boolean }> {
  const shortCode = formatShortOrderCode(orderCode);
  const fileName = `khabarasbena-order-${shortCode}.png`;

  try {
    const blob = await exportPosterToBlob(element);
    const file = new File([blob], fileName, { type: 'image/png' });

    // Check if navigator.share and file sharing are supported
    if (
      navigator.share &&
      navigator.canShare &&
      navigator.canShare({ files: [file] })
    ) {
      await navigator.share({
        title: 'খাবার আসবে না!',
        text: caption,
        files: [file],
      });
      return { shared: true, downloaded: false };
    }
  } catch (err: unknown) {
    // If user cancelled the share dialog (AbortError), don't trigger download
    if (err instanceof Error && err.name === 'AbortError') {
      return { shared: false, downloaded: false };
    }
  }

  // Graceful fallback: download the image
  await downloadPosterPng(element, orderCode);
  return { shared: false, downloaded: true };
}

/**
 * Copies text caption to clipboard
 */
export async function copyCaptionToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const success = document.execCommand('copy');
    document.body.removeChild(textarea);
    return success;
  }
}
