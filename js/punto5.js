const apoyos = ["Anticipar con imágenes que pronto cambiaremos de actividad.", "Ofrecer dos opciones posibles para resolver un desacuerdo.", "Acompañar una pausa y después volver al juego con apoyo."];
    let indice = 0;
    document.getElementById("actividad").addEventListener("click", () => { indice = (indice + 1) % apoyos.length; document.getElementById("reto").textContent = apoyos[indice]; });
