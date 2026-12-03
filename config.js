/* 設定値はここだけ。DMサイトのURLを本物に差し替える。label/desc は文字列か { ja, 'zh-HK' } */
window.CONFIG = {
  /* アクセス記録の送り先（Cloudflare Worker の /hit）。空なら記録しない */
  trackUrl: 'https://bonnie-log.bobo-story.workers.dev/hit',
  dmSites: [
    { id: 'instagram', label: 'Instagram DM', desc: { ja: '二人のDMを、あの頃のまま見返せます', 'zh-HK': '原原本本地重溫我們當時的 DM' }, url: 'http://192.168.11.27/insta/site/#boni' },
    { id: 'picpet', label: 'PICPET', desc: { ja: 'PICPETのルームを、そのまま見返せます', 'zh-HK': '原原本本地重溫 PICPET 的房間' }, url: 'http://192.168.11.27/picpet/#wz4h1o' }
  ]
};
