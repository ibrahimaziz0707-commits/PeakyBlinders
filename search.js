(() => {
    const products = Array.isArray(window.peakyProducts) ? window.peakyProducts : [];
    const input = document.getElementById("searchInput");
    const form = document.getElementById("searchForm");
    const results = document.getElementById("searchResults");
    const count = document.getElementById("searchCount");
    const empty = document.getElementById("searchEmpty");

    const readFavorites = () => {
        try {
            const value = JSON.parse(localStorage.getItem("pb_favorites") || "[]");
            return Array.isArray(value) ? value.map(String) : [];
        } catch {
            return [];
        }
    };

    function render() {
        const query = input.value.trim().toLowerCase();
        if (!query) {
            results.innerHTML = "";
            count.textContent = "";
            empty.hidden = false;
            empty.textContent = "Enter a product name to search the collection.";
            return;
        }

        const found = products.filter(product =>
            [product.name, product.category, ...(product.variants || []).map(v => v.color)]
                .filter(Boolean).join(" ").toLowerCase().includes(query)
        );

        count.textContent = `${found.length} products found`;
        empty.hidden = found.length > 0;
        empty.textContent = "No products found. Try another search.";
        const favorites = readFavorites();

        results.innerHTML = found.map(product => {
            const active = favorites.includes(String(product.id));
            return `
                <article class="search-card">
                    <button class="search-fav ${active ? "active" : ""}"
                        type="button" data-favorite="${product.id}"
                        aria-label="Add to favorites" aria-pressed="${active}">
                        ${active ? "♥" : "♡"}
                    </button>
                    <a class="search-card-link" href="ekran.htm?id=${encodeURIComponent(product.id)}">
                        <div class="search-card-image-wrap">
                            <img class="search-card-image" src="${product.image}"
                                alt="${product.name}" loading="lazy">
                        </div>
                        <h3>${product.name}</h3>
                        <p>£${Number(product.price || 0).toFixed(0)}</p>
                    </a>
                </article>`;
        }).join("");
    }

    input.addEventListener("input", render);
    form.addEventListener("submit", event => {
        event.preventDefault();
        render();
    });

    results.addEventListener("click", event => {
        const button = event.target.closest("[data-favorite]");
        if (!button) return;
        const id = String(button.dataset.favorite);
        let list = readFavorites();
        list = list.includes(id) ? list.filter(item => item !== id) : [...list, id];
        localStorage.setItem("pb_favorites", JSON.stringify(list));
        render();
    });

    const params = new URLSearchParams(location.search);
    input.value = params.get("q") || "";
    render();
    input.focus();
})();