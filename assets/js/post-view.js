(function () {
  "use strict";

  var article = document.querySelector("#post");

  if (!article) {
    return;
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

  function setMeta(attr, name, content) {
    var selector = "meta[" + attr + "=\"" + name + "\"]";
    var meta = document.head.querySelector(selector);
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute(attr, name);
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", content);
  }

  function showMessage(text) {
    article.innerHTML = "";
    var paragraph = document.createElement("p");
    paragraph.textContent = text;
    article.appendChild(paragraph);
  }

  var rawId = new URLSearchParams(location.search).get("id");

  if (rawId === null || String(rawId).trim() === "") {
    document.title = "Пост не найден | Церковь «Свет мира»";
    showMessage("Пост не найден");
    return;
  }

  API.getPost(rawId).then(function (post) {
    if (!post) {
      document.title = "404 — пост не найден | Церковь «Свет мира»";
      showMessage("404 — пост не найден");
      return;
    }

    document.title = post.title + " | Церковь «Свет мира»";
    if (post.excerpt) {
      setMeta("name", "description", post.excerpt);
      setMeta("property", "og:description", post.excerpt);
    }
    setMeta("property", "og:title", document.title);
    if (post.image) {
      setMeta("property", "og:image", post.image);
    }
    article.innerHTML = "";

    var header = document.createElement("header");
    header.className = "post-header";

    var meta = document.createElement("p");
    meta.className = "meta";
    var time = document.createElement("time");
    time.dateTime = post.date;
    time.textContent = formatDate(post.date);
    meta.appendChild(time);

    var title = document.createElement("h1");
    title.textContent = post.title;
    header.appendChild(meta);
    header.appendChild(title);

    var body = document.createElement("div");
    body.className = "post-body";
    body.innerHTML = post.content;

    article.appendChild(header);

    if (post.image) {
      var figure = document.createElement("figure");
      figure.className = "post-figure";
      var image = document.createElement("img");
      image.src = post.image;
      image.alt = post.imageAlt || "";
      image.decoding = "async";
      image.setAttribute("fetchpriority", "high");
      if (post.imageWidth) {
        image.width = post.imageWidth;
      }
      if (post.imageHeight) {
        image.height = post.imageHeight;
      }
      figure.appendChild(image);
      article.appendChild(figure);
    }

    article.appendChild(body);
  }).catch(function () {
    document.title = "Ошибка | Церковь «Свет мира»";
    showMessage("Не удалось загрузить запись. Обновите страницу.");
  });
})();
