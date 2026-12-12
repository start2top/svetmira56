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

  function previewText(html) {
    var text = String(html || "")
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    var words = text.split(" ").filter(Boolean);
    return {
      text: words.slice(0, 6).join(" "),
      truncated: words.length > 6
    };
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

    list.innerHTML = posts.map(function (post, index) {
      var image = "";
      if (post.image) {
        image = "<img src=\"" + escapeText(post.image) + "\" alt=\"" + escapeText(post.imageAlt || "") + "\"" +
          (post.imageWidth ? " width=\"" + escapeText(post.imageWidth) + "\"" : "") +
          (post.imageHeight ? " height=\"" + escapeText(post.imageHeight) + "\"" : "") +
          " decoding=\"async\"" +
          (index === 0 ? " fetchpriority=\"high\"" : " loading=\"lazy\" fetchpriority=\"low\"") +
          ">";
      }
      var preview = previewText(post.content);
      return "<li><a class=\"post-card\" href=\"post.html?id=" + encodeURIComponent(post.id) + "\">" +
        "<h2>" + escapeText(post.title) + "</h2>" +
        "<time datetime=\"" + escapeText(post.date) + "\">" + escapeText(formatDate(post.date)) + "</time>" +
        image +
        "<p class=\"post-preview\">" + escapeText(preview.text) +
        (preview.truncated ? " ......" : "") +
        " <span class=\"post-more\">Читать далее</span></p></a></li>";
    }).join("");
  }).catch(function () {
    list.innerHTML = "<li>Не удалось загрузить записи. Обновите страницу.</li>";
  });
})();
