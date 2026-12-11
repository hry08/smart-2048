// Wait till the browser is ready to render the game (avoids glitches)
window.requestAnimationFrame(function () {
  var storageManager = new LocalStorageManager();
  var i18n = new I18n(storageManager);

  i18n.apply();

  new SponsorDialog();

  new GameManager(4, KeyboardInputManager, HTMLActuator,
                  storageManager, i18n);
});
