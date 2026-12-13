// A separate scope keeps Flutter's app worker in charge of the game itself.
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(openGame());
});

async function openGame() {
  const home = new URL('../', self.registration.scope);
  const windows = await self.clients.matchAll({
    type: 'window', includeUncontrolled: true,
  });
  for (const client of windows) {
    if (client.frameType !== 'top-level' || !client.url.startsWith(home.href)) continue;
    client.postMessage('bw-sudoku:open-game');
    await client.focus();
    return;
  }
  await self.clients.openWindow(home.href);
}
