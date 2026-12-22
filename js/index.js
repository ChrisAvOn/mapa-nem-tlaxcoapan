const puntos = {
      1: { titulo: "La convivencia también se aprende en comunidad", lugar: "Entrada · Comunidad como núcleo integrador", texto: "Situación para conversar: a veces nos cuesta esperar, compartir materiales o expresar el enojo sin lastimar. El grupo, las familias y la escuela observan qué ocurre antes y después, escuchan distintas voces y acuerdan apoyos sin etiquetar ni culpar a niñas y niños.", etiquetas: ["Comunidad", "Pensamiento crítico", "Inclusión"], color: "#d97854" },
      2: { titulo: "Una situación, varias formas de comprenderla", lugar: "Juego por turnos · Campos formativos", texto: "De lo Humano y lo Comunitario: reconocer emociones y ensayar la calma. Lenguajes: contar lo sucedido, escuchar y representar acuerdos con títeres. Ética, Naturaleza y Sociedades: cuidar el bienestar y construir reglas justas. Saberes y Pensamiento Científico: observar patrones sencillos, contar turnos y probar qué estrategias ayudan.", etiquetas: ["Los cuatro campos", "Fase 2", "Aprendizaje situado"], color: "#4d9bb4" },
      3: { titulo: "Los ejes atraviesan nuestras decisiones", lugar: "Mesas colaborativas · Ejes articuladores", texto: "Pensamiento crítico: preguntamos qué necesidad hay detrás de una conducta. Inclusión: ofrecemos distintas formas de participar y apoyos visuales. Igualdad de género: todas y todos pueden expresar emociones y asumir responsabilidades. Vida saludable: practicamos pausa, respiración y movimiento. También promovemos interculturalidad crítica y lectura y escritura del mundo al escuchar experiencias y crear mensajes del grupo.", etiquetas: ["Inclusión", "Vida saludable", "Igualdad de género", "Interculturalidad"], color: "#dfa83d" },
      4: { titulo: "¿Qué queremos que puedan hacer?", lugar: "Trabajo en equipo · Perfil de egreso", texto: "En situaciones cotidianas, las niñas y los niños expresan lo que sienten, escuchan a otras personas, toman acuerdos, colaboran y piden ayuda cuando la necesitan. No buscamos obediencia automática: acompañamos autonomía, respeto a la dignidad, cuidado mutuo y valoración de las diferencias.", etiquetas: ["Autonomía", "Diálogo", "Cuidado mutuo"], color: "#6aab72" },
      5: { titulo: "Decisiones docentes con contexto", lugar: "Zona de transiciones · Autonomía profesional", texto: "La educadora observa las necesidades, intereses, lenguas, ritmos y recursos del grupo y dialoga con las familias. En vez de castigos, propone anticipación de transiciones, opciones claras, pausas acompañadas, cuentos, movimiento y reconocimiento descriptivo. Se revisa qué apoyos funcionan y se ajustan; el rincón de calma nunca se usa como aislamiento.", etiquetas: ["Contextualización", "Buen trato", "Reflexión docente"], color: "#8c75b7" },
      6: { titulo: "Del currículo nacional a la vida del grupo", lugar: "Pizarrón · Programa analítico", texto: "Se contextualizan contenidos y procesos de desarrollo de aprendizaje de Fase 2 sobre emociones, diálogo, convivencia y participación, vinculándolos con saberes locales que aportan las familias y la comunidad de Tlaxcoapan. Secuencia ejemplo: leer un cuento, reconocer emociones, construir acuerdos con dibujos y observar durante la semana cuáles ayudan.", etiquetas: ["Programa analítico", "Contenidos y PDA", "Saberes locales"], color: "#d76b61" },
      7: { titulo: "Escuela y familias: corresponsabilidad con respeto", lugar: "Biblioteca y encuentro con familias · Participación", texto: "Invitamos a las familias a compartir juegos, relatos, palabras y estrategias de cuidado que usan en casa. Junto con el grupo acordamos rutinas predecibles para entrada, juego y despedida. La comunicación describe situaciones concretas, protege la privacidad y evita juicios; ante necesidades persistentes se conversa y buscan apoyos pertinentes.", etiquetas: ["Vínculo comunitario", "Escucha", "Privacidad y cuidado"], color: "#bd7391" }
    };
    const detalle = document.getElementById("detailCard");
    const qrContainer = document.getElementById("qrCode");
    const openLink = document.getElementById("openExperience");
    const qrHeading = document.getElementById("qrHeading");
    const qrMessage = document.getElementById("qrMessage");
    const scene = document.querySelector("a-scene");
    const gazeCursor = document.getElementById("gazeCursor");
    const motionButton = document.getElementById("enableMotion");
    const desktopPointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const localNetworkQrBase = "https://192.168.1.9/mapa-nem-tlaxcoapan/index.html";
    let puntoEnfocado = null;

    gazeCursor.setAttribute("cursor", {
      rayOrigin: "entity",
      fuse: true,
      fuseTimeout: 700,
      mouseCursorStylesEnabled: false
    });
    gazeCursor.setAttribute("visible", true);
    document.getElementById("sceneHelp").textContent = desktopPointer
      ? "WASD o flechas: moverse · Espacio: saltar · Mantén clic izquierdo y arrastra para girar"
      : "Arrastra o mueve el telefono para mirar · Pellizca para acercar o alejar · Espacio: saltar";
    motionButton.hidden = desktopPointer;
    motionButton.addEventListener("click", async () => {
      try {
        if (!window.isSecureContext) throw new Error("Se requiere HTTPS para activar los sensores.");
        const orientation = window.DeviceOrientationEvent;
        if (orientation && typeof orientation.requestPermission === "function") {
          const permission = await orientation.requestPermission();
          if (permission !== "granted") throw new Error("No se concedio permiso para los sensores.");
        }
        motionButton.hidden = true;
      } catch (error) {
        document.getElementById("sceneHelp").textContent = window.isSecureContext
          ? "No se pudo activar el movimiento: permite el acceso a los sensores."
          : "Para mover la vista con el telefono, abre el aula mediante HTTPS.";
        console.error("No se pudieron activar los sensores de orientacion", error);
      }
    });

    function agregarEntidad(parent, tag, attributes) {
      const entity = document.createElement(tag);
      Object.entries(attributes).forEach(([name, value]) => entity.setAttribute(name, value));
      parent.appendChild(entity);
      return entity;
    }

    const plankColors = ["#d0965d", "#c98750", "#d39a61", "#c7834b"];
    for (let column = 0; column < 25; column += 1) {
      const x = -6.72 + column * 0.56;
      agregarEntidad(document.getElementById("tileGrid"), "a-box", {
        position: `${x} 0.006 0`, width: "0.55", height: "0.012", depth: "13",
        color: plankColors[column % plankColors.length]
      });
    }
    for (let z = -5.2; z <= 5.2; z += 2.6) {
      agregarEntidad(document.getElementById("tileGrid"), "a-box", {
        position: `0 0.014 ${z}`, width: "14", height: "0.004", depth: "0.018", color: "#9d613c"
      });
    }

    const mesas = [
      { x: -3.55, z: -2.8 },
      { x: 0.65, z: -2.8 },
      { x: -3.15, z: 0.15 },
      { x: 1.05, z: 0.15 }
    ];
    const mantelColors = ["#df695b", "#e7b949", "#5a9db5", "#75a66d", "#9d78ae"];
    const coloresMateriales = ["#d85e54", "#e7b949", "#4d91aa", "#76a66c", "#9d78ae"];
    mesas.forEach((mesa, mesaIndex) => {
      for (let row = 0; row < 4; row += 1) {
        for (let column = 0; column < 10; column += 1) {
          agregarEntidad(scene, "a-cylinder", {
            position: `${mesa.x - 1.4 + column * 0.31} 0.842 ${mesa.z - 0.52 + row * 0.34}`,
            radius: "0.055",
            height: "0.012",
            color: mantelColors[(row * 3 + column + mesaIndex) % mantelColors.length]
          });
        }
      }

      const materiales = document.getElementById("tableMaterials");
      agregarEntidad(materiales, "a-box", {
        position: `${mesa.x - 0.95} 0.866 ${mesa.z - 0.2}`,
        width: "0.46", height: "0.025", depth: "0.34", color: "#fffdf6"
      });
      agregarEntidad(materiales, "a-box", {
        position: `${mesa.x - 0.95} 0.883 ${mesa.z - 0.2}`,
        width: "0.4", height: "0.018", depth: "0.29", color: coloresMateriales[mesaIndex]
      });
      agregarEntidad(materiales, "a-box", {
        position: `${mesa.x + 0.55} 0.872 ${mesa.z + 0.22}`,
        width: "0.34", height: "0.06", depth: "0.28", color: "#e8b94f"
      });
      agregarEntidad(materiales, "a-cylinder", {
        position: `${mesa.x + 1.18} 0.94 ${mesa.z - 0.28}`,
        radius: "0.12", height: "0.18", color: "#77a7a5"
      });
      coloresMateriales.forEach((color, pencilIndex) => {
        agregarEntidad(materiales, "a-cylinder", {
          position: `${mesa.x + 1.1 + pencilIndex * 0.04} 1.1 ${mesa.z - 0.28}`,
          radius: "0.018", height: "0.23", color
        });
        agregarEntidad(materiales, "a-cylinder", {
          position: `${mesa.x + 0.48 + pencilIndex * 0.09} 0.89 ${mesa.z - 0.48}`,
          rotation: "0 0 90",
          radius: "0.022", height: "0.25", color
        });
      });

      [-1, 1].forEach(side => {
        [-0.82, 0.82].forEach(offset => {
          const chair = agregarEntidad(document.getElementById("chairs"), "a-entity", {
            position: `${mesa.x + offset} 0 ${mesa.z + side * 1.02}`,
            rotation: side > 0 ? "0 0 0" : "0 180 0"
          });
          agregarEntidad(chair, "a-box", {
            position: "0 0.43 0", width: "0.48", height: "0.1", depth: "0.44", color: "#e87532"
          });
          agregarEntidad(chair, "a-box", {
            position: "0 0.68 0.18", width: "0.48", height: "0.46", depth: "0.08", color: "#e87532"
          });
          [-0.17, 0.17].forEach(legX => {
            [-0.14, 0.14].forEach(legZ => {
              agregarEntidad(chair, "a-cylinder", {
                position: `${legX} 0.21 ${legZ}`,
                radius: "0.022",
                height: "0.42",
                color: "#343b3b"
              });
            });
          });
        });
      });
    });

    function addSphere(parent, position, radius, color, scale) {
      const attributes = { position, radius: String(radius), color };
      if (scale) attributes.scale = scale;
      return agregarEntidad(parent, "a-sphere", attributes);
    }

    function addCylinder(parent, position, radius, height, color, rotation) {
      const attributes = { position, radius: String(radius), height: String(height), color };
      if (rotation) attributes.rotation = rotation;
      return agregarEntidad(parent, "a-cylinder", attributes);
    }

    function addBox(parent, position, width, height, depth, color, rotation) {
      const attributes = { position, width: String(width), height: String(height), depth: String(depth), color };
      if (rotation) attributes.rotation = rotation;
      return agregarEntidad(parent, "a-box", attributes);
    }

    function addCone(parent, position, radiusBottom, radiusTop, height, color) {
      return agregarEntidad(parent, "a-cone", {
        position,
        geometry: { primitive: "cone", radiusBottom, radiusTop, height },
        color
      });
    }

    function addRing(parent, position, radius, thickness, color, rotation) {
      const attributes = {
        position,
        radius: String(radius),
        "radius-tubular": String(thickness),
        color
      };
      if (rotation) attributes.rotation = rotation;
      return agregarEntidad(parent, "a-torus", attributes);
    }

    const situaciones = [
      { id: "1", label: "1 · Conflicto", position: [-1.5, 1.85, 5.2], color: "#d97854", type: "toy" },
      { id: "2", label: "2 · Turnos", position: [-5.5, 1.85, 5.2], color: "#4d9bb4", type: "turn" },
      { id: "3", label: "3 · Inclusión", position: [3.8, 1.85, 0.8], color: "#dfa83d", type: "include" },
      { id: "4", label: "4 · Acuerdos", position: [-1.45, 1.85, -1.5], color: "#6aab72", type: "repair" },
      { id: "5", label: "5 · Transición", position: [0.65, 1.85, 2.4], color: "#8c75b7", type: "transition" },
      { id: "6", label: "6 · Escucha", position: [5.4, 1.85, -3.6], color: "#d76b61", type: "listen" },
      { id: "7", label: "7 · Colaborar", position: [2.8, 1.85, 5.2], color: "#bd7391", type: "share" }
    ];

    function addMiniChild(parent, x, z, rotation, shirt, hair, animationDelay = 0) {
      const child = agregarEntidad(parent, "a-entity", {
        position: `${x} 0.11 ${z}`,
        rotation: `0 ${rotation} 0`,
        scale: "0.62 0.62 0.62"
      });
      addCylinder(child, "0 0.75 0", 0.17, 0.4, shirt);
      addCylinder(child, "0 0.49 0", 0.15, 0.16, "#4d6687");
      [-1, 1].forEach(side => {
        addCylinder(child, `${side * 0.075} 0.25 -0.04`, 0.047, 0.34, "#4d6687");
        addBox(child, `${side * 0.075} 0.075 -0.1`, 0.12, 0.07, 0.2, "#e6b955");
        addCylinder(child, `${side * 0.2} 0.76 -0.02`, 0.045, 0.28, shirt, `0 0 ${side * 38}`);
        addSphere(child, `${side * 0.286} 0.65 -0.02`, 0.04, "#bd815f");
      });
      addCylinder(child, "0 0.99 0", 0.055, 0.12, "#bd815f");
      addSphere(child, "0 1.22 0", 0.19, "#bd815f", "1 1.08 0.92");
      addSphere(child, "0 1.34 0.025", 0.195, hair, "1.03 0.55 0.92");
      addSphere(child, "0 1.14 0.13", 0.12, hair, "1.2 0.45 0.65");
      [-1, 1].forEach(side => {
        addSphere(child, `${side * 0.063} 1.23 -0.166`, 0.025, "#fffdf7");
        addSphere(child, `${side * 0.063} 1.23 -0.187`, 0.012, "#3d302b");
      });
      addSphere(child, "0 1.15 -0.188", 0.018, "#8d5149", "1.4 0.45 0.4");
      if (animationDelay) {
        child.setAttribute("animation__sway", {
          property: "rotation",
          from: `0 ${rotation - 4} 0`,
          to: `0 ${rotation + 4} 0`,
          dir: "alternate",
          dur: String(1050 + animationDelay),
          delay: String(animationDelay),
          loop: true,
          easing: "easeInOutSine"
        });
      }
      return child;
    }

    function animatePosition(entity, from, to, duration, delay = 0) {
      entity.setAttribute("animation__action", {
        property: "position",
        from,
        to,
        dir: "alternate",
        dur: String(duration),
        delay: String(delay),
        loop: true,
        easing: "easeInOutSine"
      });
    }

    function addSpeechBubble(parent, x, y, z, accent, tailSide, delay) {
      const bubble = agregarEntidad(parent, "a-entity", {
        position: `${x} ${y} ${z}`
      });
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 320;
      const context = canvas.getContext("2d");
      const tailCenter = tailSide === "left" ? 150 : 362;

      context.beginPath();
      context.moveTo(76, 28);
      context.lineTo(436, 28);
      context.quadraticCurveTo(484, 28, 484, 76);
      context.lineTo(484, 224);
      context.quadraticCurveTo(484, 270, 436, 270);
      context.lineTo(tailCenter + 34, 270);
      context.lineTo(tailCenter, 310);
      context.lineTo(tailCenter - 4, 270);
      context.lineTo(76, 270);
      context.quadraticCurveTo(28, 270, 28, 224);
      context.lineTo(28, 76);
      context.quadraticCurveTo(28, 28, 76, 28);
      context.closePath();
      context.fillStyle = "#fff8e8";
      context.strokeStyle = "#c69d68";
      context.lineWidth = 8;
      context.fill();
      context.stroke();

      [-1, 0, 1].forEach((offset, index) => {
        context.beginPath();
        context.arc(208 + offset * 48, 150, 16, 0, Math.PI * 2);
        context.fillStyle = index === 1 ? accent : "#8ba7a0";
        context.fill();
      });

      const texture = new THREE.CanvasTexture(canvas);
      texture.minFilter = THREE.LinearFilter;
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.5, 0.3125),
        new THREE.MeshBasicMaterial({
          map: texture,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide
        })
      );
      mesh.renderOrder = 3;
      bubble.object3D.add(mesh);
      bubble.setAttribute("animation__float", {
        property: "position",
        from: `${x} ${y} ${z}`,
        to: `${x} ${y + 0.035} ${z}`,
        dir: "alternate",
        dur: "1250",
        delay: String(delay),
        loop: true,
        easing: "easeInOutSine"
      });
      return bubble;
    }

    function buildSituation(situation) {
      const marker = document.querySelector(`a-entity[data-id="${situation.id}"]`);
      if (!marker) return;
      marker.setAttribute("position", situation.position.join(" "));
      marker.setAttribute("rotation", "0 0 0");
      const markerSphere = marker.querySelector(":scope > a-sphere");
      if (markerSphere) markerSphere.setAttribute("radius", "0.08");
      const markerLabel = marker.querySelector(":scope > a-text");
      if (markerLabel) markerLabel.setAttribute("value", situation.label);

      const display = agregarEntidad(scene, "a-entity", {
        class: "display-only",
        position: `${situation.position[0]} 0 ${situation.position[2]}`
      });
      addCylinder(display, "0 0.05 0", 0.62, 0.08, "#9d613c");
      addCylinder(display, "0 0.1 0", 0.56, 0.02, "#f7e8c8");
      addRing(display, "0 0.115 0", 0.55, 0.016, situation.color, "90 0 0");

      if (situation.type === "toy") {
        addMiniChild(display, -0.31, 0.1, -90, "#e66e63", "#49332b", 20);
        addMiniChild(display, 0.31, 0.1, 90, "#4d9bb4", "#30251f", 180);
        const toy = addBox(display, "0 0.27 0.22", 0.23, 0.18, 0.2, "#f0c458");
        animatePosition(toy, "-0.13 0.27 0.22", "0.13 0.27 0.22", 850);
      } else if (situation.type === "turn") {
        addMiniChild(display, -0.34, 0.08, -90, "#e6b743", "#49332b", 100);
        addMiniChild(display, 0.34, 0.08, 90, "#72a96c", "#593b2d", 380);
        addCylinder(display, "0 0.22 0.22", 0.16, 0.18, "#77a7a5");
        addSphere(display, "0 0.36 0.22", 0.12, "#f0c458");
        addRing(display, "0 0.43 0.22", 0.12, 0.014, situation.color, "90 0 0")
          .setAttribute("animation__turn", "property: rotation; from: 90 0 0; to: 90 360 0; dur: 5000; loop: true; easing: linear");
      } else if (situation.type === "include") {
        addMiniChild(display, -0.32, -0.02, -125, "#d97854", "#49332b", 80);
        addMiniChild(display, 0.28, -0.02, 125, "#6aab72", "#593b2d", 260);
        const joiningChild = addMiniChild(display, 0.45, 0.36, 70, "#4d9bb4", "#30251f", 420);
        animatePosition(joiningChild, "0.45 0.11 0.36", "0.32 0.11 0.22", 1600, 250);
        addBox(display, "-0.14 0.22 0.2", 0.2, 0.2, 0.2, "#e6b743");
        addBox(display, "0.08 0.22 0.2", 0.2, 0.2, 0.2, "#d97854");
      } else if (situation.type === "repair") {
        addMiniChild(display, -0.32, 0.05, -120, "#e66e63", "#49332b", 100);
        addMiniChild(display, 0.32, 0.05, 120, "#4d9bb4", "#30251f", 300);
        const sharedBlock = addBox(display, "-0.16 0.23 0.22", 0.2, 0.2, 0.2, "#f0c458");
        animatePosition(sharedBlock, "-0.16 0.23 0.22", "0.16 0.23 0.22", 1450, 200);
        addBox(display, "0 0.42 0.22", 0.2, 0.18, 0.2, "#79a77d");
      } else if (situation.type === "transition") {
        const educator = addMiniChild(display, -0.34, 0.02, -90, "#3d8190", "#52372c", 200);
        educator.setAttribute("scale", "0.58 0.58 0.58");
        addMiniChild(display, 0.34, 0.02, 90, "#e6b743", "#30251f", 10);
        addBox(display, "-0.18 0.27 0.25", 0.18, 0.22, 0.04, "#d97854");
        addBox(display, "0.18 0.27 0.25", 0.18, 0.22, 0.04, "#4d9bb4");
        addSphere(display, "-0.18 0.29 0.28", 0.045, "#fff3dc");
        addSphere(display, "0.18 0.29 0.28", 0.045, "#fff3dc");
      } else if (situation.type === "listen") {
        addMiniChild(display, -0.31, 0.04, -90, "#d97854", "#49332b", 0);
        addMiniChild(display, 0.31, 0.04, 90, "#6aab72", "#593b2d", 540);
        addSpeechBubble(display, -0.25, 1.38, 0.2, situation.color, "left", 0);
        addSpeechBubble(display, 0.25, 1.38, 0.2, "#6aab72", "right", 620);
      } else {
        addMiniChild(display, -0.36, -0.12, -65, "#4d9bb4", "#49332b", 120);
        addMiniChild(display, 0, -0.3, 180, "#e6b743", "#593b2d", 380);
        addMiniChild(display, 0.36, -0.12, 65, "#72a96c", "#30251f", 640);
        addBox(display, "-0.28 0.2 0.2", 0.14, 0.14, 0.14, "#e66e63");
        const sharedBlock = addBox(display, "0.28 0.2 0.2", 0.14, 0.14, 0.14, "#dfa83d");
        animatePosition(sharedBlock, "0.28 0.2 0.2", "0.02 0.2 0.2", 1700, 400);
        addBox(display, "0 0.25 0.2", 0.36, 0.32, 0.32, "#a66f4b");
        addBox(display, "0 0.43 0.2", 0.3, 0.05, 0.26, "#d4aa55");
      }
    }

    situaciones.forEach(buildSituation);

    function addPlane(parent, position, width, height, color, rotation, opacity = 1) {
      const attributes = {
        position,
        width: String(width),
        height: String(height),
        material: `shader: flat; color: ${color}; side: double; transparent: ${opacity < 1}; opacity: ${opacity}`
      };
      if (rotation) attributes.rotation = rotation;
      return agregarEntidad(parent, "a-plane", attributes);
    }

    function readVectorAttribute(element, name) {
      const attribute = element.getAttributeNode(name);
      if (!attribute) return { x: 0, y: 0, z: 0 };
      const values = attribute.value.trim().split(/\s+/).map(Number);
      return { x: values[0] || 0, y: values[1] || 0, z: values[2] || 0 };
    }

    function addCanvasText(parent, value, width, height, position, rotation, color) {
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(512, Math.ceil(width * 512));
      canvas.height = Math.max(128, Math.ceil(height * 512));
      const context = canvas.getContext("2d");
      const maxHeightFont = canvas.height * 0.68;
      const maxWidthFont = canvas.width * 0.9 / (Array.from(value).length * 0.62);
      const fontSize = Math.max(28, Math.min(maxHeightFont, maxWidthFont));

      context.clearRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = color;
      context.font = `700 ${fontSize}px Arial, sans-serif`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(value, canvas.width / 2, canvas.height / 2, canvas.width * 0.92);

      const texture = new THREE.CanvasTexture(canvas);
      texture.minFilter = THREE.LinearFilter;
      const material = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
      mesh.position.set(position.x, position.y, position.z);
      mesh.rotation.set(
        THREE.MathUtils.degToRad(rotation.x),
        THREE.MathUtils.degToRad(rotation.y),
        THREE.MathUtils.degToRad(rotation.z)
      );
      mesh.renderOrder = 20;
      parent.object3D.add(mesh);
      return mesh;
    }

    AFRAME.registerComponent("nearby-label-visibility", {
      schema: { distance: { type: "number", default: 3.5 } },
      init: function () {
        this.rig = document.getElementById("rig");
        this.labelGroup = this.el.querySelector(".point-label");
        this.rigPosition = new THREE.Vector3();
        this.markerPosition = new THREE.Vector3();
        this.labelPosition = new THREE.Vector3();
        this.markerQuaternion = new THREE.Quaternion();
        this.markerForward = new THREE.Vector3();
        this.toRig = new THREE.Vector3();
        this.fadeMaterials = [];
        this.opacity = 0;
        this.targetOpacity = 0;
        this.transitionStart = 0;
        this.transitionElapsed = 0;
        this.isNear = false;
        this.collectFadeMaterials();
      },
      collectFadeMaterials: function () {
        if (!this.labelGroup || !this.labelGroup.object3D) return;
        this.labelGroup.object3D.traverse(object => {
          if (!object.isMesh || !object.material) return;
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach(material => {
            this.fadeMaterials.push({ material, opacity: material.opacity });
            material.transparent = true;
            material.depthWrite = false;
            material.needsUpdate = true;
          });
        });
      },
      setLabelOpacity: function (opacity) {
        this.fadeMaterials.forEach(entry => {
          entry.material.opacity = entry.opacity * opacity;
        });
        this.labelGroup.object3D.scale.setScalar(0.94 + 0.06 * opacity);
      },
      tick: function (time, delta) {
        if (!this.rig || !this.rig.object3D || !this.labelGroup || !this.labelGroup.object3D) return;
        if (!this.fadeMaterials.length) this.collectFadeMaterials();

        this.rig.object3D.getWorldPosition(this.rigPosition);
        this.el.object3D.getWorldPosition(this.markerPosition);
        const distance = this.isNear ? this.data.distance + 0.3 : this.data.distance;
        const deltaX = this.rigPosition.x - this.markerPosition.x;
        const deltaZ = this.rigPosition.z - this.markerPosition.z;
        const measuredDistance = Math.sqrt(deltaX * deltaX + deltaZ * deltaZ);
        const isNear = measuredDistance <= distance;

        if (isNear !== this.isNear) {
          this.isNear = isNear;
          this.transitionStart = this.opacity;
          this.targetOpacity = isNear ? 1 : 0;
          this.transitionElapsed = 0;
          if (isNear) this.labelGroup.object3D.visible = true;
        }

        if (this.opacity !== this.targetOpacity) {
          this.transitionElapsed += Math.min(delta || 16, 50);
          const progress = Math.min(this.transitionElapsed / 360, 1);
          const easedProgress = progress * progress * (3 - 2 * progress);
          this.opacity = this.transitionStart + (this.targetOpacity - this.transitionStart) * easedProgress;
          this.setLabelOpacity(this.opacity);
          if (progress === 1 && this.targetOpacity === 0) this.labelGroup.object3D.visible = false;
        }

        if (this.labelGroup.object3D.visible) {
          this.labelGroup.object3D.scale.setScalar(
            Math.max(0.4, Math.min(1, measuredDistance / this.data.distance))
          );
          this.labelGroup.object3D.getWorldPosition(this.labelPosition);
          this.el.object3D.getWorldQuaternion(this.markerQuaternion);
          this.markerForward.set(0, 0, 1).applyQuaternion(this.markerQuaternion);
          this.toRig.set(
            this.rigPosition.x - this.labelPosition.x,
            0,
            this.rigPosition.z - this.labelPosition.z
          ).normalize();
          const worldYaw = Math.atan2(this.toRig.x, this.toRig.z);
          const markerYaw = Math.atan2(this.markerForward.x, this.markerForward.z);
          this.labelGroup.object3D.rotation.y = worldYaw - markerYaw;
        }
      }
    });

    document.querySelectorAll("a-text.wall-sign").forEach(text => {
      const position = readVectorAttribute(text, "position");
      const rotation = text.hasAttribute("rotation")
        ? readVectorAttribute(text, "rotation")
        : { x: 0, y: 0, z: 0 };
      const width = Number(text.getAttribute("data-plaque-width"));
      const height = Number(text.getAttribute("data-plaque-height"));
      const normalX = Math.sin(THREE.MathUtils.degToRad(rotation.y));
      const normalZ = Math.cos(THREE.MathUtils.degToRad(rotation.y));
      const backPosition = (
        distance,
        yOffset = 0
      ) => `${(position.x - normalX * distance).toFixed(3)} ${position.y + yOffset} ${(position.z - normalZ * distance).toFixed(3)}`;
      const rotationText = `${rotation.x} ${rotation.y} ${rotation.z}`;
      const face = text.getAttribute("data-plaque-face");
      const accent = text.getAttribute("data-plaque-accent");

      addPlane(scene, backPosition(0.035), width, height, face, rotationText, 0.92);
      addPlane(scene, backPosition(0.012, height / 2 - 0.025), width - 0.08, 0.018, accent, rotationText);
      addCanvasText(
        scene,
        text.getAttribute("value"),
        width - 0.12,
        height - 0.04,
        { x: position.x + normalX * 0.015, y: position.y, z: position.z + normalZ * 0.015 },
        rotation,
        text.getAttribute("data-plaque-text")
      );
      text.setAttribute("visible", false);
    });

    document.querySelectorAll("a-text.wall-caption").forEach(caption => {
      const position = readVectorAttribute(caption, "position");
      const rotation = caption.hasAttribute("rotation")
        ? readVectorAttribute(caption, "rotation")
        : { x: 0, y: 0, z: 0 };
      const normalX = Math.sin(THREE.MathUtils.degToRad(rotation.y));
      const normalZ = Math.cos(THREE.MathUtils.degToRad(rotation.y));
      const width = Number(caption.getAttributeNode("width").value);
      const height = Number(caption.getAttribute("data-text-height")) || 0.14;

      addCanvasText(
        scene,
        caption.getAttribute("value"),
        width,
        height,
        { x: position.x + normalX * 0.015, y: position.y, z: position.z + normalZ * 0.015 },
        rotation,
        caption.getAttributeNode("color").value
      );
      caption.setAttribute("visible", false);
    });

    document.querySelectorAll("a-entity[data-id] > a-text").forEach(label => {
      const marker = label.parentElement;
      const id = marker.getAttribute("data-id");
      const labelValue = label.getAttribute("value") || "";
      const title = labelValue.trim();
      const direction = id === "3" || id === "4" || id === "5" || id === "7" ? -1 : 1;
      const cardWidth = Math.min(1, Math.max(0.78, 0.62 + labelValue.length * 0.023));
      const accent = puntos[id].color;
      const labelGroup = agregarEntidad(marker, "a-entity", {
        class: "point-label",
        position: `${direction * (0.12 + cardWidth / 2 + 0.045)} 0 0`,
        visible: false
      });

      addPlane(labelGroup, "0 0 -0.035", cardWidth, 0.22, "#fff3dc", null, 0.84);
      addPlane(labelGroup, `${-cardWidth / 2 + 0.03} 0 -0.012`, 0.035, 0.17, accent);
      addCanvasText(
        labelGroup,
        title,
        cardWidth - 0.12,
        0.16,
        { x: 0, y: 0, z: 0.015 },
        { x: 0, y: 0, z: 0 },
        "#31594e"
      );
      marker.setAttribute("nearby-label-visibility", "distance: 3.5");
      label.setAttribute("value", title);
      label.setAttribute("position", `${direction * (0.12 + cardWidth / 2 + 0.045)} 0 0.015`);
      label.setAttribute("scale", "1 1 1");
      label.setAttribute("width", String(cardWidth - 0.12));
      label.setAttribute("color", "#31594e");
      label.setAttribute("align", "center");
      label.setAttribute("anchor", "center");
      label.setAttribute("baseline", "center");
      label.setAttribute("visible", false);
    });

    function agregarRostro(personaje, datos) {
      const { skin, hair, headY, radius, hairstyle, accent, glasses } = datos;
      const faceZ = -radius * 0.86;
      const eyeY = headY + radius * 0.12;

      addSphere(personaje, `0 ${headY} 0`, radius, skin, "1 1.08 0.9");
      addSphere(personaje, `0 ${headY + radius * 0.03} ${radius * 0.36}`, radius * 1.02, hair, "1.02 1.04 0.78");
      addSphere(personaje, `0 ${headY + radius * 0.78} 0.015`, radius * 1.04, hair, "1.02 0.56 0.88");

      [-1, 1].forEach(side => {
        addSphere(personaje, `${side * radius * 0.94} ${headY - radius * 0.08} 0`, radius * 0.27, skin, "1 1 0.75");
        addSphere(personaje, `${side * radius * 0.82} ${headY - radius * 0.03} ${-radius * 0.14}`, radius * 0.34, hair);
      });

      [-0.5, 0, 0.5].forEach(offset => {
        addSphere(personaje, `${offset * radius} ${headY + radius * 0.7} ${-radius * 0.74}`, radius * 0.31, hair);
      });

      if (hairstyle === "pigtails") {
        [-1, 1].forEach(side => {
          addSphere(personaje, `${side * radius * 1.12} ${headY + radius * 0.42} ${radius * 0.08}`, radius * 0.43, hair);
          addSphere(personaje, `${side * radius * 1.08} ${headY + radius * 0.75} ${-radius * 0.02}`, radius * 0.15, accent);
        });
      } else if (hairstyle === "bun") {
        addSphere(personaje, `0 ${headY + radius * 1.12} ${radius * 0.3}`, radius * 0.48, hair);
        addSphere(personaje, `0 ${headY + radius * 1.13} ${radius * 0.3 - 0.02}`, radius * 0.2, "#875844");
      } else if (hairstyle === "curly") {
        [-0.7, 0, 0.7].forEach(offset => {
          addSphere(personaje, `${offset * radius} ${headY + radius * 1.02} 0`, radius * 0.34, hair);
        });
      }

      [-1, 1].forEach(side => {
        const eyeX = side * radius * 0.35;
        addSphere(personaje, `${eyeX} ${eyeY} ${faceZ}`, radius * 0.2, "#fffdf7", "1 1 0.46");
        addSphere(personaje, `${eyeX} ${eyeY} ${faceZ - radius * 0.13}`, radius * 0.105, "#49382f", "1 1 0.72");
        addSphere(personaje, `${eyeX - radius * 0.025} ${eyeY + radius * 0.035} ${faceZ - radius * 0.2}`, radius * 0.038, "#ffffff");
        addBox(personaje, `${eyeX} ${headY + radius * 0.39} ${faceZ - 0.006}`, radius * 0.42, radius * 0.09, 0.014, hair, `0 0 ${side * -8}`);
        addSphere(personaje, `${side * radius * 0.58} ${headY - radius * 0.2} ${faceZ - 0.005}`, radius * 0.14, "#e9948a", "1.3 0.72 0.32");
      });

      addSphere(personaje, `0 ${headY - radius * 0.09} ${faceZ - radius * 0.17}`, radius * 0.11, skin, "0.82 0.86 0.72");
      addSphere(personaje, `0 ${headY - radius * 0.36} ${faceZ - radius * 0.06}`, radius * 0.19, "#8d5149", "1.35 0.34 0.26");
      addSphere(personaje, `0 ${headY - radius * 0.39} ${faceZ - radius * 0.12}`, radius * 0.085, "#f4c2b5", "1.1 0.3 0.2");

      if (glasses) {
        [-1, 1].forEach(side => {
          addRing(personaje, `${side * radius * 0.35} ${eyeY} ${faceZ - radius * 0.22}`, radius * 0.3, radius * 0.055, glasses);
        });
        addBox(personaje, `0 ${eyeY} ${faceZ - radius * 0.22}`, radius * 0.24, radius * 0.055, 0.018, glasses);
      }
    }

    function agregarCalzado(parent, x, color, teacher, z = -0.045) {
      const width = teacher ? 0.2 : 0.17;
      addBox(parent, `${x} 0.045 ${z}`, width + 0.02, 0.035, 0.27, "#fffdf6");
      addBox(parent, `${x} 0.115 ${z + 0.01}`, width, 0.12, 0.24, color);
      addSphere(parent, `${x} 0.12 ${z - 0.085}`, width * 0.42, color, "1 0.72 1");
      addBox(parent, `${x} 0.16 ${z - 0.095}`, width * 0.42, 0.018, 0.018, "#fff5dc");
    }

    function agregarBrazo(personaje, side, skin, shirt, shoulderY, raised) {
      const brazo = agregarEntidad(personaje, "a-entity", {
        position: `${side * 0.17} ${shoulderY} 0`,
        rotation: `0 0 ${side * (raised ? 48 : 12)}`
      });
      addSphere(brazo, "0 -0.025 0", 0.085, shirt);
      addCylinder(brazo, "0 -0.17 0", 0.065, 0.31, shirt);
      addCylinder(brazo, "0 -0.385 -0.01", 0.046, 0.19, skin);
      addSphere(brazo, "0 -0.5 -0.035", 0.05, skin, "0.9 1 0.78");
      [-1, 0, 1].forEach(offset => {
        addSphere(brazo, `${offset * 0.022} -0.535 -0.055`, 0.015, skin);
      });
      return brazo;
    }

    const estudiantes = [
      { x: -4.37, z: -3.82, rotation: 180, shirt: "#31a2b7", skin: "#bd815f", hair: "#49332b", bottom: "#425d8d", shoes: "#e5a84a", accent: "#f2c64f", hairstyle: "pigtails", glasses: "#17b9d1", skirt: true, pose: "wave" },
      { x: 1.47, z: -1.78, rotation: 0, shirt: "#e66e63", skin: "#e1b58a", hair: "#593b2d", bottom: "#4b6c99", shoes: "#51a4b7", accent: "#f1b84e", hairstyle: "curly", skirt: false },
      { x: -3.97, z: 1.17, rotation: 0, shirt: "#e6b743", skin: "#9b6549", hair: "#30251f", bottom: "#4e8d69", shoes: "#d65d4e", accent: "#5da3ba", hairstyle: "short", skirt: false, pose: "wave" },
      { x: 1.87, z: -0.87, rotation: 180, shirt: "#72a96c", skin: "#d49a74", hair: "#473329", bottom: "#745b9e", shoes: "#e2b64b", accent: "#d87970", hairstyle: "bun", skirt: true }
    ];
    estudiantes.forEach(estudiante => {
      const frente = estudiante.rotation === 180 ? 0.08 : -0.08;
      const figura = agregarEntidad(document.getElementById("students"), "a-entity", {
        position: `${estudiante.x} 0 ${estudiante.z + frente}`,
        rotation: `0 ${estudiante.rotation} 0`
      });
      addCylinder(figura, "0 0.82 0", 0.19, 0.46, estudiante.shirt);
      [-1, 1].forEach(side => {
        addSphere(figura, `${side * 0.13} 0.99 0`, 0.095, estudiante.shirt, "1 0.9 1");
      });
      addRing(figura, "0 1.055 0", 0.09, 0.018, "#fff0ce");
      addBox(figura, "0 0.84 -0.187", 0.025, 0.22, 0.018, "#f6e5c4");
      [0.91, 0.84, 0.77].forEach(y => addSphere(figura, `0 ${y} -0.205`, 0.014, estudiante.accent));
      addBox(figura, "-0.105 0.86 -0.18", 0.075, 0.085, 0.025, estudiante.accent);
      addBox(figura, "-0.105 0.89 -0.196", 0.045, 0.012, 0.012, "#fff4d8");

      if (estudiante.skirt) {
        addCone(figura, "0 0.57 0", 0.2, 0.15, 0.2, estudiante.bottom);
      } else {
        addCylinder(figura, "0 0.57 0", 0.17, 0.18, estudiante.bottom);
      }
      [-1, 1].forEach(side => {
        addCylinder(figura, `${side * 0.09} 0.55 -0.17`, 0.067, 0.36, estudiante.bottom, "90 0 0");
        addSphere(figura, `${side * 0.09} 0.52 -0.35`, 0.066, estudiante.bottom);
        addCylinder(figura, `${side * 0.09} 0.27 -0.36`, 0.052, 0.4, estudiante.bottom);
        addCylinder(figura, `${side * 0.09} 0.145 -0.36`, 0.056, 0.09, "#f2dfbd");
        agregarCalzado(figura, side * 0.09, estudiante.shoes, false, -0.39);
      });
      [-1, 1].forEach(side => {
        agregarBrazo(figura, side, estudiante.skin, estudiante.shirt, 0.98, estudiante.pose === "wave" && side === 1);
      });
      addCylinder(figura, "0 1.08 0", 0.074, 0.15, estudiante.skin);
      agregarRostro(figura, {
        skin: estudiante.skin,
        hair: estudiante.hair,
        headY: 1.31,
        radius: 0.225,
        hairstyle: estudiante.hairstyle,
        accent: estudiante.accent,
        glasses: estudiante.glasses
      });
    });

    const docente = agregarEntidad(document.getElementById("educator"), "a-entity", {
      position: "4.85 0 2.95",
      rotation: "0 59 0"
    });
    addCylinder(docente, "0 1.17 0", 0.23, 0.58, "#3d8190");
    addCylinder(docente, "0 1.14 -0.015", 0.19, 0.48, "#f5d18a");
    addBox(docente, "-0.14 1.17 -0.19", 0.075, 0.53, 0.035, "#347381");
    addBox(docente, "0.14 1.17 -0.19", 0.075, 0.53, 0.035, "#347381");
    addBox(docente, "-0.055 1.42 -0.213", 0.09, 0.12, 0.025, "#fff2d6", "0 0 -22");
    addBox(docente, "0.055 1.42 -0.213", 0.09, 0.12, 0.025, "#fff2d6", "0 0 22");
    [1.32, 1.22, 1.12].forEach(y => addSphere(docente, `0 ${y} -0.213`, 0.018, "#f2c34c"));
    addBox(docente, "0.12 1.02 -0.205", 0.12, 0.15, 0.025, "#fff7e7", "0 0 -8");
    addBox(docente, "0.12 1.04 -0.223", 0.025, 0.12, 0.012, "#d97758");

    addCone(docente, "0 0.68 0", 0.25, 0.19, 0.32, "#50678a");
    [-1, 1].forEach(side => {
      addCylinder(docente, `${side * 0.09} 0.39 0`, 0.074, 0.62, "#34475d");
      agregarCalzado(docente, side * 0.09, "#bd6f56", true);
      agregarBrazo(docente, side, "#bd815f", "#3d8190", 1.39, side === 1);
    });
    addCylinder(docente, "0 1.53 0", 0.078, 0.16, "#bd815f");
    agregarRostro(docente, {
      skin: "#bd815f",
      hair: "#52372c",
      headY: 1.75,
      radius: 0.225,
      hairstyle: "bun",
      accent: "#d89b55",
      glasses: "#4b5c61"
    });

    [
      { z: 4.65, color: "#4b8aa1", pocket: "#e7b949" },
      { z: 3.75, color: "#cf715b", pocket: "#f0d477" },
      { z: 2.85, color: "#698d65", pocket: "#d98a70" }
    ].forEach(mochila => {
      const bag = agregarEntidad(document.getElementById("backpacks"), "a-entity", {
        position: `6.68 0.42 ${mochila.z}`
      });
      agregarEntidad(bag, "a-box", {
        position: "0 0 0", width: "0.48", height: "0.68", depth: "0.32", color: mochila.color
      });
      agregarEntidad(bag, "a-box", {
        position: "-0.25 -0.08 0", width: "0.06", height: "0.26", depth: "0.25", color: mochila.pocket
      });
      agregarEntidad(bag, "a-torus", {
        position: "-0.02 0.39 0", rotation: "0 90 0", radius: "0.12", "radius-tubular": "0.025", color: mochila.color
      });
    });

    scene.querySelectorAll("a-box, a-sphere, a-torus, a-cone").forEach(mesh => {
      if (mesh.classList.contains("window-pane") || mesh.classList.contains("cloud")) {
        mesh.removeAttribute("shadow");
      } else {
        mesh.setAttribute("shadow", "cast: true; receive: true");
      }
    });
    scene.querySelectorAll("a-plane").forEach(mesh => {
      mesh.setAttribute("shadow", "receive: true");
    });
    scene.querySelectorAll("a-cylinder").forEach(mesh => {
      const radius = Number(mesh.getAttribute("radius"));
      const height = Number(mesh.getAttribute("height"));
      if (radius >= 0.045 && height >= 0.1) {
        mesh.setAttribute("shadow", "cast: true; receive: true");
      }
    });
    const disablePaneAndCloudShadows = () => {
      scene.querySelectorAll(".window-pane, .cloud").forEach(mesh => {
        mesh.removeAttribute("shadow");
      });
    };
    if (scene.hasLoaded) disablePaneAndCloudShadows();
    else scene.addEventListener("loaded", disablePaneAndCloudShadows, { once: true });

    function seleccionarPunto(id) {
      const punto = puntos[id];
      if (!punto) return;
      puntoEnfocado = String(id);
      document.getElementById("detailPlace").textContent = punto.lugar;
      document.getElementById("detailTitle").textContent = punto.titulo;
      document.getElementById("detailText").textContent = punto.texto;
      document.getElementById("detailBadges").innerHTML = punto.etiquetas.map(etiqueta => `<span class="badge">${etiqueta}</span>`).join("");
      const baseParam = new URLSearchParams(window.location.search).get("qrBase");
      let baseUrl;
      try {
        const isLocalHost = ["localhost", "127.0.0.1", "::1", "192.168.1.9"].includes(window.location.hostname);
        baseUrl = baseParam
          ? new URL(baseParam, window.location.href)
          : isLocalHost || window.location.protocol === "file:"
            ? new URL(localNetworkQrBase)
            : new URL(window.location.href);
      } catch (error) {
        qrHeading.textContent = "La URL configurada no es válida";
        qrMessage.textContent = "Corrige el parámetro qrBase para generar un enlace que el teléfono pueda abrir.";
        qrContainer.textContent = "URL inválida";
        detalle.classList.add("show");
        console.error("URL base del QR inválida", error);
        return;
      }
      const url = new URL(`html/punto${id}.html`, baseUrl).href;
      openLink.href = url;
      qrContainer.replaceChildren();
      qrHeading.textContent = "Escanea para abrir la experiencia RA";
      const isLoopback = ["localhost", "127.0.0.1", "::1"].includes(baseUrl.hostname);
      if (isLoopback || baseUrl.protocol === "file:") {
        qrHeading.textContent = "Este QR necesita una dirección accesible";
        qrMessage.textContent = "La dirección local solo funciona en esta computadora. Abre la maqueta desde una URL HTTPS pública o desde la IP de red que usará el teléfono. También puedes pasar ?qrBase=https%3A%2F%2Ftu-sitio%2Fmapa%2Findex.html en la dirección.";
        qrContainer.textContent = "Configura URL";
      } else if (window.QRCode) {
        new QRCode(qrContainer, { text: url, width: 90, height: 90, colorDark: "#193b38", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.M });
        qrMessage.textContent = baseUrl.protocol === "https:"
          ? "El código abre esta experiencia en la dirección configurada."
          : "El enlace es accesible; para usar la cámara RA desde un teléfono, publica el sitio en HTTPS.";
      } else {
        qrHeading.textContent = "No se pudo generar el QR";
        qrMessage.textContent = "Comprueba tu conexión e inténtalo de nuevo.";
      }
      detalle.classList.add("show");
    }

    document.querySelectorAll(".clickable").forEach(point => {
      point.addEventListener("mouseenter", () => seleccionarPunto(point.dataset.id));
      point.addEventListener("mouseleave", () => {
        if (puntoEnfocado === point.dataset.id) {
          puntoEnfocado = null;
          detalle.classList.remove("show");
        }
      });
    });
    document.getElementById("closeDetail").addEventListener("click", () => {
      puntoEnfocado = null;
      detalle.classList.remove("show");
    });
