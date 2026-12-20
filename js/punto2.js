const propuestas = ["Después del cuento, cada quien elige cómo expresar lo que siente.", "Con títeres, representamos un desacuerdo y ensayamos una solución.", "Contamos turnos y comparamos qué ayuda a esperar con tranquilidad."];
    let indice = 0;
    document.getElementById("actividad").addEventListener("click", () => { indice = (indice + 1) % propuestas.length; document.getElementById("reto").textContent = propuestas[indice]; });
