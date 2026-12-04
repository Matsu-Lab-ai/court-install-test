// ==UserScript==
// @name         空きコート検索 家族用 β2
// @namespace    urn:kumamoto-court:mock:family
// @version      3.0.0-beta.2
// @description  模擬データ・模擬天気専用。予約サイト通信・実予約・電話発信なし。
// @match        https://matsu-lab-ai.github.io/court-install-test/family-beta2.html*
// @grant        none
// @run-at       document-end
// @noframes
// ==/UserScript==
(()=>{'use strict';
  const VERSION='3.0.0-beta.2';
  if(window.top!==window.self||location.origin!=='https://matsu-lab-ai.github.io'||location.pathname!=='/court-install-test/family-beta2.html'||document.getElementById('kt-search')||!document.getElementById('test'))return;
  const fixed=[
    ['熊本市田迎公園運動施設(浜線健康パーク)','浜線健康パーク'],
    ['熊本市託麻スポーツセンター','託麻'],
    ['熊本市城南総合スポーツセンター','城南'],
    ['熊本市植木中央公園運動施設','植木中央公園'],
    ['熊本市城山公園運動施設','城山公園']
  ];
  const norm=s=>(s||'').normalize('NFKC').replace(/\s+/g,' ').trim();
  const compact=s=>norm(s).replace(/\s/g,'');
  const identity=s=>compact(s).replace(/^熊本市/,'');
  function facilityInfo(text){
    const full=norm(text),id=identity(full);
    const known=fixed.find(([f])=>identity(f)===id);
    return {id,full,name:known?known[1]:full.replace(/^熊本市/,'')};
  }
  const PREFKEY='court-mock-family-kt-city-facilities-v1';
  const HOURKEY='court-mock-family-kt-default-hours-v1';
  const GUIDEKEY='court-mock-family-kt-welcome-seen-v1';
  function needsGuide(){try{return localStorage.getItem(GUIDEKEY)!=='1'&&!preferences()&&!validHours(JSON.parse(localStorage.getItem(HOURKEY)||'null'));}catch(_){return false;}}
  function markGuideSeen(){try{localStorage.setItem(GUIDEKEY,'1');}catch(_){}}
  function validHours(p){return !!(p&&Number.isInteger(p.from)&&Number.isInteger(p.to)&&p.from>=0&&p.to<=24&&p.from<p.to);}
  function defaultHours(){try{const p=JSON.parse(localStorage.getItem(HOURKEY)||'null');if(validHours(p))return p;}catch(_){}return {from:19,to:22};}
  function saveHours(p){if(!validHours(p))throw Error('時間帯が不正です');localStorage.setItem(HOURKEY,JSON.stringify({from:p.from,to:p.to}));}

  function validPreferences(p){
    return !!(p&&Array.isArray(p.primary)&&Array.isArray(p.extra)&&p.primary.length>=1&&p.primary.length<=5&&p.primary.length+p.extra.length<=10&&[...p.primary,...p.extra].every(x=>typeof x==='string'&&x.length>0)&&new Set([...p.primary,...p.extra]).size===p.primary.length+p.extra.length);
  }
  function preferences(){try{const p=JSON.parse(localStorage.getItem(PREFKEY)||'null');return validPreferences(p)?p:null;}catch(_){return null;}}
  function selectedFacilities(entries,dateCount,guest=false,prefs=null){
    if(prefs){
      if(!validPreferences(prefs)||![1,2].includes(dateCount))return null;
      const ids=dateCount===1?[...prefs.primary,...prefs.extra]:prefs.primary;
      const chosen=ids.map(id=>entries.find(e=>e.facility.id===id));
      return chosen.every(Boolean)?chosen:null;
    }
    if(guest){
      if(![1,2].includes(dateCount))return null;
      const chosen=fixed.map(([full])=>entries.find(e=>e.facility.id===identity(full)));
      return chosen.every(Boolean)?chosen:null;
    }
    if(dateCount===1){
      if(entries.length<1||entries.length>10)return null;
      return entries;
    }
    if(dateCount!==2)return null;
    const chosen=fixed.map(([full])=>entries.find(e=>e.facility.id===identity(full)));
    return chosen.every(Boolean)?chosen:null;
  }
  const pad=n=>String(n).padStart(2,'0');
  const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  function dayOffset(n){const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return d;}
  function maxDate(){const d=dayOffset(0),day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+1);const last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();d.setDate(Math.min(day,last));d.setDate(d.getDate()-1);return d;}
  function dateInfo(value){const d=new Date(value+'T12:00:00');const suffix=value===iso(dayOffset(0))?' 今日':value===iso(dayOffset(1))?' 明日':value===iso(dayOffset(2))?' 明後日':'';return {key:`${d.getFullYear()}/${d.getMonth()+1}/${d.getDate()}`,md:`${d.getMonth()+1}/${d.getDate()}`,title:`${d.getMonth()+1}月${d.getDate()}日（${'日月火水木金土'[d.getDay()]}）${suffix}`};}
  function datesNow(){return [1,2].map(n=>dateInfo(iso(dayOffset(n))));}
  const host=document.createElement('div');host.id='kt-search';host.style.setProperty('display','none','important');document.documentElement.appendChild(host);
  const root=host.attachShadow({mode:'open'});
  root.innerHTML=`<style>:host{position:fixed;left:10px;right:10px;bottom:88px;z-index:2147483647;font-family:-apple-system,BlinkMacSystemFont,sans-serif;font-size:16px;color:#18251f}button{font:inherit;border:0;border-radius:12px;padding:12px 15px;cursor:pointer}#start{background:#166443;color:white;font-weight:700;box-shadow:0 3px 14px #0004}#panel{position:fixed;inset:auto 10px 100px 10px;box-sizing:border-box;max-height:58vh;max-height:min(62dvh,calc(100dvh - 120px));display:flex;flex-direction:column;overflow:hidden;background:#fff;color:#16251e;border:1px solid #bdd4c7;border-radius:16px;padding:0;box-shadow:0 5px 25px #0005}#body{min-height:0;flex:1 1 auto;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:0 16px 12px}#footer{flex:0 0 auto;padding:8px 12px;border-top:1px solid #dce7df;background:#fff}#closeBottom{width:100%;min-height:44px;background:#166443;color:#fff;font-weight:700;touch-action:manipulation}#panel[hidden],#actions[hidden],#settings[hidden]{display:none}#actions{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px;align-items:stretch}#actions button{min-height:48px;box-sizing:border-box;touch-action:manipulation}#start{min-width:0;padding:10px 8px;white-space:normal;line-height:1.25}#custom{padding:10px 12px;white-space:nowrap}#custom{background:#e9efeb;color:#163a28;font-weight:700;box-shadow:0 3px 14px #0003}#settings{margin-top:12px}#settings label{display:block;font-size:14px;margin:10px 0 4px}#settings input,#settings select{font:inherit;box-sizing:border-box;max-width:100%;min-height:42px;padding:6px;border:1px solid #a7bcb0;border-radius:8px;background:#fff;color:#16251e}#settings input{width:100%}#hours{display:flex;gap:8px;align-items:center}#hours select{flex:1;min-width:0}#go{width:100%;margin-top:14px;background:#166443;color:white;font-weight:700}#note{font-size:13px;color:#52645a;margin-top:8px}#error{color:#a12620;font-size:14px;margin-top:8px}#bar{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:700;padding:10px 12px;border-bottom:1px solid #dce7df;background:#fff}#close{flex-shrink:0;min-height:44px;background:#e9efeb;color:#163a28;padding:8px 12px;touch-action:manipulation}#output{white-space:pre-wrap;overflow-wrap:anywhere;font-size:16px;line-height:1.5;margin:12px 0 0}#status{font-size:14px;color:#52645a;margin-top:8px}#panel.result{max-height:76vh;max-height:min(78dvh,calc(100dvh - 135px));bottom: max(88px,env(safe-area-inset-bottom));background:#f2f6f3}#panel.result #body{padding:0 10px 8px}#panel.result #output{white-space:normal;margin:8px 0 0;font-size:14px;line-height:1.35}#panel.result #status{padding:0 4px;margin:8px 0;font-size:13px;overflow-wrap:anywhere}#panel.result #footer{padding:6px 12px}#panel.result #closeBottom{padding:9px;min-height:44px}.kt-range{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px;font-size:16px;font-weight:700;padding:4px 4px 8px}.kt-legend{font-size:11px;font-weight:500;color:#3e6450}.kt-day{margin:0 0 10px}.kt-day h3{margin:0;padding:8px 9px;font-size:15px;background:#166443;color:#fff;border-radius:9px 9px 0 0}.kt-place{background:#fff;border:1px solid #dce7df;border-top:0;padding:6px 9px}.kt-place:last-child{border-radius:0 0 9px 9px}.kt-place h4{font-size:14px;font-weight:700;margin:0 0 3px;overflow-wrap:anywhere}.kt-slot{display:grid;grid-template-columns:minmax(88px,auto) minmax(0,1fr);column-gap:8px;align-items:baseline;padding:3px 4px;border-radius:5px}.kt-slot+.kt-slot{margin-top:2px}.kt-time{font-variant-numeric:tabular-nums;white-space:nowrap;font-weight:600}.kt-court{overflow-wrap:anywhere;min-width:0}.kt-long{background:#e5f4e9;color:#155637}.kt-long .kt-time{font-weight:750}.kt-empty{margin:0;background:#fff;border:1px solid #dce7df;padding:8px;border-radius:0 0 9px 9px}.kt-summary{padding:8px 7px;color:#52645a;font-size:12px;line-height:1.5;overflow-wrap:anywhere}.kt-summary p{margin:2px 0}.kt-warning{color:#a12620;font-weight:700}.kt-place-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:3px}.kt-place-head h4{flex:1;min-width:0;margin:0}.kt-phone{display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;min-height:44px;padding:0 12px;border-radius:9px;background:#166443;color:#fff;font-weight:700;font-size:14px;text-decoration:none;touch-action:manipulation;box-sizing:border-box}.kt-place-head{flex-wrap:wrap;gap:6px}.kt-place-head h4{flex:1 1 110px}.kt-book-actions{display:flex;align-items:center;gap:5px;flex:0 0 auto;margin-left:auto}.kt-book-actions .kt-phone,.kt-apply{min-height:44px;padding:0 9px;white-space:nowrap;font-size:13px}.kt-apply{display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:9px;background:#2e5d98;color:white;font-weight:700;text-decoration:none;touch-action:manipulation;box-sizing:border-box;cursor:pointer}.kt-apply:focus-visible,.kt-phone:focus-visible{outline:2px solid #1d4478;outline-offset:2px}#resume{display:none;background:#166443;color:white;font-weight:700;box-shadow:0 3px 14px #0004}#actions.booking:not([hidden]){display:flex;justify-content:flex-end}#actions.booking #start,#actions.booking #custom,#actions.booking #personal{display:none}#actions.booking #resume{display:block}.kt-phone-info{font-size:11px;color:#52645a;margin:2px 0 0;line-height:1.3}.kt-phone-missing{font-size:12px;color:#52645a;flex-shrink:0}
/* 日時指定中はフォームのみスクロールし、検索ボタンと閉じるボタンは固定。 */
#panel.custom{inset:auto;left:var(--kt-panel-left,10px);top:var(--kt-panel-top,12px);width:var(--kt-panel-width,calc(100vw - 20px));max-height:var(--kt-panel-height,calc(100vh - 24px));max-height:var(--kt-panel-height,calc(100dvh - 24px));}
#panel.custom #body{padding:0 12px 10px}
#panel.custom #settings{margin-top:4px}
#panel.custom #settings label{margin:6px 0 3px}
#panel.custom #output:empty{display:none}
#panel.custom #status{margin:6px 0 4px}
#footerActions{display:flex;gap:8px;align-items:stretch}
#panel:not(.custom) #go,#panel:not(.custom) #error,#error:empty{display:none}
#panel.custom #go{flex:1;min-width:0;width:auto;min-height:48px;margin:0;padding:10px 8px;touch-action:manipulation}
#panel.custom #closeBottom{flex:0 0 auto;width:auto;background:#e9efeb;color:#163a28;padding:10px 12px}
#panel.custom #error{margin:0 0 6px;overflow-wrap:anywhere}
#personal{background:#e9efeb;color:#163a28;padding:8px 11px;font-size:19px;box-shadow:0 3px 14px #0003}
#prefs[hidden],#dateFields[hidden]{display:none}#prefs .kt-setting-row{display:grid;grid-template-columns:minmax(0,1fr) 112px;align-items:center;gap:7px;padding:8px 0;border-bottom:1px solid #e3ebe5;font-size:14px}#prefs .kt-setting-row select{width:100%;font-size:13px;padding:3px}#prefs p{font-size:13px;line-height:1.5;margin:6px 0}#prefCount{font-weight:700;color:#166443}#prefReset{background:#e9efeb;color:#163a28;font-size:13px;margin:10px 0;min-height:44px}#prefLegacy{background:#e9efeb;color:#163a28;font-size:13px;margin:10px 0;min-height:44px}
#quickHours{display:block;font-size:11px;font-weight:500;line-height:1.35;margin-top:2px;white-space:normal}#basicHours{padding:8px 10px;background:#f2f6f3;border:1px solid #dce7df;border-radius:9px;margin:4px 0 12px}#basicHours strong{font-size:15px}#basicHourFields{display:flex;gap:8px;align-items:center;margin:7px 0}#basicHourFields select{flex:1;min-width:0}#basicReset{background:#e9efeb;color:#163a28;font-size:13px;min-height:44px;padding:7px 10px}#basicHint{font-size:12px;color:#52645a}
#guide[hidden]{display:none}#guide{font-size:14px;line-height:1.5}#guide h2{font-size:20px;color:#166443;margin:8px 0}#guide p{margin:6px 0 12px}#guide ol{padding-left:23px;margin:8px 0}#guide li{padding:5px 0 9px}#guide li strong{display:block;color:#166443}#guide .guide-note{font-size:12px;background:#f2f6f3;padding:10px;border-radius:8px;color:#41564b}

.kt-wx{margin:6px 0 2px;padding:7px 8px;background:#edf4f7;border-radius:8px;color:#254554;font-size:12px;line-height:1.45}.kt-wx-top{display:flex;align-items:center;gap:5px;flex-wrap:wrap}.kt-wx-line{flex:1;min-width:0;overflow-wrap:anywhere}.kt-wx-toggle{font-size:12px;font-weight:700;padding:8px 9px;min-height:36px;background:#fff;color:#254554;border:1px solid #c1d5df;border-radius:7px;white-space:nowrap;flex-shrink:0}.kt-wx-detail[hidden]{display:none}.kt-wx-detail{padding-top:7px;margin-top:5px;border-top:1px solid #c1d5df}.kt-wx-grid{display:grid;grid-template-columns:1fr 1.4fr .7fr .7fr .9fr;gap:1px;font-size:11px;text-align:center;align-items:center}.kt-wx-grid span{padding:5px 1px;background:#fff;border-radius:3px;overflow-wrap:anywhere}.kt-wx-grid .kt-wx-label{font-weight:700;background:#dce8ee}.kt-wx-alert{color:#92400e;font-weight:700}.kt-wx-note{font-size:11px;margin:5px 0;color:#425762}.kt-wx a{color:#205e85;text-decoration:underline}

.kt-wx-toggle{min-height:44px}.kt-mock-progress{padding:10px;background:#edf4ee;border-radius:10px}.kt-mock-progress progress{width:100%;accent-color:#166443}
</style><div id="actions"><button id="start">🎾 空きコート検索<span id="quickHours"></span></button><button id="custom">日時指定</button><button id="personal" type="button" aria-label="基本検索・お気に入り施設設定" title="基本検索・お気に入り施設設定">⚙</button><button id="resume" type="button">検索結果に戻る</button></div><section id="panel" hidden><div id="bar"><span>🎾 市・県・益城（模擬）</span><button id="close">閉じる</button></div><div id="body"><div id="status"></div><div id="output"></div><section id="guide" hidden><h2>🎾 はじめての方へ</h2><p>熊本市・熊本県・益城町の模擬空きコートと模擬天気をまとめて確認できます。ログインは不要です。</p><ol><li><strong>基本検索時間を設定</strong>普段テニスをする時間を選びます。初期値は19〜22時です。</li><li><strong>お気に入り施設を設定</strong>熊本市のよく使う施設を優先5施設まで、1日検索用の追加施設と合わせて10施設まで登録できます。県・益城町も検索します。</li><li><strong>空きコート検索を押す</strong>明日・明後日の空き状況をまとめて確認。別の日は「日時指定」、設定変更は「⚙」から。</li></ol><p class="guide-note">設定はこのSafariに保存されます。この版の空き状況はすべて架空です。電話・申込みも練習操作で、実際の予約は行いません。</p><p>設定せずに従来の条件で使うこともできます。</p></section><div id="settings" hidden><div id="dateFields"><label for="date1">検索日</label><input id="date1" type="date"><label for="date2">追加検索日（最大5施設）</label><input id="date2" type="date"><label for="from">時間帯（1時間単位）</label><div id="hours"><select id="from" aria-label="開始時刻"></select>〜<select id="to" aria-label="終了時刻"></select></div><div id="note">今日から約1ヶ月以内。1日指定：お気に入り全施設（最大10）。2日指定：従来の5施設。県の●も抽出（要問合せ）。</div></div><div id="prefs" hidden><section id="basicHours"><strong>基本検索時間</strong><p>ワンタップ検索と日時指定画面の初期値に使用します。</p><div id="basicHourFields"><select id="basicFrom" aria-label="基本開始時刻"></select>〜<select id="basicTo" aria-label="基本終了時刻"></select></div><button id="basicReset" type="button">19〜22時に戻す</button><p id="basicHint">日時指定で一時的に変えても基本時間は変わりません。</p></section><strong>お気に入り施設</strong><p>優先：1〜5施設（1日・2日検索共通）。追加：1日検索のみ（合計10施設まで）。</p><p id="prefCount" aria-live="polite"></p><p id="prefMissing"></p><div id="prefList"></div><button id="prefReset" type="button">従来の主要5施設に戻す</button> <button id="prefLegacy" type="button">施設設定を解除</button><p>設定はこの端末のSafariに保存します。</p></div></div></div><div id="footer"><div id="error" role="alert"></div><div id="footerActions"><button id="go" type="button">指定条件で検索</button><button id="closeBottom" type="button">閉じる</button></div></div></section>`;
  const $=id=>root.getElementById(id);
  // Safari のアドレスバー開閉・ズーム・スクロール後も実際の可視領域内に固定する。
  // body 配下の transform やスクロールコンテナの影響を避けるため html 直下に配置。
  const setHost=(name,value)=>host.style.setProperty(name,value,'important');
  setHost('position','fixed');setHost('z-index','2147483647');
  setHost('right','auto');setHost('bottom','auto');setHost('margin','0');
  setHost('transform','none');setHost('box-sizing','border-box');
  let positionFrame=0;
  function positionActions(){
    positionFrame=0;
    const vv=window.visualViewport;
    const x=vv?.offsetLeft||0,y=vv?.offsetTop||0;
    const w=vv?.width||window.innerWidth,h=vv?.height||window.innerHeight;
    const width=Math.max(1,Math.min(420,w-20));
    setHost('width',width+'px');
    setHost('left',(x+(w-width)/2)+'px');
    setHost('--kt-panel-left',(x+(w-width)/2)+'px');
    setHost('--kt-panel-top',(y+12)+'px');
    setHost('--kt-panel-width',width+'px');
    setHost('--kt-panel-height',Math.max(0,h-24)+'px');
    const height=$('actions').offsetHeight||48;
    const clearance=Math.min(88,Math.max(12,h-height-12));
    setHost('top',(y+Math.max(8,h-height-clearance))+'px');
  }
  function schedulePosition(){if(!positionFrame)positionFrame=requestAnimationFrame(positionActions);}
  positionActions();
  window.addEventListener('scroll',schedulePosition,{passive:true});
  window.addEventListener('resize',schedulePosition,{passive:true});
  window.addEventListener('pageshow',schedulePosition);
  window.visualViewport?.addEventListener('resize',schedulePosition,{passive:true});
  window.visualViewport?.addEventListener('scroll',schedulePosition,{passive:true});
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(schedulePosition).observe($('actions'));

  
  function show(status,output=''){const reset=$('panel').hidden||$('output').textContent!==output;$('panel').classList.remove('result','custom');$('panel').hidden=false;$('actions').hidden=true;$('settings').hidden=true;$('guide').hidden=true;$('closeBottom').textContent='閉じる';$('status').textContent=status;$('output').textContent=output;if(reset)$('body').scrollTop=0;}
  function parseResult(output){
    const lines=output.split('\n'),result={range:lines.shift()||'',days:[],summary:[]};
    let day=null,place=null,summary=false;
    for(const line of lines){
      const t=line.trim();if(!t)continue;
      if(/^─+$/.test(t)){summary=true;continue;}
      if(summary){result.summary.push(t);continue;}
      if(t.startsWith('■ ')){day={title:t.slice(2),places:[],notes:[]};result.days.push(day);place=null;continue;}
      const m=t.match(/^【(.+)】$/);
      if(m&&day){place={name:m[1],rows:[]};day.places.push(place);continue;}
      const slot=t.match(/^(\d+)〜(\d+)時\s+(.+)$/);
      if(slot&&place){place.rows.push({time:slot[1]+'〜'+slot[2]+'時',court:slot[3],long:+slot[2]-+slot[1]>=2});continue;}
      if(day)day.notes.push(t);else result.summary.push(t);
    }
    return result;
  }
  function wxToday(){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day;}
  function wxDate(key){const m=String(key||'').match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/);return m?m[1]+'-'+pad(m[2])+'-'+pad(m[3]):'';}
  function wxHours(rows){const hours=new Set();for(const row of rows||[]){const m=String(row.time).match(/^(\d+)〜(\d+)時$/);if(!m)continue;const a=+m[1],b=+m[2];if(a>=0&&b<=24&&a<b)for(let h=a;h<b;h++)hours.add(h);}return [...hours].sort((a,b)=>a-b);}
  function wxForecastDay(date){const diff=(Date.parse(date+'T00:00:00Z')-Date.parse(wxToday()+'T00:00:00Z'))/86400000;return Number.isInteger(diff)&&diff>=0&&diff<16;}
  function wxDescribe(code,day){if(!Number.isInteger(code))return {icon:'—',name:'不明',rank:-1};if(code===0)return {icon:day===0?'🌙':'☀️',name:'晴れ',rank:0};if(code===1)return {icon:day===0?'🌙':'🌤️',name:'おおむね晴れ',rank:1};if(code===2)return {icon:day===0?'☁️':'⛅',name:'晴れ時々くもり',rank:2};if(code===3)return {icon:'☁️',name:'くもり',rank:3};if([45,48].includes(code))return {icon:'🌫️',name:'霧',rank:4};if([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code))return {icon:'🌧️',name:'雨',rank:5};if([71,73,75,77,85,86].includes(code))return {icon:'❄️',name:'雪',rank:6};if([95,96,99].includes(code))return {icon:'⛈️',name:'雷雨',rank:7};return {icon:'—',name:'不明',rank:-1};}
  function wxAggregate(rows){const values=k=>rows.map(r=>r[k]).filter(Number.isFinite);const ts=values('temp'),rs=values('rain'),ws=values('wind');const complete=rows.length>0&&rows.every(r=>r.weather.rank>=0&&Number.isFinite(r.temp)&&Number.isFinite(r.wind)&&Number.isFinite(r.rain));return {weather:rows.map(r=>r.weather).reduce((a,b)=>b.rank>a.rank?b:a,{icon:'—',name:'不明',rank:-1}),temp:ts.length?Math.round(Math.min(...ts))===Math.round(Math.max(...ts))?String(Math.round(ts[0])):Math.round(Math.min(...ts))+'〜'+Math.round(Math.max(...ts)):'—',rain:rs.length?Math.round(Math.max(...rs)):null,wind:ws.length?Math.round(Math.max(...ws)*10)/10:null,complete,any:rows.some(r=>r.weather.rank>=0||Number.isFinite(r.temp)||Number.isFinite(r.rain)||Number.isFinite(r.wind))};}

  const wxOpen=new Set();
  let activeScenario='normal';
  function mockWeather(name,day,h,scenario){
    const seed=hash(`${day.key}/${name}/weather`), n=hash(`${day.key}/${name}/${h}`);
    const month=Number(day.key.split('/')[1]);
    const base=[0,8,9,13,18,22,25,29,30,26,21,15,10][month]||15;
    const rainy=scenario==='rain'||seed%5===0;
    const rain=rainy?60+n%36:5+n%31;
    const wind=Math.round((rainy?4+n%45/10:1+n%35/10)*10)/10;
    const code=rainy?61:seed%3===0?3:seed%3===1?0:2;
    return {h,weather:wxDescribe(code,h>=7&&h<18?1:0),temp:base+Math.round(4*Math.cos((h-14)*Math.PI/12))+seed%3-1,rain,wind};
  }
  function addWeather(card,name,day,rows){
    const hours=wxHours(rows);if(!day||!hours.length)return;
    const scenario=activeScenario,date=wxDate(day.key);
    const wrap=document.createElement('div');wrap.className='kt-wx';card.appendChild(wrap);
    const top=document.createElement('div');top.className='kt-wx-top';wrap.appendChild(top);
    const line=document.createElement('span');line.className='kt-wx-line';top.appendChild(line);
    if(!wxForecastDay(date)){line.textContent='模擬天気：予報期間外';return;}
    line.textContent='☁️ 模擬天気を取得中…';
    const toggle=document.createElement('button');toggle.className='kt-wx-toggle';toggle.type='button';top.appendChild(toggle);
    const detail=document.createElement('div');detail.className='kt-wx-detail';wrap.appendChild(detail);
    const key=date+'|'+name;detail.hidden=!wxOpen.has(key);
    const sync=()=>{toggle.textContent=detail.hidden?'天気詳細 ▾':'天気詳細 ▴';toggle.setAttribute('aria-expanded',String(!detail.hidden));};sync();
    toggle.onclick=()=>{detail.hidden=!detail.hidden;if(detail.hidden)wxOpen.delete(key);else wxOpen.add(key);sync();};
    detail.textContent='時間帯別の模擬天気を取得中…';
    const small=(text)=>{const p=document.createElement('div');p.className='kt-wx-note';p.textContent=text;detail.appendChild(p);};
    setTimeout(()=>{
      if(!wrap.isConnected)return;detail.replaceChildren();
      if(scenario==='weathererror'){line.textContent='模擬天気：取得失敗';small('天気だけ取得できませんでした。空き状況の検索結果は利用できます（模擬）。');return;}
      const list=hours.map(h=>mockWeather(name,day,h,scenario)),s=wxAggregate(list);
      line.textContent='模擬 '+s.weather.icon+' '+s.temp+'℃　降水最大 '+s.rain+'%　風最大 '+s.wind+'m/s';
      if(s.rain>=60||s.wind>=6||s.weather.rank>=5)line.classList.add('kt-wx-alert');
      small('空き時間帯の模擬予報（施設周辺の想定）');
      const tbl=document.createElement('div');tbl.className='kt-wx-grid';detail.appendChild(tbl);
      const cell=(text,cl='')=>{const e=document.createElement('span');e.className=cl;e.textContent=text;tbl.appendChild(e);};
      for(const label of ['時間','天気','気温','降水','風速'])cell(label,'kt-wx-label');
      for(const r of list){cell(r.h+'〜'+(r.h+1)+'時');cell(r.weather.icon+' '+r.weather.name);cell(r.temp+'℃');cell(r.rain+'%',r.rain>=60?'kt-wx-alert':'');cell(r.wind+'m/s',r.wind>=6?'kt-wx-alert':'');}
      if(s.rain>=60||s.wind>=6||s.weather.rank>=5)small('雨・風などの予報に注意する表示の見本です。');
      small('すべて架空の天気です。実際の天気予報ではありません。外部の天気APIに接続していません。');
    },650);
  }

  function renderResult(output,prefResults=null,prefPending=false,mashikiResults=null,mashikiPending=false,searchDates=[]){
    const r=parseResult(output),target=$('output');
    if(!r.days.length)return;
    const el=(tag,cls,text,parent)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==null)e.textContent=text;if(parent)parent.appendChild(e);return e;};
    function bookingActions(heading,phone,name,site,dayTitle){
      const actions=el('div','kt-book-actions',null,heading);
      for(const [cls,label,kind] of [['kt-phone','☎ 電話（模擬）','電話'],['kt-apply','申込み（模擬）','申込み']]){
        const btn=el('button',cls,label,actions);btn.type='button';btn.onclick=()=>mockBooking(kind,name,site,dayTitle);
      }
    }
    target.replaceChildren();$('panel').classList.add('result');
    const head=el('div','kt-range',null,target);el('span','',r.range,head);el('span','kt-legend','模擬データ／緑：連続2時間以上',head);
    for(const day of r.days){
      const section=el('section','kt-day',null,target);el('h3','',day.title,section);
      for(const place of day.places){
        const card=el('div','kt-place',null,section);
        const heading=el('div','kt-place-head',null,card);el('h4','',place.name,heading);
        const phone=null;
        bookingActions(heading,phone,place.name,'city',day.title);
        for(const row of place.rows){const item=el('div','kt-slot'+(row.long?' kt-long':''),null,card);el('span','kt-time',row.time,item);el('span','kt-court',row.court,item);}
        addWeather(card,place.name,searchDates.find(d=>d.title===day.title),place.rows);
      }
      for(const note of day.notes)el('p','kt-empty',note,section);
      if(prefResults){
        const card=el('div','kt-place',null,section);card.style.borderTop='2px solid #4973a6';
        el('h4','','県民総合運動公園（熊本県）',card);
        const v=prefResults.get(day.title);
        const offices=[
          {title:'A・Bテニスコート',phone:null,match:/^[AB]コート /},
          {title:'メインテニスコート（C・D・センター）',phone:null,match:/^(?:[CD]コート|センターコート) /}
        ];
        for(const [i,office] of offices.entries()){
          const block=el('div','',null,card);
          block.style.marginTop='7px';
          if(i){block.style.borderTop='1px solid #dce7df';block.style.paddingTop='8px';}
          const heading=el('div','kt-place-head',null,block);el('h4','',office.title,heading);
          bookingActions(heading,office.phone,office.title,'pref',day.title);
          if(v&&!v.error){
            const rows=v.rows.filter(row=>office.match.test(row.court));
            for(const row of rows){const item=el('div','kt-slot'+(row.long?' kt-long':''),null,block);el('span','kt-time',row.time,item);el('span','kt-court',row.court,item);}
            if(!rows.length)el('p','kt-empty','連続1時間の空き枠なし（指定時間内）',block);
          }
          
        }
        if(!v)el('p','kt-empty',prefPending?'県の空き状況を検索中…':'県の検索未完了',card);
        else if(v.error)el('p','kt-warning','県：検索失敗。'+v.error,card);
        else el('div','kt-phone-info','確認：30面 ／ 空き '+v.hourTotal+'枠（1時間）'+(v.blackHours?' ／ ●を含む '+v.blackHours+'枠（要問合せ）':''),card);
        if(v&&!v.error)addWeather(card,'県民総合運動公園',searchDates.find(d=>d.title===day.title),v.rows);
      }

      if(mashikiResults){
        const card=el('div','kt-place',null,section);card.style.borderTop='2px solid #78a34c';
        const heading=el('div','kt-place-head',null,card);el('h4','','益城町総合運動公園（益城町）',heading);
        const phone=null;
        bookingActions(heading,phone,'益城町総合運動公園','mashiki',day.title);
        const v=mashikiResults.get(day.title);
        if(!v)el('p','kt-empty',mashikiPending?'益城町の空き状況を検索中…':'益城町の検索未完了',card);
        else if(v.error)el('p','kt-warning','益城町：検索失敗。'+v.error,card);
        else{
          for(const row of v.rows){const item=el('div','kt-slot'+(row.long?' kt-long':''),null,card);el('span','kt-time',row.time,item);el('span','kt-court',row.court,item);}
          if(!v.rows.length)el('p','kt-empty','連続1時間の空き枠なし（確認した時間内）',card);
          el('div','kt-phone-info','確認：6面 ／ 空き '+v.hourTotal+'枠（1時間）',card);
          if(v.outside)el('p','kt-warning','8〜22時以外の正時枠は未確認です。',card);
          addWeather(card,'益城町総合運動公園',searchDates.find(d=>d.title===day.title),v.rows);
        }
        
      }
    }
    const foot=el('div','kt-summary',null,target);
    el('p','','【模擬データ】実際の空き状況ではありません。電話・申込みは練習のみです。',foot);
    el('p','','天気も模擬データです。降水・風速は空き時間内の最大値です。',foot);
    el('p','','申込み：施設と日付を引き継いだ模擬画面で操作を確認します。',foot);
    if(prefResults)el('p','','県は○・●を抽出。●は施設に予約方法を確認。毎正時から同一コートの連続30分枠2つを1時間として集計。',foot);
    if(mashikiResults)el('p','','益城町は申込可能な15分枠4つを同一コート・毎正時で結合。全面枠は除外。（模擬データ）',foot);
    for(const line of r.summary){const warning=/紐付け未確認：[1-9]/.test(line)||(()=>{const m=line.match(/確認：([0-9]+)\/([0-9]+)/);return m&&m[1]!==m[2];})();el('p',warning?'kt-warning':'',line,foot);}
    $('body').scrollTop=0;
  }

  const entries=[...fixed.map(([f])=>f), '熊本市南部総合スポーツセンター','熊本市新屋敷テニスコート','熊本市坪井川緑地運動施設','熊本市庄口公園運動施設','熊本市北部公園運動施設','熊本市植木総合スポーツセンター','熊本市錦ヶ丘公園運動施設','熊本市御幸中央公園運動施設','熊本市八王寺中央公園','熊本市清水新地テニスコート'].map(f=>({facility:facilityInfo(f)}));
  const groups=[['Aコート',4],['Bコート',10],['Cコート',7],['Dコート',8],['センターコート',1]];
  let lastResult=null, lastSlots=[],searchTimers=[];
  function cancelSearch(){searchTimers.forEach(clearTimeout);searchTimers=[];}
  function closePanel(){cancelSearch();if(!$('guide').hidden)markGuideSeen();$('guide').hidden=true;$('closeBottom').textContent='閉じる';$('panel').hidden=true;$('panel').classList.remove('custom');$('actions').hidden=false;$('settings').hidden=true;schedulePosition();}
  $('close').onclick=closePanel;$('closeBottom').onclick=closePanel;
  function hash(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
  function available(day,site,facility,c,h,scenario,unit){
    if(h<8||h>=22||scenario==='full')return false;
    if(scenario==='one')return c===0&&h===19;
    if(scenario==='long')return c===0&&h>=19&&h<22;
    const seed=hash(`${day.key}/${site}/${facility}/${c}`);
    // 連続する空き時間と単発、15/30分のみの空きも意図的に生成。
    const begin=8+seed%12, len=1+(seed>>>8)%4;
    if(h>=begin&&h<begin+len)return true;
    if((seed%9===0)&&h>=19&&h<22)return true;
    return unit===0&&(seed+h)%11===0;
  }
  function makeRanges(day,site,name,count,from,to,scenario,units){
    const slots=[];
    for(let c=0;c<count;c++){
      const rs=[];
      for(let h=from;h<to;h++){
        if(!Array.from({length:units},(_,u)=>available(day,site,name,c,h,scenario,u)).every(Boolean))continue;
        const inquiry=site==='pref'&&(day.key===dateInfo(iso(dayOffset(0))).key||((hash(day.key+name+c)%13===0)&&h>=20));
        const prev=rs.at(-1);if(prev&&prev.b===h&&prev.inquiry===inquiry)prev.b=h+1;else rs.push({a:h,b:h+1,inquiry});
      }
      for(const r of rs)slots.push({...r,c,site,name,day:day.title});
    }return slots;
  }
  function grouped(slots,county=false){const g=new Map();for(const s of slots){const key=JSON.stringify([s.name,s.a,s.b,s.inquiry]);if(!g.has(key))g.set(key,[]);g.get(key).push(s.c);}return [...g].map(([k,cs])=>{const [name,a,b,inquiry]=JSON.parse(k);return {time:a+'〜'+b+'時',court:county?name+' '+cs.length+'面'+(inquiry?'（●・要問合せ）':''):cs.map(c=>String.fromCharCode(65+c)).join('・')+'面',long:b-a>=2,a,b};}).sort((x,y)=>x.a-y.a||y.b-x.b);}
  function start(dates=datesNow(),from=19,to=22,configure=false){
    cancelSearch();
    if(configure){showPreferences(entries);return;}
    const chosen=selectedFacilities(entries,dates.length,true,preferences());
    if(!chosen){show('施設設定を確認してください。');return;}
    const scenario=document.getElementById('mockScenario')?.value||'normal';activeScenario=scenario;wxOpen.clear();
    const pref=new Map(),town=new Map();let out=pad(from)+':00〜'+pad(to)+':00\n',total=0;lastSlots=[];
    for(const day of dates){
      out+='\n■ '+day.title+'\n';let found=false;
      if(scenario==='cityerror')out+='熊本市：模擬通信エラー（空きなしとは異なります）\n';
      else for(const {facility:f} of chosen){
        const rows=makeRanges(day,'city',f.name,2+hash(f.id)%3,from,to,scenario,1);lastSlots.push(...rows);total+=rows.reduce((n,s)=>n+s.b-s.a,0);
        if(!rows.length)continue;found=true;out+='【'+f.name+'】\n';for(const r of grouped(rows))out+=r.time+'  '+r.court+'\n';
      }
      if(!found&&scenario!=='cityerror')out+='熊本市：○の空き枠なし（模擬）\n';
      if(scenario==='error')pref.set(day.title,{error:'模擬通信エラー。空き状況は未確認です。'});
      else{const slots=groups.flatMap(([n,c])=>makeRanges(day,'pref',n,c,from,to,scenario,2));lastSlots.push(...slots);pref.set(day.title,{rows:groups.flatMap(([n])=>grouped(slots.filter(s=>s.name===n),true)),hourTotal:slots.reduce((n,s)=>n+s.b-s.a,0),blackHours:slots.filter(s=>s.inquiry).reduce((n,s)=>n+s.b-s.a,0)});}
      if(scenario==='maintenance')town.set(day.title,{error:'模擬メンテナンス中。空き状況は未確認です。'});
      else{const slots=makeRanges(day,'mashiki','益城町総合運動公園',6,from,to,scenario,4);lastSlots.push(...slots);town.set(day.title,{rows:grouped(slots),hourTotal:slots.reduce((n,s)=>n+s.b-s.a,0),outside:from<8||to>22});}
    }
    out+='\n──────────\n確認：'+(scenario==='cityerror'?0:chosen.length*dates.length)+'/'+chosen.length*dates.length+'（施設・日付）\n抽出枠数：'+total+'（市・模擬）\nすべて架空のデータです。';
    lastResult={out,pref,town,dates};
    show('検索中（模擬通信）');
    const progress=document.createElement('div');progress.className='kt-mock-progress';
    const message=document.createElement('div');message.textContent='熊本市の空き状況を検索中…';message.setAttribute('role','status');
    const bar=document.createElement('progress');bar.max=3;bar.value=0;bar.setAttribute('aria-label','模擬検索の進捗');progress.append(message,bar);$('output').append(progress);
    const factor=scenario==='slow'?2.5:1;
    const t=2100+hash(dates[0].key)%700;
    for(const [delay,step,text] of [[t,1,'熊本県の空き状況を検索中…'],[t+1400,2,'益城町の空き状況を検索中…']])searchTimers.push(setTimeout(()=>{bar.value=step;message.textContent=text;},delay*factor));
    searchTimers.push(setTimeout(()=>{searchTimers=[];show('検索結果（テストモード・実際の空き状況ではありません）',out);renderResult(out,pref,false,town,false,dates);},(t+2800)*factor));
  }
  function mockBooking(kind,name,site,dayTitle){
    const source=lastResult;if(!source)return;
    show(kind+'の模擬操作');
    const out=$('output');out.textContent='【実際の発信・予約は行いません】\n'+name+'\n'+dayTitle+'\n';
    const rows=lastSlots.filter(s=>s.day===dayTitle&&s.site===site&&(site==='pref'?(name.startsWith('A・B')?/^[AB]/.test(s.name):/^(C|D|センター)/.test(s.name)):s.name===name));
    const label=document.createElement('label');label.textContent='練習用の時間・コートを選択';label.style.display='block';out.append(label);
    const select=document.createElement('select');select.style.cssText='width:100%;font:inherit;min-height:44px;margin:6px 0 12px';
    for(const s of rows){const o=document.createElement('option');o.textContent=(site==='pref'?s.name+' '+(s.c+1)+'面':String.fromCharCode(65+s.c)+'面')+' '+pad(s.a)+':00〜'+pad(s.b)+':00'+(s.inquiry?'（要問合せ）':'');select.append(o);}
    if(rows.length)out.append(select);else{label.textContent='選択できる模擬空き枠はありません。';}
    if(kind==='電話'){const number=document.createElement('p');number.textContent='●●●-●●●-●●●●';number.style.cssText='font-size:22px;font-weight:700;text-align:center';out.append(number);}
    const done=document.createElement('button');done.className='kt-apply';done.textContent=kind==='電話'?'発信（模擬）':'申込みを確認（模擬）';done.disabled=kind==='申込み'&&!rows.length;done.onclick=()=>{done.textContent='✓ '+kind+'の模擬操作完了';done.disabled=true;const note=document.createElement('p');note.textContent=kind==='電話'?'実際の電話は発信していません。':'実際の予約は行っていません。';out.append(note);};out.append(done);
    const back=document.createElement('button');back.className='kt-phone';back.textContent='検索結果に戻る';back.style.margin='8px';back.onclick=()=>{show('検索結果（テストモード）',source.out);renderResult(source.out,source.pref,false,source.town,false,source.dates);};out.append(back);
  }
  function updateQuickHours(){const h=defaultHours();$('quickHours').textContent='明日・明後日 '+pad(h.from)+':00〜'+pad(h.to)+':00';schedulePosition();}
  $('start').onclick=()=>{const h=defaultHours();start(datesNow(),h.from,h.to);};
  $('personal').onclick=()=>{const h=defaultHours();start(datesNow(),h.from,h.to,true);};
  updateQuickHours();
  window.addEventListener('pageshow',updateQuickHours);
  window.addEventListener('storage',e=>{if(e.key===HOURKEY||e.key===null)updateQuickHours();});
  function showGuide(){
    show('初回設定ガイド');$('guide').hidden=false;$('panel').classList.add('custom');
    $('go').textContent='基本設定へ進む';$('go').disabled=false;$('go').style.opacity='';
    $('closeBottom').textContent='あとで';$('error').textContent='';$('body').scrollTop=0;schedulePosition();
  }
  function settingsView(isPrefs){
    $('settings').hidden=false;$('dateFields').hidden=isPrefs;$('prefs').hidden=!isPrefs;
    $('go').textContent=isPrefs?'設定を保存':'指定条件で検索';
    $('panel').classList.add('custom');$('body').scrollTop=0;$('error').textContent='';schedulePosition();
  }
  function showPreferences(entries){
    
    show('基本検索・お気に入り施設設定');settingsView(true);
    const h=defaultHours();$('basicFrom').value=String(h.from);$('basicTo').value=String(h.to);
    const current=preferences(),primary=current?.primary||fixed.map(([name])=>identity(name)),extra=current?.extra||[];
    const list=$('prefList');list.replaceChildren();const controls=[];
    const missing=[...primary,...extra].filter(id=>!entries.some(e=>e.facility.id===id));
    $('prefMissing').textContent=missing.length?'一覧にない登録施設があります。保存するとその施設は設定から外れます。':'';
    for(const {facility:f} of entries){
      const label=document.createElement('label');label.className='kt-setting-row';
      const text=document.createElement('span');text.textContent=f.full;label.appendChild(text);
      const select=document.createElement('select');select.setAttribute('aria-label',f.full+' の検索設定');
      for(const [value,name] of [['none','対象外'],['primary','優先'],['extra','1日だけ追加']]){const option=document.createElement('option');option.value=value;option.textContent=name;select.appendChild(option);}
      select.value=primary.includes(f.id)?'primary':extra.includes(f.id)?'extra':'none';
      label.appendChild(select);list.appendChild(label);controls.push({id:f.id,select});
      select.addEventListener('change',()=>{count();$('error').textContent='';});
    }
    function collect(){return {primary:controls.filter(x=>x.select.value==='primary').map(x=>x.id),extra:controls.filter(x=>x.select.value==='extra').map(x=>x.id)};}
    function hours(){return {from:Number($('basicFrom').value),to:Number($('basicTo').value)};}
    function count(){const p=collect(),timeOK=validHours(hours());$('prefCount').textContent='2日検索：'+p.primary.length+'/5施設　1日検索：'+(p.primary.length+p.extra.length)+'/10施設';$('go').disabled=!validPreferences(p)||!timeOK;$('go').style.opacity=$('go').disabled?'0.5':'';$('basicHint').textContent=timeOK?'日時指定で一時的に変えても基本時間は変わりません。':'終了時刻は開始時刻より後にしてください。';$('basicHint').style.color=timeOK?'':'#a12620';}
    $('basicFrom').onchange=$('basicTo').onchange=()=>{count();$('error').textContent='';};
    $('basicReset').onclick=()=>{$('basicFrom').value='19';$('basicTo').value='22';count();$('error').textContent='';};
    $('prefReset').onclick=()=>{for(const x of controls)x.select.value=fixed.some(([n])=>identity(n)===x.id)?'primary':'none';count();$('error').textContent='';};
    $('prefLegacy').onclick=()=>{if(!confirm('施設設定だけを解除して従来の施設選択に戻しますか？（保存済みの基本時間は維持されます）'))return;try{localStorage.removeItem(PREFKEY);closePanel();}catch(_){$('error').textContent='設定を解除できませんでした。';}};
    savePreferences=()=>{const p=collect(),h=hours();if(!validPreferences(p)||!validHours(h))return;if(missing.length&&!confirm('一覧にない登録施設を外して保存しますか？'))return;try{localStorage.setItem(PREFKEY,JSON.stringify(p));saveHours(h);updateQuickHours();closePanel();}catch(_){$('error').textContent='設定の一部または全部を保存できませんでした。再度設定を確認してください。';}};
    count();
  }
  let savePreferences=null;
  for(let i=0;i<=24;i++){
    for(const id of ['from','to','basicFrom','basicTo']){
      if((['from','basicFrom'].includes(id)&&i===24)||(['to','basicTo'].includes(id)&&i===0))continue;
      const o=document.createElement('option');o.value=String(i);o.textContent=pad(i)+':00';$(id).appendChild(o);
    }
  }
  $('custom').onclick=()=>{
    show('日付・時間を選択してください');settingsView(false);$('go').disabled=false;$('go').style.opacity='';
    const min=iso(dayOffset(0)),max=iso(maxDate());
    for(const id of ['date1','date2']){$(id).min=min;$(id).max=max;}
    const h=defaultHours();$('date1').value=iso(dayOffset(1));$('date2').value='';$('from').value=String(h.from);$('to').value=String(h.to);$('error').textContent='';updateMode();
  };
  function updateMode(){
    const a=$('date1').value,b=$('date2').value;
    const p=preferences();$('note').textContent=p?(b&&b!==a?'2日検索：優先 '+p.primary.length+'施設 × 2日':'1日検索：登録 '+(p.primary.length+p.extra.length)+'施設')+'（個人設定）':true?'ログインなし：主要5施設（1日または2日）を検索します。':b&&b!==a?'2日検索：従来の5施設 × 2日（最大10コマ）':'1日検索：お気に入り全施設（最大10施設 × 1日）';
  }
  $('date1').addEventListener('change',updateMode);
  $('date2').addEventListener('change',updateMode);
  $('go').onclick=()=>{
    if(!$('guide').hidden){markGuideSeen();$('personal').click();return;}
    if(!$('prefs').hidden){savePreferences?.();return;}
    const a=$('date1').value,b=$('date2').value,from=+$('from').value,to=+$('to').value;
    const min=iso(dayOffset(0)),max=iso(maxDate());
    if(!a||[a,b].filter(Boolean).some(x=>x<min||x>max)){$('error').textContent='今日から約1ヶ月以内の日付を指定してください。';return;}
    if(!validHours({from,to})){$('error').textContent='終了時刻は開始時刻より後にしてください。';return;}
    start([...new Set([a,b].filter(Boolean))].sort().map(dateInfo),from,to);
  };

  let active=false;
  function activate(){const ready=document.body.dataset.courtReady==='1';host.style.setProperty('display',ready?'block':'none','important');if(ready&&!active){active=true;if(needsGuide())showGuide();}else if(!ready)active=false;}
  new MutationObserver(activate).observe(document.body,{attributes:true,attributeFilter:['data-court-ready']});activate();
  const marker=document.createElement('div');marker.id='court-family-ready';marker.style.cssText='background:#166443;color:white;padding:18px;border-radius:12px;text-align:center;margin:12px 0';
  const title=document.createElement('strong');title.textContent='🎾 インストール成功！ '+VERSION;
  const btn=document.createElement('button');btn.textContent='動作確認';btn.style.cssText='background:white;color:#166443';btn.onclick=()=>{btn.textContent='✓ 動作確認完了';};marker.append(title,btn);document.getElementById('test').append(marker);
})();
