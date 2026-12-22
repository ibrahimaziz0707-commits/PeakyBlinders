(() => {
    const products = Array.isArray(window.peakyProducts) ? window.peakyProducts : [];
    const grid = document.getElementById("catalogGrid");
    if (!grid) return;

    const typeSelect = document.getElementById("nov");
    const sizeSelect = document.getElementById("olcu");
    const colorSelect = document.getElementById("reng");
    const sortSelect = document.getElementById("sirala");
    const countLabel = document.getElementById("catalogCount");
    const emptyMessage = document.getElementById("noProducts");

    const readList = (key) => {
        try {
            const value = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(value) ? value : [];
        } catch {
            return [];
        }
    };
    const writeList = (key, value) => {
        localStorage.setItem(key, JSON.stringify(value));
    };

    const favorites = () => readList("pb_favorites").map(String);
    const allSizes = [...new Set(products.flatMap(product =>
        (product.variants || []).flatMap(variant =>
            (variant.sizes || []).map(item => item.size)
        )
    ))].sort((a, b) => {
        const order = ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "XXXXL", "XXXXXL"];
        const ai = order.indexOf(a), bi = order.indexOf(b);
        if (ai !== -1 || bi !== -1) return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
        return a.localeCompare(b, undefined, {numeric:true});
    });
    const allColors = [...new Set(products.flatMap(product =>
        (product.variants || []).map(variant => variant.color).filter(Boolean)
    ))].sort();

    [...new Set(products.map(product => product.category).filter(Boolean))].sort().forEach(category => {
        typeSelect.add(new Option(category, category));
    });
    allSizes.forEach(size => sizeSelect.add(new Option(size, size)));
    allColors.forEach(color => colorSelect.add(new Option(color, color)));

    const money = value => `£${Number(value || 0).toFixed(0)}`;

    function matchesVariant(product) {
        const variants = product.variants || [];
        const selectedSize = sizeSelect.value;
        const selectedColor = colorSelect.value;

        if (!selectedSize && !selectedColor) return true;

        return variants.some(variant => {
            const colorMatches = !selectedColor || variant.color === selectedColor;
            const sizeMatches = !selectedSize ||
                (variant.sizes || []).some(item => item.size === selectedSize);
            return colorMatches && sizeMatches;
        });
    }

    function render() {
        let filtered = products.filter(product => {
            const typeMatches = !typeSelect.value || product.category === typeSelect.value;
            return typeMatches && matchesVariant(product);
        });

        switch (sortSelect.value) {
            case "price-low":
                filtered.sort((a,b) => Number(a.price) - Number(b.price));
                break;
            case "price-high":
                filtered.sort((a,b) => Number(b.price) - Number(a.price));
                break;
            case "name":
                filtered.sort((a,b) => a.name.localeCompare(b.name));
                break;
        }

        const visible = filtered.slice(0, 40);
        countLabel.textContent = `Showing ${visible.length} of ${filtered.length} products`;
        emptyMessage.hidden = visible.length !== 0;

        grid.innerHTML = visible.map(product => {
            const isFavorite = favorites().includes(String(product.id));
            return `
                <article class="catalog-card">
                    <button class="catalog-fav ${isFavorite ? "active" : ""}"
                        type="button" data-favorite="${product.id}"
                        aria-label="Add to favorites" aria-pressed="${isFavorite}">
                        ${isFavorite ? "♥" : "♡"}
                    </button>
                    <a class="catalog-card-link" href="ekran.htm?id=${encodeURIComponent(product.id)}">
                        <div class="catalog-card-image-wrap">
                            <img class="catalog-card-image" src="${product.image}"
                                alt="${product.name}" loading="lazy">
                        </div>
                        <h3 class="catalog-card-name">${product.name}</h3>
                        <p class="catalog-card-price">${money(product.price)}</p>
                    </a>
                </article>
            `;
        }).join("");
    }

    [typeSelect, sizeSelect, colorSelect, sortSelect].forEach(control => {
        control.addEventListener("change", render);
    });

    grid.addEventListener("click", event => {
        const button = event.target.closest("[data-favorite]");
        if (!button) return;

        const id = String(button.dataset.favorite);
        let list = favorites();
        list = list.includes(id) ? list.filter(item => item !== id) : [...list, id];
        writeList("pb_favorites", list);
        render();
    });

    render();
})();