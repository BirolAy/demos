/* legal.js — fills the test phone number into legal.html from config.js. */
document.querySelectorAll("[data-shop-text='phone']").forEach((el) => { el.textContent = SHOP.phone; });
