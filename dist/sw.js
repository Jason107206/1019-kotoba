'use strict';
// Generated into dist/sw.js with a revision derived from every deployable asset.
const CACHE_PREFIX='kotoba-shell-'+encodeURIComponent(new URL(self.registration.scope).pathname)+'-';
const CACHE_NAME=CACHE_PREFIX+'6282bfdd6af19e9c07d2';
const PRECACHE=["activities.js","app.js","chapter-content.js","chapter-dialogues.js","chapter-ui.js","content-repairs.js","content.js","csv-content.js","design.css","dialogue-content.js","exam-practice.js","fonts/noto-sans-jp-regional.woff2","fonts/noto-sans-tc-regional.woff2","fonts/regional.css","hiragana.js","i18n.js","icons/apple-touch-icon.png","icons/favicon-16.png","icons/favicon-32.png","icons/icon-192.png","icons/icon-512.png","icons/icon.svg","icons/lulu-actions.png","icons/lulu-cheer.png","icons/lulu-feedback-new.png","icons/lulu-feedback.png","icons/lulu-occupations.png","icons/lulu-piggy.png","icons/lulu-poses.png","icons/lulu-study.png","icons/lulu-support.png","icons/lulu-teaching.png","icons/maskable-512.png","index.html","kanji-distractors.js","kanji-writing.js","learning-navigation.js","learning-taxonomy.js","lulu-objects.js","lulu-word-plans.js","lulu.js","manifest.webmanifest","numbers.js","pwa.js","quiz2.js","selection-chips.js","style.css","textbook-vocabulary.js","vocab-revision.js","vocabulary-rebuild.js"];
const appUrl=path=>new URL(path,self.registration.scope).href;
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(PRECACHE.map(path=>new Request(appUrl(path),{cache:'reload'})))));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(CACHE_PREFIX)&&key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('message',event=>{
  if(event.data?.type==='ACTIVATE_UPDATE')self.skipWaiting();
});
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url),scope=new URL(self.registration.scope);
  if(request.method!=='GET'||url.origin!==scope.origin||!url.href.startsWith(scope.href))return;
  // Pin the HTML and scripts to one complete release until the user updates.
  const navigation=request.mode==='navigate'&&(url.pathname===scope.pathname||url.pathname===scope.pathname+'index.html');
  event.respondWith(caches.open(CACHE_NAME).then(async cache=>{
    const cached=await cache.match(navigation?appUrl('index.html'):request,{ignoreSearch:true});
    return cached||fetch(request);
  }));
});
