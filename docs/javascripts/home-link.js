/* Клик по названию сайта в шапке ведёт на главную.
   Делегирование на document: шапка переживает instant-навигацию. */
document.addEventListener("click", function (e) {
  var topic = e.target.closest(".md-header__topic:first-child");
  var logo = document.querySelector("a.md-header__button.md-logo");
  if (topic && logo) logo.click();
});
