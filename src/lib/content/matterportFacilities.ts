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
    name: '開閉操作室',
    description: '水門の扉の開閉を担う部屋です。室内の様子を360度見学できます。',
    url: 'https://my.matterport.com/show/?m=vYNCrjgmwy7',
    pin: { x: 77.19, y: 23.91, below: false },
  },
  {
    slug: 'engine-room',
    name: '操作室・エンジンルーム',
    description: '操作室とエンジンルームの内部を撮影したツアーです。視点を移しながら空間のつながりを見てみましょう。',
    url: 'https://my.matterport.com/show/?m=V6LDQn5Vb5J',
    pin: { x: 85.63, y: 49.17, below: true },
  },
];

export function showcaseUrl(value: string): string | null {
  let url: URL;
  try { url = new URL(value); } catch { return null; }
  if (url.origin !== 'https://my.matterport.com' || url.username || url.password ||
      !['/show', '/show/'].includes(url.pathname) || !/^[a-zA-Z0-9]+$/.test(url.searchParams.get('m') ?? '')) return null;
  return url.href;
}
