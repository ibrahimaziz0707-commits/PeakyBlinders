(() => {
    const badge = document.getElementById("bagCount");
    if (!badge) return;
    try {
        const bag = JSON.parse(localStorage.getItem("pb_bag") || "[]");
        badge.textContent = Array.isArray(bag) ? bag.length : 0;
    } catch {
        badge.textContent = "0";
    }
})();
