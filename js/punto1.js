const preguntas = ["¿Qué necesitamos para sentirnos escuchados y seguros?", "¿Qué acuerdos ayudan durante el juego y la asamblea?", "¿Cómo pueden colaborar las personas adultas sin juzgar?"];
    let indice = 0;
    document.getElementById("actividad").addEventListener("click", () => {
      indice = (indice + 1) % preguntas.length;
      document.getElementById("reto").textContent = preguntas[indice];
    });
