const pasos = ["1. Leemos un cuento y conversamos sobre lo que siente cada personaje.", "2. Las niñas y los niños dibujan acuerdos de convivencia para el juego.", "3. Durante la semana observamos y ajustamos los acuerdos con el grupo."];
    let indice = 0;
    document.getElementById("actividad").addEventListener("click", () => { indice = (indice + 1) % pasos.length; document.getElementById("reto").textContent = pasos[indice]; });
