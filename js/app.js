// Only visitors entering from the public portfolio use the portable AI instructions.
const fromPortfolio = new URLSearchParams(location.search).get('via') === 'lab';
function portfolioLinks(root){
  if(!fromPortfolio)return;
  for(const link of root.querySelectorAll('a[href^="https://playa2021git.github.io/"]')){
    const url = new URL(link.href);
    if(['/reinvent-device-guide/','/block2script-prompt-builder/','/reinvent-manual/'].includes(url.pathname)){
      url.searchParams.set('via','lab');
      link.href=url.href;
    }
  }
}
portfolioLinks(document);

const tmLink = '<a class="tm-link" href="https://teachablemachine.withgoogle.com/" target="_blank" rel="noopener">Teachable Machine</a>';
const linkTool = text => text.replace('Teachable Machine', tmLink);

// [V3 category, first trial]
const trials = {
 radioRx:['無線・受信','相手とグループとデータの種類を合わせ、数値42を受信したらハートを表示。送信側にも端末と基板が必要です。'],
 radioTx:['無線・送信','PCと基板を2組用意。両方で同じグループを設定して数値42を送ろう。相手の受信表示で確認。'],
 lamp:['アナログ出力','抵抗・電流・端子を先生に確認。0％、50％、100％で明るさを比べよう。'],
 buttons:['ボタン','Aを押したらハートを表示し、Bで消してみよう。'],
 touch:['ロゴタッチ','金色のロゴに触れたら星を表示。'],
 light:['明るさ','LED面を手で覆う前後の値を比べよう。'],
 temperature:['温度','基板付近の温度を表示しよう。体温計には使えません。'],
 microphone:['音の大きさ','手をたたく前後で値を比べよう。'],
 accelerometer:['傾き・揺れ','基板を左右に傾けて角度を調べよう。'],
 compass:['方角・磁力','方角を表示して本体を回そう。磁石を離して試そう。'],
 pir:['デジタル入力','動いたときにピンがハイになるか確かめよう。静止した人を検出し続けるとは限りません。'],
 soil:['アナログ入力','乾いた土と湿った土でアナログレベル（約0〜100）を測ろう。含水率とは違うよ。'],
 distance:['超音波距離センサ','5V版HC-SR04は外部5V電源・共通GND・Echoの電圧変換が必要。Echoをmicro:bitへ直結しない。 緑の旗で測定開始。「距離を測定できている」ときに「距離（cm）」を表示しよう。測定できないときの0は、近いという意味ではありません。'],
 scale:['重量センサ','Mini ScalesをGrove ShieldのI2Cへ。接続を確認し、空の容器を置いて「今の重さを0 gにする」を1回。未接続と0 gを区別しよう。'],
 led:['5×5パターン','45種類のアイコンから月を選び、表示してから消してみよう。'],
 speaker:['基板音楽','音量を下げ、120 BPMでドレミを各半拍ずつ「終わるまで」で再生。'],
 servo:['サーボ角度','電源と可動範囲を確認し、ぶつからない角度で試そう。'],
 vibrator:['アナログ出力','Grove ShieldのP14・P15・P16から実際の接続を確認。弱い出力から試し、0％で停止。'],
 pump:['デジタル出力','対応モジュールを使い、端子への直結はしません。電源・停止時間・再始動条件を先生と確認。まずLEDで代用しよう。'],
 'ai-image':['TM2Scratch','カメラを許可し、画像モデルのClass名を確かめよう。'],
 'ai-sound':['TM2Scratch','端末のマイクを許可し、音声モデルのClass名を確かめよう。'],
 'ai-pose':['PoseNet2Scratch','カメラを許可し、手首と肩の座標を比べよう。学習済みのポーズ分類モデルは使いません。']
};
const grid = document.querySelector('#device-grid');
const search = document.querySelector('#device-search');
const filters = document.querySelector('#filters');
const count = document.querySelector('#result-count');
const empty = document.querySelector('#empty-state');
const dialog = document.querySelector('#device-dialog');
const dialogContent = document.querySelector('#dialog-content');
let activeFilter = 'all';

const FEATURE_FOCUS = {
  buttons:{x:9,y:59,label:'A・Bボタン'}, touch:{x:29,y:28,label:'タッチロゴ'},
  light:{x:29,y:57,label:'LED画面で明るさを調べる'}, temperature:{x:76,y:51,label:'本体内部で温度を調べる'},
  microphone:{x:34,y:33,label:'マイク'}, accelerometer:{x:72,y:55,label:'加速度センサ'},
  compass:{x:68,y:55,label:'コンパス／磁気センサ'}, led:{x:29,y:57,label:'5×5 LED'},
  speaker:{x:84,y:51,label:'スピーカー'}
};

const SENSOR_CONDITIONS = {
  buttons:['Aボタンを押したら','Bボタンを押したら','AとBを同時に押したら'],
  touch:['ロゴに触ったら','ロゴに触っていなかったら'],
  light:['暗くなったら','明るくなったら','明るさが決めた数字より小さくなったら'],
  temperature:['決めた温度より高くなったら','決めた温度より低くなったら'],
  microphone:['音が大きくなったら','静かになったら'],
  accelerometer:['ゆさぶられたら','傾けたら','落としたら'],
  compass:['北を向いたら','決めた方角を向いたら','磁石が近づいたら'],
  pir:['人の動きを検知したら','人の動きがなくなったら'],
  soil:['土が乾いていたら','土が湿っていたら','水分の数字が決めた値をこえたら'],
  distance:['決めた距離より近づいたら','決めた距離より離れたら'],
  scale:['決めた重さより軽くなったら','決めた重さより重くなったら'],
  radioRx:['数値を受け取ったら','文字列を受け取ったら'],
  'ai-image':['猫を認識したら','決めた物を認識したら'],
  'ai-sound':['拍手を認識したら','決めた音を認識したら'],
  'ai-pose':['手首が肩より上なら','手首が肩より下なら']
};

const matchesFilter = (device, filter) => ({
  all: true, sensor: device.category === 'sensor', actuator: device.category === 'actuator', ai: device.category === 'ai',
  'built-in': device.builtIn, direct: device.connection.includes('直接'), grove: device.connection.includes('Grove'),
  'shield-no': !device.shield, 'shield-yes': device.shield,
  'extension-no': device.category !== 'ai',
  'extension-yes': device.category === 'ai'
}[filter]);

function renderFilters() {
  filters.innerHTML = FILTERS.map(([id,label]) => `<button type="button" data-filter="${id}" aria-pressed="${id === activeFilter}">${label}</button>`).join('');
}

function cardBadges(d) {
  const badges = [`<span class="badge sca-${d.sca.toLowerCase()}">${d.sca === 'AI' ? '🤖 AI' : d.sca + (d.sca === 'S' ? ' センサ' : ' 動かす')}</span>`];
  badges.push(`<span class="badge neutral">${d.category==='ai' ? '端末で判定' : d.builtIn ? '✅ micro:bit内蔵' : d.id==='distance' ? '電圧変換が必要' : d.connection.includes('Grove') ? '🔌 Grove接続' : '🐊 直接接続'}</span>`);
  if (!d.builtIn && d.category !== 'ai') badges.push(`<span class="badge neutral">${d.shield ? '🔌 Shield必要' : 'Shield不要'}</span>`);
  return badges.join('');
}

const deviceImageAlt = d => d.generatedImage
  ? `${d.name}の実物形状を参考にした実写風AIイラスト`
  : `${d.name}${d.builtIn ? 'が内蔵されたmicro:bit V2' : 'の実物写真'}`;

const deviceImageNote = d => d.generatedImage
  ? '実物の特徴を保った実写風AIイラスト'
  : d.builtIn ? '赤い印の機能が内蔵' : d.category === 'ai' ? 'AIの学習場面' : '外部デバイス';

const microbitDiagram = focus => {
  const points = {buttons:[[19,50],[81,50]],touch:[[50,30]],light:[[50,51]],led:[[50,51]],microphone:[[62,34]]};
  const label = FEATURE_FOCUS[focus]?.label || 'micro:bit';
  const marks = (points[focus] || []).map(([x,y]) => `<i class="photo-circle" style="left:${x}%;top:${y}%"></i>`).join('');
  return `<figure class="microbit-real-photo"><div class="photo-frame"><img src="assets/devices/microbit-user-photo.png" alt="micro:bit V2の表面。ユーザー提供の製品写真">${marks}</div><figcaption>${points[focus] ? '↑ 丸印：' + label : label + '（裏側の部品です。この表面写真には写っていません）'}</figcaption></figure>`;
};

function renderDevices() {
  const term = search.value.trim().toLowerCase();
  const visible = DEVICES.filter(d => matchesFilter(d, activeFilter) && `${d.name} ${d.description} ${d.connection} ${d.targets} ${trials[d.id].join(' ')} ${d.ideas.join(' ')}`.toLowerCase().includes(term));
  count.textContent = `${visible.length}個のデバイス`;
  empty.hidden = visible.length > 0;
  grid.innerHTML = visible.map(d => `<article class="device-card">
    <div class="device-visual ${d.category} ${FEATURE_FOCUS[d.id] ? 'feature-map' : ''}">${d.builtIn ? microbitDiagram(d.id) : d.image ? `<img src="${d.image}" alt="${deviceImageAlt(d)}">` : `<span aria-hidden="true">${d.icon}</span>`}<small>${d.builtIn ? '本体のどこにあるか分かる模式図' : deviceImageNote(d)}</small></div>
    <div class="device-body"><div class="badges">${cardBadges(d)}</div><h3>${d.name}</h3><p>${d.description}</p>
    <ul class="card-facts"><li><span>接続</span><b>${linkTool(d.connection)}</b></li>${d.ports.length ? `<li><span>おすすめ</span><b>${d.ports.join(' + ')}</b></li>` : ''}<li><span>V3</span><b>${trials[d.id][0]}</b></li></ul>
    <button type="button" class="detail-button" data-device="${d.id}">詳しく見る</button></div></article>`).join('');
}

function portGraphic(d) {
  if (d.category==='ai') return '<div class="port-card">端末のカメラ・マイクを使用</div>';
  if (d.id==='vibrator') return '<div class="port-card">P14 / P15 / P16 のいずれかを確認</div>';
  if (!d.ports.length) return `<div class="port-card"><span>${d.builtIn ? '✅ つなぐ線はありません' : '🔌 Grove Shieldの表示を確認'}</span></div>`;
  const rows = d.ports.map((p,i) => `<div><b>${p}</b><span>${d.portRoles ? d.portRoles[i] : d.name}</span></div>`).join('');
  return `<div class="port-card"><strong>おすすめポート</strong>${rows}<p>${d.portsRequired === 2 ? '仮想基板はTrig=P0、Echo=P1。実機ではP0～P2の別々の端子を選びます。' : 'P0が使用中なら、P1やP2など空いているポートへ変更できます。'}</p></div>`;
}

function openDevice(id) {
  const d = DEVICES.find(item => item.id === id); if (!d) return;
  const focus = FEATURE_FOCUS[d.id];
  const focusMarker = focus ? `<span class="feature-marker" style="--focus-x:${focus.x}%;--focus-y:${focus.y}%"><b></b><em>${focus.label}</em></span>` : '';
  dialogContent.innerHTML = `<div class="detail-hero"><div class="detail-visual ${d.category} ${focus ? 'feature-map' : ''}">${d.builtIn ? microbitDiagram(d.id) : d.image ? `<img src="${d.image}" alt="${d.generatedImage ? deviceImageAlt(d) : `${d.name}の実物写真`}">` : `<span aria-hidden="true">${d.icon}</span>`}<small>${d.builtIn ? '黄色く光る部分が、この機能の場所です（オリジナル模式図）' : d.generatedImage ? '実物の特徴を保った実写風AIイラスト' : d.image ? '実物写真' : '画像準備中'}</small></div><div><div class="badges">${cardBadges(d)}</div><h2 id="dialog-title">${d.name}</h2><p>${d.description}</p>${d.builtIn ? `<div class="built-in-insight"><b>${id.startsWith('radio')?'受信・送信には相手が必要です':'✅ 外部デバイスはいりません'}</b><span>${d.builtInNote || 'この機能はmicro:bit本体に内蔵されています。'}</span></div>` : ''}</div></div>
    <div class="detail-grid"><section><h3>何ができる？</h3><p>${d.description}。${d.ideas.map(x => `「${x}」`).join('、')}などに使えます。</p></section><section><h3>必要なもの</h3><div class="parts-visual">${d.parts.map((p,i) => `${i ? '<b>＋</b>' : ''}<span><i>${p.includes('micro:bit') ? '🧠' : p.includes('Shield') ? '🔌' : d.icon}</i>${linkTool(p)}</span>`).join('')}</div></section>
    <section><h3>Shieldは？</h3><p class="big-answer">${d.shield ? '🔌 必要' : '✅ 不要'}</p><p>${d.category==='ai' ? 'AIの判定は端末側で行います。' : d.shield ? 'Grove Shieldをmicro:bitに取り付けてから使います。' : id==='distance' ? 'Echoは電圧変換回路を通してください。' : d.builtIn ? 'micro:bitの中に入っているので、そのまま使えます。' : 'micro:bit側へ直接つなぎます。'}</p></section><section><h3>どこにつなぐ？</h3>${portGraphic(d)}</section>
    <section class="first-test"><h3>V3 ｜ ${trials[id][0]}</h3><p>${trials[id][1]}</p><a href="https://playa2021git.github.io/block2script-v3/" target="_blank" rel="noopener">Block2Script V3 を開く ↗</a></section>
    <section><h3>💡 こんなの作れるかも！</h3><ul class="idea-list">${d.ideas.map(x=>`<li>${x}</li>`).join('')}</ul></section></div>
    <p class="source-link">${d.category==='ai' ? '<a href="#ai" class="ai-help">AIの使い方を見る</a>' : `製品情報：<a href="${d.source}" target="_blank" rel="noreferrer">公式・商品ページを開く</a>`}${d.generatedImage ? '<br>画像は実物の形状・端子数・基板色を参考に制作した実写風AIイラストです。' : ''}</p>`;
  dialogContent.querySelector('.ai-help')?.addEventListener('click', () => dialog.close());
  portfolioLinks(dialogContent);
  dialog.showModal(); document.body.classList.add('modal-open');
}

filters.addEventListener('click', e => { const button = e.target.closest('[data-filter]'); if (!button) return; activeFilter = button.dataset.filter; renderFilters(); renderDevices(); });
search.addEventListener('input', renderDevices);
grid.addEventListener('click', e => { const button = e.target.closest('[data-device]'); if (button) openDevice(button.dataset.device); });
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => document.body.classList.remove('modal-open'));
document.querySelectorAll('[data-filter-link]').forEach(a => a.addEventListener('click', () => { activeFilter = a.dataset.filterLink; renderFilters(); renderDevices(); }));

const menuButton = document.querySelector('.menu-button');
menuButton.addEventListener('click', () => { const open = menuButton.getAttribute('aria-expanded') === 'true'; menuButton.setAttribute('aria-expanded', String(!open)); document.querySelector('#main-nav').classList.toggle('open', !open); });
document.querySelectorAll('#main-nav a').forEach(a => a.addEventListener('click', () => { menuButton.setAttribute('aria-expanded','false'); document.querySelector('#main-nav').classList.remove('open'); }));

const sensorSelect = document.querySelector('#sensor-select');
const sensor2Select = document.querySelector('#sensor2-select');
const actuatorSelect = document.querySelector('#actuator-select');
const conditionSelect = document.querySelector('#condition-select');
const builderSensors = DEVICES.filter(d => d.category === 'sensor' || d.category === 'ai');
const builderActuators = DEVICES.filter(d => d.category === 'actuator');
sensorSelect.innerHTML = builderSensors.map(d => `<option value="${d.id}">${d.icon} ${d.name}</option>`).join('');
sensor2Select.innerHTML += builderSensors.map(d => `<option value="${d.id}">${d.icon} ${d.name}</option>`).join('');
actuatorSelect.innerHTML = builderActuators.map(d => `<option value="${d.id}">${d.icon} ${d.name}</option>`).join('');
sensorSelect.value = 'soil'; actuatorSelect.value = 'pump'; conditionSelect.value = '乾いていたら';

function updateConditionOptions() {
  const first = SENSOR_CONDITIONS[sensorSelect.value] || ['変化したら'];
  const second = sensor2Select.value ? (SENSOR_CONDITIONS[sensor2Select.value] || ['変化したら']) : [];
  const options = second.length
    ? first.slice(0,2).flatMap(a => second.slice(0,2).map(b => `「${a}」かつ「${b}」`))
    : first;
  const previous = conditionSelect.value;
  conditionSelect.innerHTML = options.map(value => `<option value="${value}">${value}</option>`).join('');
  conditionSelect.value = options.includes(previous) ? previous : options[0];
}

function syncSecondSensorChoices() {
  [...sensor2Select.options].forEach(option => {
    option.disabled = option.value !== '' && option.value === sensorSelect.value;
  });
  if (sensor2Select.value === sensorSelect.value) sensor2Select.value = '';
}

function updateBuilder() {
  const s = DEVICES.find(d => d.id === sensorSelect.value), s2 = sensor2Select.value ? DEVICES.find(d => d.id === sensor2Select.value) : null, a = DEVICES.find(d => d.id === actuatorSelect.value), condition = conditionSelect.value;
  const sensorNames = s2 ? `${s.name}<small>＋ ${s2.name}</small>` : s.name;
  document.querySelector('#result-flow').innerHTML = `<div><b>S</b><span>${s.icon}${s2 ? s2.icon : ''}</span><strong>${sensorNames}</strong></div><i>→</i><div><b>C</b><span>🧠</span><strong>Block2Script V3<small>${condition}</small></strong></div><i>→</i><div><b>A</b><span>${a.icon}</span><strong>${a.name}</strong></div>`;
  const knownTitles = {'soil:pump':'自動水やり装置が作れそう！','pir:servo':'人が来ると開くドアが作れそう！','distance:servo':'近づくと開くドアが作れそう！'};
  const catWater = [s,s2].filter(Boolean).some(x=>x.id==='ai-image') && [s,s2].filter(Boolean).some(x=>x.id==='scale') && a.id==='pump';
  document.querySelector('#idea-title').textContent = catWater ? '猫が来て、水皿が空なら水を入れる仕組みが作れそう！' : knownTitles[`${s.id}:${a.id}`] || `${s.description.replace('調べる','調べて')}、${a.description.replace('知らせる','知らせる')}仕組みが作れそう！`;
  const parts = [...new Set(['micro:bit V2','PC・データ用USB',...s.parts.filter(x=>x!=='micro:bit'),...(s2 ? s2.parts.filter(x=>x!=='micro:bit') : []),...a.parts.filter(x=>x!=='micro:bit')])];
  document.querySelector('#parts-list').innerHTML = parts.map(x=>`<li>✓ ${linkTool(x)}</li>`).join('');
  const chosen=[s,s2,a].filter(Boolean);
  const maker=new URL('https://playa2021git.github.io/block2script-prompt-builder/');
  if(fromPortfolio)maker.searchParams.set('via','lab');
  maker.searchParams.set('devices',chosen.map(d=>d.id).join(','));
  document.querySelector('#to-maker').href=maker.href;
  const assignments=[];
  let next=0;
  // Reserve the two-pin distance module before assigning one-pin devices.
  if(chosen.some(d=>d.id==='distance')){
    assignments.push(['P0','HC-SR04 Trig'],['P1','HC-SR04 Echo']);
    next=2;
  }
  for(const d of chosen){
    if(d.id==='scale') assignments.push(['I2C',d.name]);
    else if(d.id==='vibrator') assignments.push(['P14',d.name]);
    else if(d.id==='pump'||d.portsRequired===1) assignments.push([next<3?'P'+next++:'不足',d.name]);
  }
  while(next<3)assignments.push(['P'+next++,'空き']);
  document.querySelector('#port-plan').innerHTML=assignments.map(([p,n])=>`<div class="${n==='空き'?'free':''}"><b>${p}</b><span>${n}</span></div>`).join('');
  const warning=document.querySelector('#builder-warning');
  warning.hidden=!assignments.some(([p])=>p==='不足');
  if(!warning.hidden)warning.textContent='P0・P1・P2が足りません。部品を減らして先生と配線を確認しよう。';
  document.querySelector('#tips').textContent='V3の構成例。実際の端子と電源は先生と確認。'+chosen.filter(d=>['distance','ai-pose','pump','vibrator'].includes(d.id)).map(d=>trials[d.id][1]).join(' ');

}
sensorSelect.addEventListener('change',()=>{ syncSecondSensorChoices(); updateConditionOptions(); updateBuilder(); });
sensor2Select.addEventListener('change',()=>{ updateConditionOptions(); updateBuilder(); });
[actuatorSelect,conditionSelect].forEach(x=>x.addEventListener('change',updateBuilder));

renderFilters(); renderDevices(); syncSecondSensorChoices(); updateConditionOptions(); updateBuilder();
