function I18n(storageManager) {
  this.storageManager = storageManager;
  this.language = storageManager.getLanguage();
}

I18n.TRANSLATIONS = {
  zh: {
    pageTitle: "Smart 2048",
    description: "2048 的中英双语版本，支持简单、普通、困难三档难度。",
    intro: '合并数字，拼出 <strong class="important">2048</strong>。',
    newGame: "新游戏",
    score: "分数",
    best: "最高分",
    difficulty: "难度",
    easy: "简单",
    normal: "普通",
    hard: "困难",
    difficultyHint: "简单会帮你，困难会挡你；普通为原版随机。切换难度会开新局。",
    languageToggle: "English",
    languageToggleAria: "切换到英文",
    howToPlay: '<strong class="important">玩法：</strong>' +
      '用方向键或滑动移动方块。两个相同数字相撞时会合并。',
    about: 'Smart 2048 基于 ' +
      '<a href="https://github.com/gabrielecirulli/2048"' +
      ' target="_blank">Gabriele Cirulli 的 2048</a>，遵循 ' +
      '<a href="LICENSE.txt">MIT 协议</a>。',
    gameOver: "游戏结束",
    youWin: "达成 2048！",
    keepGoing: "继续游戏",
    tryAgain: "再试一次",
    repo: '<a href="https://github.com/hry08/smart-2048"' +
      'target="_blank">Github 项目地址</a>'
  },
  en: {
    pageTitle: "Smart 2048",
    description: "A bilingual 2048 with Easy, Normal and Hard spawn modes.",
    intro: 'Join the numbers and get to the ' +
      '<strong class="important">2048 tile.</strong>',
    newGame: "New Game",
    score: "Score",
    best: "Best",
    difficulty: "Difficulty",
    easy: "Easy",
    normal: "Normal",
    hard: "Hard",
    difficultyHint: 'Easy helps, Hard gets in your way, Normal is the ' +
      'original random spawn. Switching difficulty starts a new game.',
    languageToggle: "中文",
    languageToggleAria: "Switch to Chinese",
    howToPlay: '<strong class="important">How to play:</strong> Use your ' +
      '<strong>arrow keys</strong> to move the tiles. When two tiles ' +
      'with the same number touch, they <strong>merge into one!</strong>',
    about: 'Smart 2048 is a fork of ' +
      '<a href="https://github.com/gabrielecirulli/2048" target="_blank">' +
      '2048</a> by Gabriele Cirulli, released under the ' +
      '<a href="LICENSE.txt">MIT license</a>.',
    gameOver: "Game over",
    youWin: "You win!",
    keepGoing: "Keep going",
    tryAgain: "Try again",
    repo: '<a href="https://github.com/hry08/smart-2048"' +
      'target="_blank">Github repo</a>'
  }
};

I18n.prototype.t = function (key) {
  var translations = I18n.TRANSLATIONS[this.language] || I18n.TRANSLATIONS.en;

  if (Object.prototype.hasOwnProperty.call(translations, key)) {
    return translations[key];
  }

  if (Object.prototype.hasOwnProperty.call(I18n.TRANSLATIONS.en, key)) {
    return I18n.TRANSLATIONS.en[key];
  }

  return key;
};

I18n.prototype.setLanguage = function (language) {
  if (language !== "zh" && language !== "en") return;
  if (this.language === language) return;

  this.language = language;
  this.storageManager.setLanguage(language);

  if (typeof document !== "undefined") {
    this.apply();
  }
};

I18n.prototype.apply = function () {
  var self = this;

  document.documentElement.lang = this.language === "zh" ? "zh-CN" : "en";
  document.title = this.t("pageTitle");

  var description = document.querySelector('meta[name="description"]');
  if (description) {
    description.setAttribute("content", this.t("description"));
  }

  var textNodes = document.querySelectorAll("[data-i18n]");
  for (var i = 0; i < textNodes.length; i++) {
    textNodes[i].textContent = self.t(
      textNodes[i].getAttribute("data-i18n"));
  }

  var htmlNodes = document.querySelectorAll("[data-i18n-html]");
  for (var j = 0; j < htmlNodes.length; j++) {
    htmlNodes[j].innerHTML = self.t(
      htmlNodes[j].getAttribute("data-i18n-html"));
  }

  var ariaNodes = document.querySelectorAll("[data-i18n-aria-label]");
  for (var k = 0; k < ariaNodes.length; k++) {
    ariaNodes[k].setAttribute("aria-label",
      self.t(ariaNodes[k].getAttribute("data-i18n-aria-label")));
  }
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = I18n;
}
