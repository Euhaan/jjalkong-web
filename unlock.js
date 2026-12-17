const storageName='jjalkong-preview-v1';
const get=id=>document.getElementById(id);
const readKey=text=>text.trim().split('#').at(-1);
const supplied=readKey(location.hash);
if(location.hash) history.replaceState(null,'',location.pathname);
let remembered;
try{remembered=localStorage.getItem(storageName)}catch{}
async function unlock(value){
  get('lock').hidden=true;
  const encoded=readKey(value||'');
  try{
    if(!/^[a-f0-9]{64}$/.test(encoded))throw Error();
    const bytes=Uint8Array.from(encoded.match(/../g),s=>parseInt(s,16));
    const key=await crypto.subtle.importKey('raw',bytes,{name:'AES-GCM'},false,['decrypt']);
    const response=await fetch('./app.bin',{cache:'no-cache'});
    if(!response.ok)throw Error();
    const blob=new Uint8Array(await response.arrayBuffer());
    const decoded=await crypto.subtle.decrypt({name:'AES-GCM',iv:blob.slice(0,12)},key,blob.slice(12));
    const app=JSON.parse(new TextDecoder().decode(decoded));
    const script=URL.createObjectURL(new Blob([app.js],{type:'text/javascript'}));
    get('look').textContent=app.css;
    document.body.innerHTML=app.html;
    try{await import(script)}finally{URL.revokeObjectURL(script)}
    const actions=document.querySelector('.actions');
    const btn=document.createElement('button');
    btn.style.fontSize='14px';
    let saved=remembered===encoded;
    function label(){btn.textContent=saved?'이 기기에서 열쇠 지우기':'이 기기에 열쇠 기억하기'}
    label();
    btn.onclick=()=>{
      try{
        if(saved){localStorage.removeItem(storageName);location.reload();return}
        localStorage.setItem(storageName,encoded);saved=true;label();
      }catch{alert('이 브라우저에서는 열쇠를 저장할 수 없습니다.')}
    };
    actions.append(btn);
    if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
  }catch{
    if(!get('lock')){document.body.textContent='앱을 시작하지 못했습니다. 최신 브라우저에서 다시 열어 주세요.';return}
    if(value)get('notice').textContent='링크나 연결 상태를 확인한 뒤 다시 열어 주세요.';
    get('lock').hidden=false;
  }
}
get('unlock').onclick=()=>{const text=get('key').value;get('key').value='';unlock(text)};
get('key').onkeydown=e=>{if(e.key==='Enter')get('unlock').click()};
unlock(supplied||remembered);
