console.log("IYCO JS LOADED");
// HERO SLIDESHOW

const slides = document.querySelectorAll(".hero-slide");

if (slides.length > 1) {

    let currentSlide = 0;

    setInterval(() => {

        slides[currentSlide].classList.remove("active");

        currentSlide = (currentSlide + 1) % slides.length;

        slides[currentSlide].classList.add("active");

    }, 5000);

}
// MOBILE MENU

const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");

if (menuToggle && navigation) {

    menuToggle.addEventListener("click", () => {

        navigation.classList.toggle("active");

    });

}

/* VELTARA GX IMAGE SLIDESHOW */

const gxSlides = document.querySelectorAll(".gx-slide");

if (gxSlides.length > 1) {
    let currentGxSlide = 0;

    setInterval(() => {
        gxSlides[currentGxSlide].classList.remove("active");
        currentGxSlide = (currentGxSlide + 1) % gxSlides.length;
        gxSlides[currentGxSlide].classList.add("active");
    }, 5000);
}