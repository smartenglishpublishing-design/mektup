const SRC="resim.jpg",img=new Image(),board=document.getElementById('board'),ctx=board.getContext('2d'),tray=document.getElementById('tray'),msg=document.getElementById('msg'),win=document.getElementById('win');
let cw,ch,pad,W,H,dpr,H_=[],V=[],placed=[],sel=null,hover=null;
const rnd=()=>Math.random()<.5?1:-1,css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function edge(p,x1,y1,x2,y2,s){
 if(!s){p.lineTo(x2,y2);return}
 const L=Math.hypot(x2-x1,y2-y1),dx=(x2-x1)/L,dy=(y2-y1)/L,T=cw;
 const P=(u,n)=>{const a=L/2+u*T,b=n*T*s;return[x1+dx*a+dy*b,y1+dy*a-dx*b]};
 p.lineTo(...P(-.15,0));
 p.bezierCurveTo(...P(-.03,0),...P(-.09,.06),...P(-.13,.12));
 p.bezierCurveTo(...P(-.2,.27),...P(.2,.27),...P(.13,.12));
 p.bezierCurveTo(...P(.09,.06),...P(.03,0),...P(.15,0));
 p.lineTo(x2,y2);
}
function path(i){
 const r=i/3|0,c=i%3,x=c*cw,y=r*ch,p=new Path2D();
 p.moveTo(x,y);
 edge(p,x,y,x+cw,y,r?-H_[r-1][c]:0);
 edge(p,x+cw,y,x+cw,y+ch,c<2?V[r][c]:0);
 edge(p,x+cw,y+ch,x,y+ch,r<2?H_[r][c]:0);
 edge(p,x,y+ch,x,y,c?-V[r][c-1]:0);
 p.closePath();return p;
}
function paint(g,i){g.save();g.clip(path(i));g.drawImage(img,0,0,W,H);g.restore();g.strokeStyle='#fff9';g.lineWidth=1.5;g.stroke(path(i))}
function draw(){
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 for(let i=0;i<9;i++){ctx.fillStyle=css('--slot');ctx.fill(path(i));ctx.strokeStyle=css('--line');ctx.lineWidth=2;ctx.stroke(path(i))}
 placed.forEach(i=>paint(ctx,i));
}
function size(){
 const land=innerWidth>innerHeight;
 W=Math.floor(Math.min(innerWidth-(land?Math.min(innerWidth*.38,330)+40:16),(innerHeight-(land?100:220))*2/3,520));
 W=Math.max(W,210);H=W*1.5;cw=W/3;ch=H/3;pad=cw*.24;dpr=devicePixelRatio||1;
 board.width=W*dpr;board.height=H*dpr;board.style.width=W+'px';board.style.height=H+'px';
 draw();
 [...tray.children].forEach(b=>{
  const i=+b.dataset.i,k=b.firstChild,g=k.getContext('2d');
  k.width=(cw+2*pad)*dpr;k.height=(ch+2*pad)*dpr;
  g.setTransform(dpr,0,0,dpr,(pad-(i%3)*cw)*dpr,(pad-(i/3|0)*ch)*dpr);paint(g,i);
 });
}
function start(){
 const s=document.getElementById('song');s.pause();s.currentTime=0;
 H_=[0,1].map(()=>[rnd(),rnd(),rnd()]);V=[0,1,2].map(()=>[rnd(),rnd()]);
 placed=[];sel=null;win.classList.remove('on');win.querySelectorAll('.h').forEach(e=>e.remove());
 tray.innerHTML='';tray.style.display='';msg.textContent='Bir parça seç, sonra yerine dokun';
 const order=[...Array(9).keys()];
 do{for(let i=8;i;i--){const j=Math.random()*(i+1)|0;[order[i],order[j]]=[order[j],order[i]]}}while(order.every((v,i)=>v===i));
 order.forEach(i=>{
  const b=document.createElement('button');b.dataset.i=i;b.setAttribute('aria-label','Yapboz parçası');b.append(document.createElement('canvas'));
  b.onclick=()=>{sel=b;[...tray.children].forEach(x=>x.classList.toggle('sel',x===b));msg.textContent='Şimdi yerine dokun'};
  tray.append(b);
 });
 size();
}
board.onclick=e=>{
 if(!sel){msg.textContent='Önce bir parça seç canım';return}
 const r=board.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
 ctx.setTransform(1,0,0,1,0,0);
 let slot=-1;for(let i=0;i<9;i++)if(ctx.isPointInPath(path(i),x,y)){slot=i;break}
 if(slot<0||placed.includes(slot))return;
 if(slot!==+sel.dataset.i){
  msg.textContent='Yanlış canım 🙈';
  board.classList.remove('shake');void board.offsetWidth;board.classList.add('shake');return;
 }
 placed.push(slot);sel.remove();sel=null;draw();
 msg.textContent='Aferin canım 💕';
 if(placed.length===9){play();tray.style.display='none';msg.textContent='Tamamlandı!';setTimeout(finish,600)}
};
const song=document.getElementById('song'),music=document.getElementById('music');
const label=()=>music.textContent=song.paused?'Müziği çal 🎵':'Müziği durdur';
song.onplay=song.onpause=label;
function play(){song.play().catch(label)}
music.onclick=()=>song.paused?play():song.pause();
function finish(){
 win.classList.add('on');
 for(let i=0;i<24;i++){const s=document.createElement('span');s.className='h';s.textContent='❤';s.style.cssText=`left:${Math.random()*100}%;font-size:${14+Math.random()*28}px;animation-duration:${4+Math.random()*5}s;animation-delay:${Math.random()*3}s`;win.append(s)}
}
document.getElementById('again').onclick=start;
img.onload=()=>{document.getElementById('full').src=SRC;start();addEventListener('resize',size)};
img.src=SRC;
