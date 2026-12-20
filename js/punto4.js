const frases = ["“No me gusta; ¿podemos buscar otra forma?”", "“Necesito ayuda para esperar mi turno.”", "“¿Quieres jugar conmigo cuando terminemos?”"]; let indice = 0;
    document.getElementById("actividad").addEventListener("click", () => { indice = (indice + 1) % frases.length; document.getElementById("reto").textContent = frases[indice]; });
