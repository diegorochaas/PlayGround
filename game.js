(()=>{'use strict';
const c=document.querySelector('#game'),x=c.getContext('2d');x.imageSmoothingEnabled=false;
const W=512,H=320;
const keys={};let pointer={left:false,right:false,jump:false,attack:false,team:false};
addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowLeft','ArrowRight','ArrowUp','KeyZ','KeyX','KeyC','Space'].includes(e.code))e.preventDefault();});
addEventListener('keyup',e=>keys[e.code]=false);

const S={title:true,playing:false,paused:false,over:false,won:false,score:0,lives:3,stage:1,time:0,shake:0,flash:0,ring:null};
const world={w:1850,ground:260};
let player,boss,enemies,projectiles,pickups,particles,clouds;

function rng(n){let a=0;for(let i=0;i<n;i++)a=(a*16807)%2147483647;return a/2147483647}
function reset(){
 player={x:58,y:world.ground-44,vx:0,vy:0,w:22,h:44,dir:1,color:'#ef3048',hp:100,energy:100,attack:0,inv:0,walk:0,jump:false};
 boss={x:1680,y:216,w:58,h:52,vx:-1,vy:0,hp:180,max:180,mode:0,cool:90,hit:0,active:false};
 enemies=[];for(let i=0;i<10;i++)enemies.push({x:330+i*125+(i%3)*35,y:world.ground-38,w:24,h:38,vx:i%2?-.5:.5,hp:28,hit:0,attack:0,type:i%3});
 projectiles=[];pickups=[];particles=[];clouds=[];for(let i=0;i<14;i++)clouds.push({x:i*150+50,y:35+(i*37)%85,w:38+(i%3)*20});
 S.score=0;S.lives=3;S.time=0;S.over=false;S.won=false;S.playing=true;S.paused=false;S.title=false;S.stage=1;
}
function rect(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function hitPlayer(p){if(player.inv>0)return;player.hp-=p;player.inv=60;S.shake=8;burst(player.x+11,player.y+20,'#ffea56',10);if(player.hp<=0){S.lives--;if(S.lives>0){player.hp=100;player.x=70;player.y=world.ground-44;player.inv=120}else S.over=true}}
function burst(x,y,color,n){for(let i=0;i<n;i++)particles.push({x,y,vx:(rng(i+S.time*2)-.5)*5,vy:(rng(i*3+S.time)-.5)*5,life:20+rng(i)*20,color,size:2+rng(i*7)*3})}

const colors=['#e62d45','#2b78e5','#2ebd66','#efbd2d','#ec7f32','#9a52d1'];
let cam=0;
function update(){
 if(S.title){if(keys.Enter||keys.Space||pointer.attack){reset();pointer.attack=false}return}
 if(S.over||S.won){if(keys.Enter||pointer.attack){S.title=true;pointer.attack=false}return}
 if(keys.KeyP||keys.Escape){S.paused=!S.paused;keys.KeyP=false;keys.Escape=false}
 if(S.paused)return;
 S.time++;S.shake=Math.max(0,S.shake-1);S.flash=Math.max(0,S.flash-1);
 const left=keys.ArrowLeft||keys.KeyA||pointer.left,right=keys.ArrowRight||keys.KeyD||pointer.right;
 if(left){player.vx-=.34;player.dir=-1}if(right){player.vx+=.34;player.dir=1}
 player.vx*=.82;if(Math.abs(player.vx)<.05)player.vx=0;player.vx=Math.max(-3.2,Math.min(3.2,player.vx));
 if((keys.ArrowUp||keys.KeyW||keys.Space||pointer.jump)&&!player.jump&&player.y>=world.ground-player.h-1){player.vy=-8.2;player.jump=true;pointer.jump=false}
 if(!((keys.ArrowUp||keys.KeyW||keys.Space||pointer.jump)))player.jump=false;
 player.vy+=.42;player.x+=player.vx;player.y+=player.vy;if(player.y+player.h>world.ground){player.y=world.ground-player.h;player.vy=0}
 player.x=Math.max(8,Math.min(world.w-player.w-8,player.x));if(Math.abs(player.vx)>.25)player.walk+=.25;
 if(player.inv>0)player.inv--;if(player.attack>0)player.attack--; 
 const attack=keys.KeyZ||keys.KeyX||keys.ControlLeft||pointer.attack;
 if(attack&&player.attack<=0){player.attack=12;S.ring={x:player.dir>0?player.x+18:player.x-20,y:player.y+8,t:8};S.shake=2;for(const e of enemies){if(Math.abs(e.x-player.x)<38&&Math.abs(e.y-player.y)<45){e.hp-=16;e.hit=12;if(e.hp<=0){burst(e.x+12,e.y+18,'#ffe94b',14);S.score+=500;if(rng(e.x)>0.65)pickups.push({x:e.x,y:e.y-3,type:rng(e.x)>0.55?'energy':'hp',t:600})}}}if(boss.active&&Math.abs(boss.x-player.x)<55&&Math.abs(boss.y-player.y)<60){boss.hp-=10;boss.hit=10;S.score+=100}}
 player.energy=Math.min(100,player.energy+.09);
 if((keys.KeyC||pointer.team)&&player.energy>=100){player.energy=0;S.flash=12;S.shake=12;burst(player.x,player.y,'#57d9ff',30);for(const e of enemies){if(Math.abs(e.x-player.x)<130){e.hp-=35;if(e.hp<=0){S.score+=500;burst(e.x,e.y,'#fff1a6',12)}}}if(boss.active&&boss.hp>0)boss.hp-=25;pointer.team=false}
 for(const e of enemies){if(e.hp<=0)continue;e.hit=Math.max(0,e.hit-1);if(Math.abs(e.x-player.x)<210)e.vx=e.x>player.x?-0.7:0.7;e.x+=e.vx;if(e.hit===0&&rect(e,player))hitPlayer(8);if(e.attack>0)e.attack--;}
 enemies=enemies.filter(e=>e.hp>0);
 if(player.x>1450&&!boss.active)boss.active=true;
 if(boss.active){boss.hit=Math.max(0,boss.hit-1);boss.cool--;if(boss.cool<0){boss.cool=75+rng(S.time)*50;const dy=player.y-boss.y;projectiles.push({x:boss.x,y:boss.y+20,vx:(player.x>boss.x?-1:1)*(rng(boss.cool)*1.5+2),vy:dy>0?1.2:-1.2,w:8,h:8,life:150,boss:true})}boss.x+=boss.x>player.x?-0.55:0.55;if(rect(boss,player)&&boss.hit===0)hitPlayer(14);if(boss.hp<=0){S.won=true;S.score+=5000;burst(boss.x,boss.y,'#fff1a6',60)}}
 for(const p of projectiles){p.x+=p.vx;p.y+=p.vy;p.life--;if(rect(p,player)){hitPlayer(p.boss?12:8);p.life=0}}projectiles=projectiles.filter(p=>p.life>0);
 for(const q of pickups){q.t--;if(rect(q,player)){if(q.type==='hp')player.hp=Math.min(100,player.hp+25);else player.energy=Math.min(100,player.energy+30);q.t=0}}pickups=pickups.filter(q=>q.t>0);
 for(const p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=.12;p.life--}particles=particles.filter(p=>p.life>0);
 cam+=((player.x-180)-cam)*.09;cam=Math.max(0,Math.min(world.w-W,cam));
}

function poly(points,fill){x.fillStyle=fill;x.beginPath();x.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)x.lineTo(points[i],points[i+1]);x.closePath();x.fill()}
function text(t,tx,ty,col='#fff',size=8,align='left'){x.font=`bold ${size}px monospace`;x.textAlign=align;x.fillStyle='#111128';x.fillText(t,tx+2,ty+2);x.fillStyle=col;x.fillText(t,tx,ty);x.textAlign='left'}
function draw(){
 x.save();if(S.shake)x.translate((rng(S.time)-.5)*S.shake,(rng(S.time*2)-.5)*S.shake);
 const sky=x.createLinearGradient(0,0,0,260);sky.addColorStop(0,'#392267');sky.addColorStop(.55,'#d74a78');sky.addColorStop(1,'#ff9b62');x.fillStyle=sky;x.fillRect(0,0,W,H);
 // sun and city
 x.fillStyle='#ffc66d';x.fillRect(330-cam*.08,42,54,54);for(let i=0;i<9;i++){let bx=60+i*68-(cam*.18%68);x.fillStyle=i%2?'#5b3b79':'#493268';x.fillRect(bx,150-(i%3)*18,48,110);x.fillStyle='#ffb86b';for(let yy=158-(i%3)*18;yy<236;yy+=16)for(let xx=bx+8;xx<bx+40;xx+=12)x.fillRect(xx,yy,5,4)}
 // mountains
 for(let i=-1;i<7;i++){let sx=i*110-cam*.28%110;poly([sx,210,sx+55,130,sx+110,210],'#2d315e');poly([sx+55,130,sx+38,155,sx+55,147,sx+67,158],'#5c477d')}
 // clouds
 for(const cl of clouds)x.fillStyle='#ffd1ab',x.fillRect(cl.x-cam*.12,cl.y,cl.w,7),x.fillRect(cl.x-cam*.12+8,cl.y-5,cl.w-16,5);
 // ground
 x.fillStyle='#25313e';x.fillRect(0,world.ground-cam*0,W,H-world.ground);x.fillStyle='#38485a';x.fillRect(0,world.ground-cam*0,W,8);x.fillStyle='#d9c56a';for(let i=0;i<40;i++)x.fillRect(i*32-(cam%32),268+(i%3)*7,18,3);
 // street props
 for(let i=0;i<16;i++){let px=i*145-cam*.7; if(px>-30&&px<W+30){x.fillStyle='#171b34';x.fillRect(px,232,7,28);x.fillStyle='#69bde0';x.fillRect(px-6,228,19,5)}}
 // world objects
 x.save();x.translate(-cam,0);
 // barricades and signs
 for(let i=0;i<7;i++){let bx=250+i*210;x.fillStyle='#bfc1aa';x.fillRect(bx,245,52,15);x.fillStyle='#e64a4a';for(let j=0;j<3;j++)x.fillRect(bx+j*16,246,7,14)}
 for(const q of pickups){x.fillStyle=q.type==='hp'?'#39ed86':'#49baff';x.fillRect(q.x,q.y,12,12);x.fillStyle='#fff';x.fillRect(q.x+5,q.y+3,3,7);x.fillRect(q.x+3,q.y+5,7,3)}
 // enemies
 for(const e of enemies){if(e.hp<=0)continue;x.save();x.translate(e.x,e.y);if(e.hit)x.globalAlpha=.65;x.fillStyle=e.type===0?'#77708c':e.type===1?'#5a5c79':'#9861a3';x.fillRect(3,8,18,24);x.fillStyle='#24243e';x.fillRect(0,20,5,17);x.fillRect(19,20,5,17);x.fillStyle='#e8a06f';x.fillRect(5,2,14,10);x.fillStyle='#151528';x.fillRect(4,0,16,4);x.fillRect(1,7,8,3);x.fillStyle='#fff';x.fillRect(8,5,3,2);x.fillRect(14,5,3,2);x.restore()}
 // boss
 if(boss.active){x.save();x.translate(boss.x,boss.y);x.fillStyle=boss.hit?'#fff':'#4b204f';x.fillRect(8,12,42,40);x.fillStyle='#8c3e75';x.fillRect(0,20,58,24);x.fillStyle='#d19a76';x.fillRect(13,0,32,18);x.fillStyle='#241529';x.fillRect(11,-5,36,8);x.fillStyle='#ffdc58';x.fillRect(17,7,7,4);x.fillRect(34,7,7,4);x.fillStyle='#df4058';x.fillRect(21,26,16,5);x.restore();if(boss.hp>0){x.fillStyle='#171526';x.fillRect(170,44,172,10);x.fillStyle='#e74762';x.fillRect(172,46,168*boss.hp/boss.max,6);text('GENERAL VENOM',256,40,'#fff',7,'center')}}
 // projectiles
 for(const p of projectiles){x.fillStyle='#ff8b45';x.beginPath();x.arc(p.x,p.y,5,0,7);x.fill();x.fillStyle='#fff25c';x.fillRect(p.x-2,p.y-2,4,4)}
 // player
 x.save();x.translate(player.x,player.y);if(player.inv>0&&Math.floor(player.inv/4)%2)x.globalAlpha=.35;if(player.dir<0){x.translate(player.w,0);x.scale(-1,1)}const col=colors[S.stage-1];x.fillStyle=col;x.fillRect(4,11,14,27);x.fillStyle='#f1c397';x.fillRect(5,2,12,11);x.fillStyle='#1d2b55';x.fillRect(4,0,14,4);x.fillStyle='#b7e8ff';x.fillRect(7,5,7,3);x.fillStyle='#d5d7e8';x.fillRect(0,35,8,9);x.fillRect(14,35,8,9);x.fillStyle='#f2efbd';x.fillRect(2,38,8,6);x.fillRect(12,38,8,6);if(player.attack>0){x.fillStyle='#f8f3cf';x.fillRect(18,13,16,4);x.fillStyle='#fff';x.fillRect(30,11,8,8)}x.restore();
 x.restore();
 // particles
 for(const p of particles){x.fillStyle=p.color;x.fillRect(p.x-cam,p.y,p.size,p.size)}
 // hud
 x.fillStyle='#171626';x.fillRect(0,0,W,34);x.fillStyle='#ecedf7';text('RED RANGER',12,12,'#fff',8);text('×'+S.lives,82,12,'#ffdb55',8);text('SCORE '+String(S.score).padStart(7,'0'),8,28,'#fff',8);text('HP',410,12,'#fff',7);x.fillStyle='#352844';x.fillRect(432,5,68,8);x.fillStyle='#ec4a63';x.fillRect(434,7,64*player.hp/100,4);text('ENERGY',410,25,'#fff',7);x.fillStyle='#352844';x.fillRect(452,19,48,8);x.fillStyle='#55c8ff';x.fillRect(454,21,44*player.energy/100,4);
 if(S.ring){x.strokeStyle='#ffed9c';x.lineWidth=3;x.strokeRect(S.ring.x-cam,S.ring.y,28,28);S.ring.t--} 
 if(S.flash)poly([0,34,W,34,W,H,0,H],'rgba(255,255,255,.35)');
 x.restore();
 if(S.title)drawTitle();if(S.paused)drawBox('PAUSED','Press P to continue');if(S.over)drawBox('DEFEATED','ENTER to retry');if(S.won)drawBox('VICTORY!','ENTER for menu',true);
}
function drawTitle(){x.fillStyle='#090919';x.fillRect(0,0,W,H);for(let i=0;i<25;i++){x.fillStyle=i%2?'#171638':'#24205a';x.fillRect(i*22-(S.time*.2%22),0,11,H)}x.fillStyle='#101527';x.fillRect(82,38,348,224);x.fillStyle='#d8d4f1';x.fillRect(90,46,332,208);x.fillStyle='#11152d';x.fillRect(98,54,316,192);text('POWER',256,96,'#ffdc58',30,'center');text('RANGERS',256,128,'#f04a64',34,'center');text('16-BIT MORPHIN MISSION',256,150,'#75daf7',8,'center');x.fillStyle='#232752';x.fillRect(166,174,180,30);text('PRESS ENTER',256,194,'#fff',10,'center');text('A/D  MOVE   Z/X  ATTACK',256,224,'#cbd0e8',7,'center');text('C  TEAM ATTACK   P  PAUSE',256,238,'#cbd0e8',7,'center')}
function drawBox(title,sub,winner=false){x.fillStyle='rgba(4,4,18,.72)';x.fillRect(0,0,W,H);x.fillStyle='#10142d';x.fillRect(100,115,312,90);x.fillStyle=winner?'#ffdc58':'#f04a64';x.fillRect(108,123,296,74);x.fillStyle='#11152d';x.fillRect(116,131,280,58);text(title,256,158, '#fff',18,'center');text(sub,256,183,'#aeb7d4',8,'center')}

let touchStart=false;
function setupTouch(){
 const m=document.createElement('div');m.style.cssText='position:fixed;inset:auto 0 0 0;height:110px;display:none;pointer-events:none;z-index:5';m.innerHTML=`<div id="pad" style="position:absolute;left:12px;bottom:12px;width:150px;height:86px;pointer-events:auto"><button data-k="left" style="position:absolute;left:0;bottom:0;width:62px;height:62px">◀</button><button data-k="right" style="position:absolute;right:0;bottom:0;width:62px;height:62px">▶</button></div><div id="acts" style="position:absolute;right:12px;bottom:10px;width:170px;height:90px;pointer-events:auto"><button data-k="jump" style="position:absolute;left:0;bottom:0;width:58px;height:58px">A</button><button data-k="attack" style="position:absolute;right:45px;bottom:28px;width:58px;height:58px">B</button><button data-k="team" style="position:absolute;right:0;bottom:0;width:46px;height:46px">C</button></div>`;document.body.appendChild(m);
 if(matchMedia('(pointer:coarse)').matches)m.style.display='block';
 document.querySelectorAll('button').forEach(b=>{const k=b.dataset.k;b.style.cssText+=';border:3px solid rgba(255,255,255,.7);border-radius:50%;background:rgba(20,22,55,.72);color:#fff;font:bold 15px monospace;touch-action:none';const on=e=>{e.preventDefault();pointer[k]=true};const off=e=>{e.preventDefault();pointer[k]=false};b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);});
}setupTouch();
function loop(){update();draw();requestAnimationFrame(loop)}
reset();S.playing=false;S.title=true;loop();
})();