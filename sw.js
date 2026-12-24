/* Vão sem rede: com rede, sempre o que está no ar; sem rede, a última cópia guardada. Cartaz não entra (o app
   desenha o tipográfico). Mudou esta lista ou a regra: trocar o número do nome. */
var COPIA = "vao-1";
var BASE = ["./", "categorias.json", "circuitos.json", "manifest.webmanifest", "icone.svg", "icone-180.png",
  "dados/guia.json", "dados/cinema.json", "dados/arte.json", "dados/teatro.json", "dados/cartazes.json"];
var RAIZ = new URL("./", self.location).href;
function chave(url){ var u = new URL(url); u.search = ""; u.hash = ""; return u.href.replace(/\/index\.html$/, "/"); }
self.addEventListener("install", function(ev){
  ev.waitUntil(caches.open(COPIA).then(function(c){
    return Promise.all(BASE.map(function(p){ return c.add(new Request(p, {cache:"no-cache"})).catch(function(){}); }));
  }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener("activate", function(ev){
  ev.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k.indexOf("vao-") === 0 && k !== COPIA; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("fetch", function(ev){
  var r = ev.request, k = chave(r.url);
  if (r.method !== "GET" || k.indexOf(RAIZ) !== 0 || k.indexOf(RAIZ + "cartazes/") === 0) return;
  ev.respondWith(fetch(r).then(function(resp){
    if (resp.ok){ var copia = resp.clone(); ev.waitUntil(caches.open(COPIA).then(function(c){ return c.put(k, copia); })); }
    return resp;
  }, function(erro){
    return caches.match(k).then(function(guardado){ if (guardado) return guardado; throw erro; });
  }));
});
