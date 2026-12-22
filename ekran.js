(() => {
    const products = window.peakyProducts || [];
    const productId = new URLSearchParams(location.search).get("id");
    const product = products.find((item) => item.id === productId) || products[0];
    const host = document.getElementById("productDetail");

    if (!product) {
        host.innerHTML = "<p>Product not found.</p>";
        return;
    }

    const variants = product.variants || [];
    const colors = variants.length ? variants : [{
        color: "Default",
        colorHex: "#ddd",
        sizes: [
            { size: "S", price: product.price },
            { size: "M", price: product.price },
            { size: "L", price: product.price }
        ]
    }];

    let colorIndex = 0;
    let selectedSize = "";

    const getSizes = () => colors[colorIndex]?.sizes || [];

    const readBag = () => {
        try {
            return JSON.parse(localStorage.getItem("pb_bag") || "[]");
        } catch {
            return [];
        }
    };

    function renderProduct() {
        const color = colors[colorIndex];
        const sizes = getSizes();

        if (!selectedSize || !sizes.some((item) => item.size === selectedSize)) {
            selectedSize = sizes[0]?.size || "M";
        }

        const selectedVariant = sizes.find((item) => item.size === selectedSize);
        const price = Number(selectedVariant?.price ?? product.price).toFixed(2);

        host.innerHTML = `
            <div>
                <img class="detail-image" src="${product.image}" alt="${product.name}">
            </div>
            <section class="detail-info">
                <div style="font-size:13px;color:#667">
                    Peaky Blinders　›　${product.category || "Official Merchandise"}
                </div>
                <h1>${product.name}</h1>
                <p class="detail-price">£${price}</p>

                <label class="size-label">Select colour:</label>
                <div class="size-options">
                    ${colors.map((item, index) => `
                        <button data-color="${index}"
                                class="${index === colorIndex ? "selected" : ""}"
                                type="button">
                            ${item.color}
                        </button>
                    `).join("")}
                </div>

                <label class="size-label">Select size:</label>
                <div class="size-options">
                    ${sizes.map((item) => `
                        <button data-size="${item.size}"
                                class="${item.size === selectedSize ? "selected" : ""}"
                                type="button">
                            ${item.size}
                        </button>
                    `).join("")}
                </div>

                <button class="primary-btn detail-add" id="addBag" type="button">
                    Add to Bag
                </button>
                <button class="detail-fav" id="toggleFav" aria-label="Add to favourites" type="button">♡</button>

                <p class="detail-desc">
                    Step into the Shelby style with this official Peaky Blinders design.
                    Choose your preferred colour and size before adding it to your bag.
                </p>
                <p>✓ Easy Returns and Exchanges</p>
                <p>✓ Tracked Delivery</p>
            </section>
        `;

        host.querySelectorAll("[data-color]").forEach((button) => {
            button.addEventListener("click", () => {
                colorIndex = Number(button.dataset.color);
                selectedSize = "";
                renderProduct();
            });
        });

        host.querySelectorAll("[data-size]").forEach((button) => {
            button.addEventListener("click", () => {
                selectedSize = button.dataset.size;
                renderProduct();
            });
        });

        document.getElementById("addBag").addEventListener("click", () => {
            const bag = readBag();
            const alreadyAdded = bag.some(
                (item) => item.id === product.id &&
                          item.size === selectedSize &&
                          item.color === color.color
            );

            if (!alreadyAdded) {
                bag.push({
                    id: product.id,
                    size: selectedSize,
                    color: color.color
                });

                localStorage.setItem("pb_bag", JSON.stringify(bag));
            }

            document.getElementById("addBag").textContent = "Added to Bag";
            const count = document.getElementById("bagCount");
            if (count) count.textContent = bag.length;
        });

        document.getElementById("toggleFav").addEventListener("click", () => {
            let favorites = [];

            try {
                favorites = JSON.parse(localStorage.getItem("pb_favorites") || "[]");
            } catch {
                favorites = [];
            }

            const isFavorite = favorites.map(String).includes(String(product.id));

            favorites = isFavorite
                ? favorites.filter((id) => String(id) !== String(product.id))
                : [...favorites, product.id];

            localStorage.setItem("pb_favorites", JSON.stringify(favorites));
            document.getElementById("toggleFav").textContent =
                isFavorite ? "♡" : "♥";
        });
    }

    renderProduct();
    const headerCount = document.getElementById("bagCount");
    if (headerCount) headerCount.textContent = readBag().length;
})();
