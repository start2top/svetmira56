(function () {
  "use strict";

  var list = document.querySelector("#posts-list");

  if (!list) {
    return;
  }

  function escapeText(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatDate(iso) {
    var date = new Date(iso + "T00:00:00");
    if (Number.isNaN(date.getTime())) {
      return iso;
    }
    return date.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  API.getPosts().then(function (posts) {
    if (!posts.length) {
      list.innerHTML = "<li>Записей пока нет.</li>";
      return;
    }

    list.innerHTML = posts.map(function (post) {
      return "<li><a href=\"post.html?id=" + encodeURIComponent(post.id) + "\">" +
        escapeText(post.title) + "</a> — <time datetime=\"" + escapeText(post.date) + "\">" +
        escapeText(formatDate(post.date)) + "</time><p>" + escapeText(post.excerpt) + "</p></li>";
    }).join("");
  }).catch(function () {
    list.innerHTML = "<li>Не удалось загрузить записи. Обновите страницу.</li>";
  });
})();
