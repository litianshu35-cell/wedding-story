"use strict";
const root=document.querySelector('#root');
const escapeHTML=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const text=v=>Array.isArray(v)?v.join('、'):v||'';
const token='demo';
const roleName=r=>r==='groom'?'新郎':'新娘';
let key='',chapters=[],step=0,answers={},info=null,consent=false,busy=false,err='',restorable=false,returnReview=false;
async function boot(){try{chapters=await (await fetch('./questions.json')).json();info={role:'groom',wedding:'模拟婚礼 · 仅供演示'};}catch(e){err='页面载入失败，请刷新重试。'}render()}
function shown(q){return !q.when||answers[q.when[0]]===q.when[1]}
function saveDraft(){}
function move(n){step=n;err='';saveDraft();render();scrollTo(0,0)}
function start(){answers={};if(info)move(1)}
function resume(){start()}
function field(q){let val=answers[q.id]??'';let input;
 if(q.type==='choice'||q.type==='multi')input='<div class="options">'+q.options.map(o=>{let on=Array.isArray(val)?val.includes(o):val===o;return '<button type="button" class="'+(on?'selected':'')+'" data-choice="'+escapeHTML(q.id)+'" data-value="'+escapeHTML(o)+'" aria-pressed="'+on+'">'+(on?'●':'○')+'　'+escapeHTML(o)+'</button>'}).join('')+'</div>';
 else if(q.type)input='<input id="'+q.id+'" data-field="'+q.id+'" type="'+q.type+'" maxlength="5000" value="'+escapeHTML(val)+'" placeholder="请填写">';
 else input='<textarea id="'+q.id+'" rows="3" maxlength="5000" data-field="'+q.id+'" placeholder="慢慢想，写下你愿意分享的内容…">'+escapeHTML(val)+'</textarea>';
 return '<div class="field '+(q.secret?'private':'')+'"><label for="'+q.id+'">'+escapeHTML(q.label)+(q.secret?' <span class="private-tag">私密</span>':'')+'</label>'+(q.hint?'<small>'+escapeHTML(q.hint)+'</small>':'')+input+'</div>'}
function btn(action,label,cls='primary',off=false){return '<button class="'+cls+'" data-action="'+action+'" '+(off?'disabled':'')+'>'+label+'</button>'}
function paragraphError(){return err?'<p class="error" role="alert">'+escapeHTML(err)+'</p>':''}
function render(){let main='',dark=step===0||step===7;
 if(step===0)main='<main class="hero"><div class="hero-copy"><div class="eyebrow">OUR STORY · 婚前故事访谈</div><h1>写给即将<br>结婚的你</h1><p class="intro">您好，我是你们的婚礼主持人天舒。</p><p>在婚礼到来之前，<br>我想邀请您暂时放下生活的忙碌，<br>回到那些属于你们的日子里。</p><p>有些故事或许并不惊天动地，<br>却是只有你们才能读懂的浪漫。</p><p>我想听听，那些关于爱的真实瞬间。</p>'+paragraphError()+'<div class="hero-actions">'+btn('start','开启我们的故事','primary gold',!info)+(restorable&&info?btn('resume','继续上次填写','text-btn'):'')+'</div><p class="signature">天舒 <span>TIANSHU</span></p></div><div class="hero-photo"><img src="./wedding-rings.png" alt="自然光下的两枚婚戒"><div class="photo-caption">EVERY STORY DESERVES TO BE HEARD.</div></div></main>';
 else if(step===7)main='<main class="success"><div class="hero-photo success-img"><img src="./wedding-rings.png" alt="婚戒静物摄影"></div><div class="success-copy"><p class="eyebrow">THANK YOU</p><h1>谢谢你，愿意讲述。</h1><p>那些看似平凡的日常，是你们独一无二的爱情证据。谢谢你把这些珍贵的记忆交给我。</p><p class="saved">模拟填写完成。此测试版没有提交或保存任何答卷。</p>'+btn('home','返回首页','primary gold')+'</div></main>';
 else {let panel='';
 if(step===1)panel='<p class="eyebrow">TWO PERSPECTIVES</p><h1>故事，有两个视角。</h1><p class="lead">同一段感情，在两个人的记忆里，或许有着不同的细节。我希望分别听到你们的声音。</p><div class="role-grid"><button class="role '+(info.role==='groom'?'selected':'')+'" data-action="groom"><span>THE GROOM</span><b>我是新郎</b></button><button class="role '+(info.role==='bride'?'selected':'')+'" data-action="bride"><span>THE BRIDE</span><b>我是新娘</b></button></div><div class="field"><label>婚礼关联档案</label><p>'+escapeHTML(info.wedding)+'</p></div><p class="note">请仅使用虚构的测试信息。此页面不收集或提交答卷。</p><div class="actions">'+btn('back','返回','outline')+btn('next','开始填写')+'</div>';
 else if(step>=2&&step<=5){let c=chapters[step-2];panel='<div class="progress"><span>第 '+(step-1)+' / 4 章</span><span>'+roleName(info.role)+' · 演示模式</span></div><div class="progress-track"><i class="p'+(step-1)+'"></i></div><p class="eyebrow">'+escapeHTML(c.en)+'</p><h1>'+escapeHTML(c.title)+'</h1><p class="lead">'+escapeHTML(c.description)+'</p><div class="questions">'+c.questions.filter(shown).map(field).join('')+'</div>'+paragraphError()+'<div class="actions">'+btn('back','上一步','outline')+btn('next',returnReview||step===5?'核对答案':'继续下一章')+'</div>'}
 else panel='<p class="eyebrow">THE FINAL REVIEW</p><h1>再读一遍属于你的故事。</h1><p class="lead">确认之后，天舒将认真阅读你愿意分享的每一段记忆。</p>'+chapters.map((c,i)=>'<details><summary>'+escapeHTML(c.title)+'</summary>'+c.questions.filter(shown).map(q=>'<div class="answer"><b>'+escapeHTML(q.label)+(q.secret?'（私密）':'')+'</b><p>'+escapeHTML(text(answers[q.id])||'未填写')+'</p></div>').join('')+'<button class="outline" data-edit="'+(i+2)+'">编辑本章</button></details>').join('')+'<div class="notice"><b>关于隐私与数据</b><p>本页仅用于体验与网络兼容测试，不传送或保存任何答案。请不要填写真实姓名、联系方式或私人故事。关闭或刷新网页后测试内容消失。</p><label class="check"><input type="checkbox" id="consent" '+(consent?'checked':'')+'>我确认填写的都是虚构测试信息。</label></div>'+paragraphError()+'<div class="actions">'+btn('back','返回修改','outline',busy)+btn('submit',busy?'处理中…':'完成模拟填写','primary',!consent||busy)+'</div>';
 main='<main class="form-layout"><aside class="sidebar"><div class="sidebar-photo"><img src="./wedding-rings.png" alt="婚戒与柔和光影"></div><p class="eyebrow">OUR STORY</p><h2>每一个故事，<br>都值得被听见。</h2><nav class="chapters">'+chapters.map((c,i)=>'<div class="'+(step===i+2?'current':step>i+2?'done':'')+'"><span>'+String(i+1).padStart(2,'0')+'</span>'+escapeHTML(c.title)+'</div>').join('')+'</nav><div class="side-meta">'+roleName(info.role)+'的访谈 · 天舒</div></aside><section class="paper">'+panel+'<div class="paper-footer"><span>愿每一份爱，都有回响。</span>'+btn('clear','清除测试内容','text-btn',busy)+'</div></section></main>'}
 root.innerHTML='<div class="site '+(dark?'dark':'')+'"><header><button class="brand" data-action="home"><span>YS</span><span>司仪事务所<small>YS HOST STUDIO</small></span></button><span class="demo-note">访问测试 · 请勿填写真实信息</span></header>'+main+'<footer><span>YS 司仪事务所 · 天舒</span><span>WEDDING HOST STUDIO</span></footer></div>';
}
root.addEventListener('input',e=>{let k=e.target.dataset.field;if(k){answers[k]=e.target.value;saveDraft()}if(e.target.id==='consent'){consent=e.target.checked;const b=root.querySelector('[data-action="submit"]');b.disabled=!consent||busy}});
root.addEventListener('click',async e=>{let b=e.target.closest('button');if(!b||busy)return;if(b.dataset.choice){let k=b.dataset.choice,o=b.dataset.value,q=chapters.flatMap(c=>c.questions).find(x=>x.id===k);let v=answers[k];answers[k]=q.type==='multi'?(Array.isArray(v)&&v.includes(o)?v.filter(x=>x!==o):[...(Array.isArray(v)?v:[]),o]):o;saveDraft();let y=scrollY;render();scrollTo(0,y);return}
 if(b.dataset.edit){returnReview=true;move(+b.dataset.edit);return}
 switch(b.dataset.action){
 case 'home':move(0);break;
 case 'groom':info.role='groom';render();break;
 case 'bride':info.role='bride';render();break;
 case 'start':if(!restorable||confirm('已有草稿，开始新填写会覆盖此草稿。确定？'))start();break;
 case 'resume':resume();break;
 case 'back':move(step===1?0:step-1);break;
 case 'next':move(returnReview?6:step+1);returnReview=false;break;
 case 'clear':if(confirm('确定清除模拟填写内容？')){answers={};consent=false;move(0)}break;
 case 'submit':if(!consent)return;answers={};consent=false;move(7);break;
 }});
boot();
