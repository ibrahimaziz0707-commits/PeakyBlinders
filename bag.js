(() => {
    const all = window.peakyProducts || [];
    const host = document.getElementById("bagItems");
    const subtotalElement = document.getElementById("bagSubtotal");

    const money = (value) => `£${Number(value || 0).toFixed(2)}`;

    const readBag = () => {
        try {
            return JSON.parse(localStorage.getItem("pb_bag") || "[]");
        } catch {
            return [];
        }
    };

    const saveBag = (bag) => {
        localStorage.setItem("pb_bag", JSON.stringify(bag));
    };

    function renderBag() {
        const bag = readBag();
        let subtotal = 0;

        const rows = bag.map((item) => {
            const product = all.find((entry) => String(entry.id) === String(item.id));

            if (!product) {
                return "";
            }

            const price = Number(product.price || 0);
            subtotal += price;

            return `
                <article class="pb-row">
                    <img src="${product.image}" alt="${product.name}">
                    <div>
                        <h3>${product.name}</h3>
                        <p>${item.color || "Selected colour"} · Size ${item.size || "M"}</p>
                        <p style="margin-top:12px">${money(price)}</p>
                    </div>
                    <span>${money(price)}</span>
                    <button class="remove-btn" data-remove="${product.id}" type="button">
                        <i class="fa-regular fa-trash-can"></i> Remove
                    </button>
                </article>
            `;
        }).join("");

        host.innerHTML = rows || `
            <div class="empty-state">
                Your bag is empty.
                <a href="index.htm">Continue shopping</a>
            </div>
        `;

        subtotalElement.textContent = money(subtotal);
        const count = document.getElementById("bagCount");
        if (count) count.textContent = bag.length;
    }

    host.addEventListener("click", (event) => {
        const removeButton = event.target.closest("[data-remove]");

        if (!removeButton) {
            return;
        }

        const updatedBag = readBag().filter(
            (item) => item.id !== removeButton.dataset.remove
        );

        saveBag(updatedBag);
        renderBag();
    });

    document.getElementById("checkoutBtn").addEventListener("click", () => {
        alert("Checkout demo: payment integration is not connected.");
    });

    renderBag();
})();
