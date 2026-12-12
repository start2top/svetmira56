const API = (() => {
  let cache = null;

  function load() {
    if (!cache) {
      cache = fetch("data/posts.json").then((response) => {
        if (!response.ok) {
          throw new Error("Не удалось загрузить записи");
        }
        return response.json();
      }).then((data) => (data && Array.isArray(data.posts) ? data.posts : []));
    }
    return cache;
  }

  return {
    getPosts() {
      return load().then((posts) => posts.map((post) => ({
        id: post.id,
        title: post.title,
        date: post.date,
        excerpt: post.excerpt,
        image: post.image,
        imageAlt: post.imageAlt,
        imageWidth: post.imageWidth,
        imageHeight: post.imageHeight,
        content: post.content
      })));
    },

    getPost(id) {
      const numericId = Number(id);
      return load().then((posts) => posts.find((post) => post.id === numericId) || null);
    }
  };
})();
