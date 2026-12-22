(() => {
    const all = window.peakyProducts || [];
    const host = document.getElementById("favoriteItems");

    const money = (value) => `£${Number(value || 0).toFixed(2)}`;

    const readFavorites = () => {
        try {
            const value = JSON.parse(localStorage.getItem("pb_favorites") || "[]");
            return Array.isArray(value) ? value.map(String) : [];
        } catch {
            return [];
        }
    };

    const saveFavorites = (favorites) => {
        localStorage.setItem("pb_favorites", JSON.stringify(favorites));
    };

    const readBag = () => {
        try {
            return JSON.parse(localStorage.getItem("pb_bag") || "[]");
        } catch {
            return [];
        }
    };

    function renderFavorites() {
        const products = readFavorites()
            .map((id) => all.find((product) => String(product.id) === String(id)))
            .filter(Boolean);

        if (products.length === 0) {
            host.innerHTML = `
                <div class="empty-state">
                    Your favourites list is empty ♡
                    <a href="index.htm">Continue shopping</a>
                </div>
            `;
            return;
        }

        host.innerHTML = products.map((product) => `
            <article class="pb-row">
                <a href="ekran.htm?id=${encodeURIComponent(product.id)}">
                    <img src="${product.image}" alt="${product.name}">
                </a>
                <div>
                    <h3>
                        <a href="ekran.htm?id=${encodeURIComponent(product.id)}"
                           style="color:inherit;text-decoration:none">
                            ${product.name}
                        </a>
                    </h3>
                    <p>${money(product.price)}</p>
                </div>
                <button class="primary-btn" data-add="${product.id}" type="button">
                    Add to Bag
                </button>
                <button class="remove-btn" data-remove="${product.id}" type="button">
                    Remove
                </button>
            </article>
        `).join("");
    }

    host.addEventListener("click", (event) => {
        const removeButton = event.target.closest("[data-remove]");

        if (removeButton) {
            const favorites = readFavorites().filter(
                (id) => id !== removeButton.dataset.remove
            );

            saveFavorites(favorites);
            renderFavorites();
            return;
        }

        const addButton = event.target.closest("[data-add]");

        if (addButton) {
            const bag = readBag();
            const productId = addButton.dataset.add;

            if (!bag.some((item) => item.id === productId)) {
                bag.push({ id: productId, size: "M" });
                localStorage.setItem("pb_bag", JSON.stringify(bag));
            }

            addButton.textContent = "Added";
        }
    });

    renderFavorites();

    const count = document.getElementById("bagCount");
    if (count) {
        try {
            const bag = JSON.parse(localStorage.getItem("pb_bag") || "[]");
            count.textContent = Array.isArray(bag) ? bag.length : 0;
        } catch {
            count.textContent = "0";
        }
    }
})();
