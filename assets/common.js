/* 営業部長AI デモ：利用者画面・管理者画面で共通のデータと処理（データはすべて架空のサンプル） */
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arr=x=>Array.isArray(x)?x:[];
const sum=a=>a.reduce((s,v)=>s+(v||0),0);
const PH=[{id:'intro',n:'紹介獲得'},{id:'sales',n:'セールス・申込'},{id:'close',n:'引き渡し・決済'}];
const phn=id=>(PH.find(p=>p.id===id)||{}).n||'';
const BOSS=[{id:'ijichi',n:'伊地知部長（サンプル）'},{id:'b',n:'上長B（サンプル）'}];
const MON=['7月','8月','9月','10月','11月','12月'];
const GOAL_APO=8,GOAL_DAYS=90,APO_COST=60000;
const REPS=[
{id:'A',name:'担当A',lv:'新人2か月目',days:60,first:null,apo:[null,null,null,null,2,4],deal:[null,null,null,null,0,0],score:[null,null,null,null,58,66],mast:{intro:30,sales:55,close:20},str:'お客様の不安を引き出す傾聴力',weak:'資金計画の確認が遅く、クロージングで踏み込めない'},
{id:'B',name:'担当B',lv:'新人4か月目',days:120,first:95,apo:[null,null,1,2,3,3],deal:[null,null,0,0,1,1],score:[null,null,50,55,60,57],mast:{intro:35,sales:60,close:45},str:'物件の魅力を具体的に伝える説明力',weak:'金利や不動産の長期推移を伝える前に合意を求めてしまう'},
{id:'C',name:'担当C',lv:'新人1か月目',days:30,first:null,apo:[null,null,null,null,null,1],deal:[null,null,null,null,null,0],score:[null,null,null,null,null,45],mast:{intro:15,sales:30,close:10},str:'素直さと行動の速さ',weak:'面談前に目的を決めずに臨んでいる'},
{id:'D',name:'担当D',lv:'新人3か月目',days:90,first:82,apo:[null,null,null,2,3,5],deal:[null,null,null,0,0,1],score:[null,null,null,60,68,74],mast:{intro:40,sales:65,close:35},str:'年金・老後の不安を引き出すニーズ喚起',weak:'次回の日程をその場で確定できない'},
{id:'E',name:'担当E',lv:'新人6か月目',days:180,first:45,apo:[1,3,4,6,7,8],deal:[0,1,2,3,3,4],score:[55,62,70,76,82,86],mast:{intro:75,sales:85,close:60},str:'人物像を具体化した紹介の依頼',weak:'引き渡し時の金融機関との調整'}];
const PA=[{m:'10月',apo:6,deal:1},{m:'11月',apo:8,deal:2},{m:'12月',apo:10,deal:3}];
const ME='D';
const repOf=id=>REPS.find(x=>x.id===id);
const repName=id=>{const r=repOf(id);return r?`${r.name}（${r.lv}）`:id};
const last=a=>{const v=a.filter(x=>x!=null);return v[v.length-1]};
const prev=a=>{const v=a.filter(x=>x!=null);return v[v.length-2]};
const SUGG={intro:['紹介をお願いするタイミングはいつが良い？','紹介を断られたときの切り返しは？'],sales:['初回面談で金利の話はどこまでする？','「今すぐでなくても」と言われたら？'],close:['金融機関から追加書類を求められた。どう伝える？','申込後にお客様の温度が下がってきた']};
const REF=[{id:'顧客No.1024',note:'30代・会社員／ご契約後',d:32},{id:'顧客No.0987',note:'40代・公務員／お引き渡し後',d:21}];
const FOL=[{id:'顧客No.0811',note:'2戸目の検討余地あり',d:62},{id:'顧客No.0756',note:'ご紹介の実績あり',d:95}];
const TRANS=`営業：本日はお時間ありがとうございます。前回、老後のお金が少し心配とおっしゃっていましたね。
顧客：はい、年金だけだと足りないのかなと。
営業：実は、都心の不動産価格はこの20年で上がり続けていて、金利も今後の見通しを踏まえると、早めに始める方が有利なんです。
顧客：なるほど。でも、今すぐ始めなくてもいいかなとも思っていて。
営業：そうですよね。では資料をお送りしますので、ご検討ください。
顧客：はい、また連絡します。`;
const DEFPTS=[{name:'ニーズ喚起',look:'将来の不安をお客様自身の言葉で話してもらえたか',w:25},{name:'前提知識の提供',look:'不動産の長期推移や金利の見通しを、合意の前に伝えたか',w:25},{name:'合意形成',look:'お客様の納得度を確かめながら話を進めたか',w:25},{name:'次回アクションの確定',look:'次回の日程や宿題をその場で決めたか',w:25}];
const NOTE='（AI未接続のためサンプル回答です）';

/* ---- データの保存（同じブラウザ内で利用者画面と管理者画面が共有） ---- */
const KEY='makes-eigyo-ai-demo-v1';
function defaultState(){return {boss:'ijichi',ct:'sales',chat:{intro:[],sales:[],close:[]},plan:null,score:80,seq:10,cur:null,rev:null,rp:{},oo:{},ax:{},
kn:{ijichi:{intro:['ご契約から1か月以内に満足度を確認し、その流れで紹介をお願いする','紹介は「同じ職場で資産形成に関心がありそうな方」など人物像を具体的にして頼む','紹介は人として信頼されてこそ。約束の時間や連絡の早さを徹底する'],sales:['面談の前に、100点（理想）と最低70点（着地）を必ず決めてから臨む','クロージングの前に、不動産の歴史や金利の見通しなど前提知識を伝え、必要性に納得してもらう','将来の不安（年金・老後資金）を、お客様自身の言葉で話してもらう','次回の日程は、面談の最後ではなく中盤で仮押さえする'],close:['金融機関の要望はそのまま伝えず、背景を説明してからお願いする（枕言葉をつける）','必要書類は「期限」と「なぜ必要か」をセットで伝える','借入状況は申込の前に必ず確認しておく']},
b:{intro:['紹介のお願いは、ご契約時に一度、引き渡し後にもう一度と2回に分けて行う'],sales:['数字で示す。家賃収入・ローン返済・手残りを1枚のシミュレーションで見せる','反論は否定せず、「そう思われる理由」を一度聞いてから答える'],close:['決済までの日程表をお渡しし、次に何が起きるかを常に先回りして伝える']}},
recs:[{id:1,rep:'A',type:'初回面談',g100:'次回、物件のご提案の場をいただく',g70:'将来の資産形成の不安を引き出す',score:80,ai:72,st:'報告済',cmt:'ニーズ喚起は良い。資金計画の確認を早めに',good:['お客様の不安を本人の言葉で引き出せた'],imp:['年収・貯蓄の確認が後回しになった'],next:'次回の冒頭で資金計画を一緒に確認する'},
{id:2,rep:'B',type:'クロージング面談',g100:'申込の合意',g70:'物件見学の日程確定',score:75,ai:55,st:'報告済',cmt:'前提知識を伝える前に合意を求めている',good:['物件の魅力は具体的に伝えられた'],imp:['金利の見通しを伝えないまま合意を求め、お客様が慎重になった'],next:'見学の場で金利と不動産の長期推移を説明し直す'},
{id:3,rep:'C',type:'2回目面談（物件のご提案）',g100:'',g70:'',score:null,ai:null,st:'目的未設定',cmt:'面談前に目的の設定を促す'},
{id:4,rep:'E',type:'紹介のご依頼',g100:'ご紹介を2名いただく',g70:'紹介候補の人物像を聞き出す',score:90,ai:88,st:'報告済',cmt:'人物像を具体化した頼み方ができている',good:['「同じ部署で投資に関心がある30代」と人物像を具体的に挙げて依頼できた','ご契約後の満足度を確認してから切り出せた'],imp:['紹介後の連絡方法の確認が抜けた'],next:'ご紹介者へのお礼と経過報告の予定を決める'}]}}
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&d.recs&&d.kn)return Object.assign(defaultState(),d)}catch(e){}return defaultState()}
let S=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function resetDemo(){try{localStorage.removeItem(KEY)}catch(e){}S=defaultState();save()}

/* ---- AI（Vercelの /api/ai 経由でClaudeに接続。未設定ならサンプル回答） ---- */
let AI_ON=false;
function demoKey(){try{const k=new URLSearchParams(location.search).get('key');if(k)localStorage.setItem('makes-demo-key',k);return localStorage.getItem('makes-demo-key')||''}catch(e){return ''}}
const AIREADY=fetch('/api/ai',{headers:{'x-demo-key':demoKey()}}).then(r=>r.ok?r.json():{ai:false}).then(d=>{AI_ON=!!d.ai;return AI_ON}).catch(()=>false);
async function ai(prompt,json){
 await AIREADY;if(!AI_ON)return null;
 try{const r=await fetch('/api/ai',{method:'POST',headers:{'content-type':'application/json','x-demo-key':demoKey()},body:JSON.stringify({prompt,json:!!json})});
  if(!r.ok)return null;const {text}=await r.json();if(!json)return text||null;
  const m=String(text||'').match(/\{[\s\S]*\}/);return m?JSON.parse(m[0]):null}catch(e){return null}
}
function aiChip(el){el.textContent='AI接続を確認中…';AIREADY.then(on=>{el.textContent=on?'AI接続中':'サンプル回答で表示中';el.className='chip'+(on?' on':'')})}

/* ---- 共通の文章 ---- */
const bossName=()=>BOSS.find(b=>b.id===S.boss).n.replace('（サンプル）','');
const knList=p=>S.kn[S.boss][p]||[];
const knText=ph=>(ph?[ph]:PH.map(p=>p.id)).map(p=>`【${phn(p)}】\n`+knList(p).map(t=>'- '+t).join('\n')).join('\n');
const role=()=>`あなたは不動産投資（ワンルームマンション）営業会社の「営業部長AI」です。上長「${bossName()}」の知見に沿って、新人営業担当を育成します。知見にない一般論より、知見を優先して具体的に答えます。お客様の個人情報は扱いません。`;
const repData=r=>`${r.name}（${r.lv}、入社${r.days}日）／初契約：${r.first?r.first+'日で達成':'未達成'}／月別アポ数：${r.apo.map((v,i)=>v==null?'':MON[i]+v).filter(Boolean).join('、')}／月別成約数：${r.deal.map((v,i)=>v==null?'':MON[i]+v).filter(Boolean).join('、')}／AI採点の推移：${r.score.filter(v=>v!=null).join('→')}点／習熟度：紹介獲得${r.mast.intro}・セールス${r.mast.sales}・引き渡し${r.mast.close}／強み：${r.str}／弱み：${r.weak}`;
const src=t=>t.startsWith('【成功例】')?['g','成功例',t.slice(5)]:t.startsWith('【取り込んだ素材】')?['a','素材',t.slice(9)]:['','ヒアリング',t];

/* ---- 画面の部品 ---- */
let _tt;function toast(m){const t=$('toast');t.textContent=m;clearTimeout(_tt);_tt=setTimeout(()=>t.textContent='',3500)}
function busy(btn,stat,on,msg){btn.disabled=on;$(stat).textContent=on?msg:''}
const mbar=(v,max,cls='',label)=>`<div class="mbar"><i><b class="${cls}" style="width:${Math.min(100,Math.max(0,v/max*100))}%"></b></i><span>${esc(label??v)}</span></div>`;
const C={brown:'#4b3621',brown2:'#7a5a3a',gold:'#b08d57',sand:'#d8c4a3',beige:'#efe5d6',ok:'#4f7a4a',warn:'#b5452f',sub:'#7a7066',line:'#e5dccf'};
const CH={};
function chart(id,cfg){
 const cv=$(id);if(!cv)return;CH[id]?.destroy();
 if(!window.Chart){cv.parentElement.innerHTML='<div class="empty">グラフを読み込めませんでした。再読み込みしてください。</div>';return}
 Chart.defaults.font.family='"Noto Sans JP",sans-serif';Chart.defaults.color=C.sub;Chart.defaults.borderColor=C.line;
 cfg.options=Object.assign({responsive:true,maintainAspectRatio:false,animation:false,plugins:{legend:{position:'bottom',labels:{boxWidth:10,boxHeight:10}}}},cfg.options||{});
 CH[id]=new Chart(cv,cfg);
}
const radarScale={r:{min:0,max:100,ticks:{display:false,stepSize:25},pointLabels:{font:{size:12}}}};
function ring(v,max){const r=34,c=2*Math.PI*r,p=Math.min(1,v/max);return `<svg width="84" height="84" viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="${r}" fill="none" stroke="${C.beige}" stroke-width="10"/><circle cx="42" cy="42" r="${r}" fill="none" stroke="${C.brown2}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${c*p} ${c}" transform="rotate(-90 42 42)"/><text x="42" y="47" text-anchor="middle" font-size="16" font-weight="600" fill="${C.brown}" font-family="Poppins,sans-serif">${Math.round(p*100)}%</text></svg>`}

/* ---- マネージャー向けの判定 ---- */
function notes(){
 const n=[];
 S.recs.forEach(x=>{if(!x.g100)n.push(['w','目的未設定',`${repName(x.rep)}が、目的を決めずに「${x.type}」に臨もうとしています`,x.id]);
  else if(x.ai!=null&&x.score!=null&&x.score-x.ai>=15)n.push(['w','自己評価が高め',`${repName(x.rep)}「${x.type}」：自己${x.score}点・AI${x.ai}点`,x.id]);
  else if(x.ai!=null&&x.ai<=60)n.push(['w','要フォロー',`${repName(x.rep)}「${x.type}」のAI採点が${x.ai}点`,x.id]);
  else if(x.ai!=null&&x.ai>=85&&!x.shared)n.push(['g','成功例の候補',`${repName(x.rep)}「${x.type}」がAI採点${x.ai}点`,x.id])});
 REPS.forEach(r=>{if(r.apo[5]!=null&&r.apo[5]/GOAL_APO<.5)n.push(['a','アポ不足',`${r.name}の今月のアポは${r.apo[5]}件（目標${GOAL_APO}件）`,null,r.id]);if(!r.first&&r.days>=GOAL_DAYS)n.push(['w','初契約の遅れ',`${r.name}は入社${r.days}日で初契約前`,null,r.id])});
 return n;
}
const recState=x=>!x.g100||(x.ai!=null&&x.ai<=60)||(x.ai!=null&&x.score-x.ai>=15)?['w','要フォロー']:x.ai>=85?['g','成功例の候補']:x.st==='報告済'?['a','報告済']:['',x.st];

/* ---- 画面の切り替え（#名前） ---- */
function navInit(views,render){
 const nav=$('nav');
 const cur=()=>{const h=location.hash.slice(1).split('-')[0];return views[h]?h:Object.keys(views)[0]};
 nav.onclick=e=>{const b=e.target.closest('[data-v]');if(b){location.hash=b.dataset.v}};
 addEventListener('hashchange',()=>{render(cur(),location.hash.slice(1).split('-')[1]);scrollTo({top:0})});
 addEventListener('storage',e=>{if(e.key===KEY){S=load();render(cur())}});
 return cur;
}
function setNav(v){document.querySelectorAll('#nav [data-v]').forEach(b=>{if(b.dataset.v===v)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})}
