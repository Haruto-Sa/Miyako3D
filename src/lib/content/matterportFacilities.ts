/** Public Showcase links or deep links to a specific viewpoint. Use null until a scan is available. */
export const facilities = [
  {
    slug: '',
    name: '宮古の公開スキャン',
    description: '公開中の「Miyako」の空間です。視点を回したり、床の移動ポイントを選んだりして見学できます。',
    url: 'https://my.matterport.com/show/?m=iv6KVjdHh2e',
  },
  {
    slug: 'gate',
    name: '水門の扉',
    description: '川を横切る扉が、水の通り道を開閉します。扉の両端と、それを支える柱の位置関係が見どころです。',
    url: null,
  },
  {
    slug: 'bridge',
    name: '管理橋',
    description: '水門の柱を結ぶ橋です。川を横断する橋の長さと、橋の下に並ぶ扉の位置を見比べてみましょう。',
    url: null,
  },
  {
    slug: 'operating-room',
    name: '操作室',
    description: '水門の扉を動かすための設備がある場所です。水門の上にある部屋と、その下にある扉を結び付けて見てみましょう。',
    url: null,
  },
];

export function showcaseUrl(value: string): string | null {
  let url: URL;
  try { url = new URL(value); } catch { return null; }
  if (url.origin !== 'https://my.matterport.com' || url.username || url.password ||
      !['/show', '/show/'].includes(url.pathname) || !/^[a-zA-Z0-9]+$/.test(url.searchParams.get('m') ?? '')) return null;
  return url.href;
}
