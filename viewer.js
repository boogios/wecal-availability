import {decodeShare} from './codec.js';
const language = new URLSearchParams(location.search).get('lang') || navigator.language;
const locale = language.startsWith('ja') ? 'ja' : language.startsWith('ko') ? 'ko' : 'en';
const copy = {
  ko: {title:'함께할 시간을 골라요', notice:'공유한 시점부터 7일의 빈 시간입니다. 일정이 바뀌면 새 링크를 받아 주세요. 일정 제목·장소·이름은 포함하지 않습니다.', invalid:'만료되었거나 올바르지 않은 링크예요.', open:'weCal에서 열기', install:'App Store에서 weCal 받기', zone:'시간 기준', empty:'공유된 빈 시간이 없어요.', copy:'링크 복사', copied:'복사했어요', failed:'주소창의 링크를 복사해 주세요.', expiry:'만료'},
  en: {title:'Find a time together', notice:'A snapshot of the next 7 days when shared. Ask for a new link after calendar changes. No event titles, locations or names are included.', invalid:'This link is invalid or expired.', open:'Open in weCal', install:'Get weCal on the App Store', zone:'Time zone', empty:'No free times were shared.', copy:'Copy link', copied:'Copied', failed:'Copy the link from your address bar.', expiry:'Expires'},
  ja: {title:'一緒に過ごす時間を選ぼう', notice:'共有した時点から7日間の空き時間です。予定が変わったら新しいリンクを受け取ってください。件名・場所・名前は含みません。', invalid:'無効または期限切れのリンクです。', open:'weCalで開く', install:'App StoreでweCalを入手', zone:'タイムゾーン', empty:'共有された空き時間はありません。', copy:'リンクをコピー', copied:'コピーしました', failed:'アドレスバーからコピーしてください。', expiry:'有効期限'}
}[locale];
document.documentElement.lang = locale;
const get = id => document.getElementById(id);
for (const [id,key] of [['title','title'],['notice','notice'],['open','open'],['copy','copy'],['install','install']]) get(id).textContent = copy[key];
function render() {
  get('times').replaceChildren(); get('open').hidden = true; get('copy').hidden = true; get('expiry').textContent = '';
  try {
    const share = decodeShare(location.hash.slice(1));
    const time = new Intl.DateTimeFormat(locale, {timeZone:share.timeZone, hour:'2-digit', minute:'2-digit'});
    const day = new Intl.DateTimeFormat(locale, {timeZone:share.timeZone, month:'long', day:'numeric', weekday:'short'});
    const fullDate = new Intl.DateTimeFormat(locale, {timeZone:share.timeZone, dateStyle:'medium', timeStyle:'short'});
    get('status').textContent = `${copy.zone}: ${share.timeZone}`;
    const groups = new Map();
    for (const slot of share.slots) { const key = day.format(slot.start * 1000); if (!groups.has(key)) groups.set(key, []); groups.get(key).push(slot); }
    if (!groups.size) get('status').textContent = copy.empty;
    for (const [label, slots] of groups) {
      const section = document.createElement('section'), heading = document.createElement('h2'), list = document.createElement('ul');
      heading.textContent = label; section.append(heading, list);
      for (const slot of slots) { const item = document.createElement('li'); item.textContent = `${time.format(slot.start * 1000)}–${time.format(slot.end * 1000)}`; list.append(item); }
      get('times').append(section);
    }
    get('open').href = `wecal://availability#${location.hash.slice(1)}`; get('open').hidden = false; get('copy').hidden = false;
    get('expiry').textContent = `${copy.expiry}: ${fullDate.format(share.expiresAt * 1000)}`;
  } catch { get('status').textContent = copy.invalid; }
}
get('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(location.href); get('copy').textContent = copy.copied; }
  catch { get('status').textContent = copy.failed; }
});
addEventListener('hashchange', render);
setInterval(render, 60000);
render();
