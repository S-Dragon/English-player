// 오프라인용: 한 번 받은 화면과 글꼴을 기기에 보관한다.
var CACHE='elp-v1';
var CORE=['./','index.html','manifest.webmanifest','icon-180.png','icon-512.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(CORE)}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET'||e.request.url.indexOf('http')!==0)return;
  e.respondWith(caches.open(CACHE).then(function(c){
    return c.match(e.request,{ignoreSearch:e.request.mode==='navigate'}).then(function(hit){
      var net=fetch(e.request).then(function(r){
        if(r&&(r.ok||r.type==='opaque'))c.put(e.request,r.clone());
        return r;
      });
      if(hit){net.catch(function(){});return hit}
      return net;
    });
  }));
});
