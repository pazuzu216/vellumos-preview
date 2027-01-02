'use strict';
const video=document.querySelector('video');
const statusLine=document.querySelector('output');
const buttons=document.querySelectorAll('button');
let mode='solo',channel,url,busy=false;
function send(){
  if(channel&&mode==='lead'&&video.readyState>=1)
    channel.postMessage({time:video.currentTime,paused:video.paused,rate:video.playbackRate});
}
function setMode(value){
  mode=value;
  for(const button of buttons)button.setAttribute('aria-pressed',button.id===mode);
  statusLine.value={solo:'Local playback',lead:'Leading on this device',follow:'Waiting for leader'}[mode];
  send();
}
for(const button of buttons)button.onclick=()=>setMode(button.id);
function release(){
  if(channel)channel.close();
  channel=null;
  if(url)URL.revokeObjectURL(url);
}
document.querySelector('input').onchange=async e=>{
  const file=e.target.files[0];
  if(!file)return;
  release();setMode('solo');
  url=URL.createObjectURL(file);
  video.src=url;
  for(const button of buttons)button.disabled=button.id!=='solo';
  if(!window.BroadcastChannel)return;
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(file.name+':'+file.size));
  if(file!==e.target.files[0])return;
  channel=new BroadcastChannel('vellumos-video:'+Array.from(new Uint8Array(digest)).join('.'));
  channel.onmessage=async ({data})=>{
    if(mode!=='follow'||busy||video.readyState<1||!Number.isFinite(data?.time)||!Number.isFinite(data.rate))return;
    if(data.rate<0.25||data.rate>4)return;
    busy=true;
    try{
      if(Math.abs(video.currentTime-data.time)>(data.paused?0.04:0.35))video.currentTime=data.time;
      video.playbackRate=data.rate;
      if(data.paused)video.pause();
      else if(video.paused)await video.play();
      statusLine.value='Following on this device';
    }catch{statusLine.value='Press Play to allow playback'}
    finally{busy=false}
  };
  for(const button of buttons)button.disabled=false;
};
for(const event of ['play','pause','seeked','ratechange','ended'])video.addEventListener(event,send);
video.onerror=()=>{statusLine.value='Cannot play this file'};
const heartbeat=setInterval(send,750);
window.addEventListener('pagehide',()=>{clearInterval(heartbeat);release()});
