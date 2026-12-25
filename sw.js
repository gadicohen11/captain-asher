var CACHE='captain-asher-v48';
var ASSETS=['./','./index.html','./manifest.webmanifest','./icon-180.png'];
var WAIT=2500; /* on slow or half-dead wifi, start from the stored copy after this long */
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(ASSETS.map(function(u){return new Request(u,{cache:'reload'})}))}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.map(function(x){if(x!==CACHE&&x.indexOf('captain-asher-')===0)return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
/* never store a wifi sign-in page over the game: only a direct, successful answer from our own site counts */
function good(r){return r&&r.ok&&!r.redirected&&r.type==='basic'}
self.addEventListener('fetch',function(e){
  var q=e.request;
  if(q.method!=='GET'||new URL(q.url).origin!==self.location.origin)return;
  var key=q.mode==='navigate'?'./index.html':q;
  e.respondWith(caches.open(CACHE).then(function(c){return c.match(key,{ignoreSearch:true}).then(function(hit){
    if(hit&&self.navigator&&self.navigator.onLine===false)return hit;
    var net=fetch(q).then(function(r){if(!good(r)){if(hit)return hit;return r}var k=r.clone();return c.put(key,k).then(function(){return r})});
    if(!hit)return net.catch(function(){return c.match('./index.html')});
    e.waitUntil(net.catch(function(){}));
    return Promise.race([net.catch(function(){return hit}),new Promise(function(ok){setTimeout(function(){ok(hit.clone())},WAIT)})]);
  })}));
});
