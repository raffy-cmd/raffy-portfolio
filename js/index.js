document.addEventListener("DOMContentLoaded", function () {
    const menuBtn = document.getElementById("menu-btn");
    const mobileMenu = document.getElementById("mobile-menu");

    if (!menuBtn || !mobileMenu) return;

    menuBtn.addEventListener("click", function () {
        mobileMenu.classList.toggle("hidden");

        const isOpen = !mobileMenu.classList.contains("hidden");

        menuBtn.setAttribute("aria-expanded", isOpen);
    });

    mobileMenu.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", function () {
            mobileMenu.classList.add("hidden");
            menuBtn.setAttribute("aria-expanded", "false");
        });
    });
});
