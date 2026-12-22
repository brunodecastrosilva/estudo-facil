/* Estudo Fácil 2.0.0 · durante a reconstrução: apaga o app antigo guardado no aparelho e sai de cena.
   O navegador busca este arquivo sozinho ao abrir o endereço; ele toma o lugar do service worker antigo,
   apaga todos os caches, se desregistra e recarrega as abas abertas, que passam a ver a página nova. */
const CACHE = 'estudo-facil-2.0.0';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) await caches.delete(k);
  await self.registration.unregister();
  for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url);
})()));
