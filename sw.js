// 오프라인용: 한 번 받은 화면과 글꼴을 기기에 보관한다.
var CACHE='elp-v8';
var CORE=['./','index.html','manifest.webmanifest','icon-180.png','icon-512.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(CORE)}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET'||e.request.url.indexOf('http')!==0)return;
  if(e.request.url.indexOf('version.json')>=0)return; // 버전 확인은 항상 인터넷에서
  var nav=e.request.mode==='navigate';
  e.respondWith(caches.open(CACHE).then(function(c){
    return c.match(e.request,{ignoreSearch:nav}).then(function(hit){
      var net=fetch(e.request,nav?{cache:'no-cache'}:undefined).then(function(r){
        if(r&&(r.ok||r.type==='opaque'))c.put(e.request,r.clone());
        return r;
      });
      if(!hit)return net;
      if(!nav){net.catch(function(){});return hit}
      // 화면은 인터넷이 되면 새 버전을 먼저 쓰고, 3초 안에 안 오면 보관본을 쓴다.
      return Promise.race([net,new Promise(function(res){setTimeout(function(){res(hit)},3000)})]).catch(function(){return hit});
    });
  }));
});
