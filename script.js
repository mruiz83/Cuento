// Variables
let currentIndex = 0;
const cuentos = document.querySelectorAll('.cuento');
const totalCuentos = Math.min(cuentos.length, 10); // Limita a 10 cuentos máximo
const carruselInner = document.querySelector('.carrusel-inner');
let intervalo = null;

// Audio de fondo
const backgroundAudio = document.getElementById('background-audio');
backgroundAudio.volume = 0.1; // Volumen bajo (10%)

// Intentar reproducir el audio al cargar la página
window.addEventListener('load', () => {
    backgroundAudio.play().catch(() => {
        console.log("Autoplay bloqueado, esperando interacción del usuario");
        document.addEventListener('click', () => backgroundAudio.play(), { once: true });
    });
});

// Calcular el ancho dinámico del cuento (incluye padding y gap)
function getCuentoWidth() {
    const cuento = cuentos[0];
    const style = window.getComputedStyle(cuento);
    const width = parseFloat(style.width) + parseFloat(style.marginLeft) + parseFloat(style.marginRight);
    return width + 15; // Sumar el gap de 15px
}

let cuentoWidth = getCuentoWidth();

// Función para el narrador
function saludar() {
    const mensaje = document.getElementById("mensaje-bienvenida");
    const audio = document.getElementById("audio-bienvenida");
    if (!audio.paused) return;
    mensaje.textContent = "¡Hola! Bienvenido a nuestro mundo de mitos y leyendas.";
    audio.play();
    audio.onended = stopCarousel;
    startCarousel();
}

// Actualizar posición del carrusel
function updateCarousel() {
    const maxOffset = (totalCuentos - 1) * cuentoWidth; // Máximo desplazamiento permitido
    const offset = Math.min(currentIndex * cuentoWidth, maxOffset);
    carruselInner.style.transform = `translateX(-${offset}px)`;
}

// Carrusel automático con límite de 10 cuentos
function startCarousel() {
    stopCarousel();
    intervalo = setInterval(() => {
        currentIndex++;
        if (currentIndex >= totalCuentos) {
            currentIndex = 0; // Regresar al primero
        }
        updateCarousel();
    }, 3000);
}

function stopCarousel() {
    if (intervalo) {
        clearInterval(intervalo);
        intervalo = null;
    }
}

// Iniciar carrusel al cargar
updateCarousel(); // Mostrar "La Mocuana" al inicio
startCarousel();

// Botones de navegación (limitados a 10 cuentos)
document.getElementById("prevBtn").addEventListener("click", () => {
    currentIndex--;
    if (currentIndex < 0) {
        currentIndex = totalCuentos - 1; // Ir al último de los 10
    }
    stopCarousel();
    updateCarousel();
});

document.getElementById("nextBtn").addEventListener("click", () => {
    currentIndex++;
    if (currentIndex >= totalCuentos) {
        currentIndex = 0; // Regresar al primero, no más allá de 10
    }
    stopCarousel();
    updateCarousel();
});

// Pausar al pasar el mouse
carruselInner.addEventListener("mouseenter", stopCarousel);
carruselInner.addEventListener("mouseleave", startCarousel);

// Recalcular ancho al cambiar tamaño de pantalla
window.addEventListener("resize", () => {
    cuentoWidth = getCuentoWidth();
    updateCarousel();
});