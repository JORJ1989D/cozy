/* Cozy: every game here is saved for offline play by the hub, so games don't start savers of their own.
   Shift+Esc goes back to the hub. Produced by Jack Orville Rose Jr. */
(function () {
  try { if ('serviceWorker' in navigator) navigator.serviceWorker.register = function () { return navigator.serviceWorker.getRegistration('../../'); }; } catch (e) {}
  addEventListener('keydown', function (e) { if (e.shiftKey && e.code === 'Escape' && window.parent === window) { e.preventDefault(); location.href = '../../index.html'; } }, true);
})();
