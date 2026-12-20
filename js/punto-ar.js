(() => {
  const scene = document.querySelector("a-scene");
  const cameraEntity = scene && scene.querySelector("[camera], a-camera");
  let pinchZoomEnabled = false;
  let pointerInside = false;
  let lastPointerX = 0;
  let lastPointerY = 0;

  function enablePinchZoom() {
    const canvas = scene.canvas;
    if (!canvas || !cameraEntity || !cameraEntity.components.camera) return false;
    if (pinchZoomEnabled) return true;

    canvas.style.touchAction = "none";
    pinchZoomEnabled = true;
    let pinchStartDistance = 0;
    let pinchStartFov = 0;

    function distanceBetweenTouches(touches) {
      const horizontal = touches[0].clientX - touches[1].clientX;
      const vertical = touches[0].clientY - touches[1].clientY;
      return Math.hypot(horizontal, vertical);
    }

    canvas.addEventListener("touchstart", event => {
      if (event.touches.length !== 2) return;
      pinchStartDistance = distanceBetweenTouches(event.touches);
      pinchStartFov = cameraEntity.components.camera.data.fov;
      event.preventDefault();
      event.stopImmediatePropagation();
    }, { passive: false, capture: true });

    canvas.addEventListener("touchmove", event => {
      if (event.touches.length !== 2 || !pinchStartDistance) return;
      const scale = pinchStartDistance / distanceBetweenTouches(event.touches);
      const fov = THREE.MathUtils.clamp(pinchStartFov * scale, 35, 85);
      cameraEntity.setAttribute("camera", "fov", fov);
      event.preventDefault();
      event.stopImmediatePropagation();
    }, { passive: false, capture: true });

    const finishPinch = event => {
      if (event.touches.length < 2) pinchStartDistance = 0;
    };
    canvas.addEventListener("touchend", finishPinch);
    canvas.addEventListener("touchcancel", finishPinch);
    canvas.addEventListener("wheel", event => {
      const currentFov = cameraEntity.components.camera.data.fov;
      const zoomFactor = event.deltaY < 0 ? 0.95 : 1.05;
      const fov = THREE.MathUtils.clamp(currentFov * zoomFactor, 35, 85);
      cameraEntity.setAttribute("camera", "fov", fov);
      event.preventDefault();
    }, { passive: false });
    return true;
  }

  function enableDesktopLook(event) {
    if (!scene || !cameraEntity || (event.pointerType && event.pointerType !== "mouse")) return;
    const canvas = scene.canvas;
    if (!canvas) return;
    if (event.target !== canvas && !canvas.contains(event.target)) {
      pointerInside = false;
      return;
    }
    if (!pointerInside) {
      pointerInside = true;
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
      return;
    }

    const deltaX = event.clientX - lastPointerX;
    const deltaY = event.clientY - lastPointerY;
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
    const lookControls = cameraEntity.components["look-controls"];
    if (!lookControls) return;

    const sensitivity = 0.0024;
    const maxPitch = THREE.MathUtils.degToRad(80);
    lookControls.yawObject.rotation.y -= deltaX * sensitivity;
    lookControls.pitchObject.rotation.x = THREE.MathUtils.clamp(
      lookControls.pitchObject.rotation.x - deltaY * sensitivity,
      -maxPitch,
      maxPitch
    );
  }

  function waitForPinchZoom(attempt = 0) {
    if (enablePinchZoom()) return;
    if (attempt < 60) {
      window.requestAnimationFrame(() => waitForPinchZoom(attempt + 1));
      return;
    }
    console.error("No se pudo inicializar el control de pellizco de la cámara.");
  }
  if (scene && cameraEntity) {
    waitForPinchZoom();
    if (!cameraEntity.hasAttribute("cursor-look")) {
      window.addEventListener("pointermove", enableDesktopLook);
    }
  }

  const camera = document.getElementById("cameraFeed");
  const button = document.getElementById("activarCamara");
  const status = document.getElementById("cameraStatus");
  let stream = null;

  if (!camera || !button || !status) {
    return;
  }

  button.addEventListener("click", async () => {
    button.disabled = true;
    status.textContent = "Solicitando acceso a la cámara y a los sensores...";

    try {
      if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Se requiere HTTPS para activar la cámara del teléfono.");
      }

      const orientation = window.DeviceOrientationEvent;
      if (orientation && typeof orientation.requestPermission === "function") {
        const permission = await orientation.requestPermission();
        if (permission !== "granted") {
          status.textContent = "No se permitió el movimiento del teléfono. Puedes volver a intentarlo.";
          button.disabled = false;
          return;
        }
      }

      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: "environment" } }
      });
      camera.srcObject = stream;
      await camera.play();
      document.body.classList.add("camera-active");
      button.textContent = "Cámara activa";
      status.textContent = "Computadora: cursor para mirar, W/A/S/D para moverte y rueda para zoom. Teléfono: mueve o arrastra para mirar; pellizca para zoom.";
    } catch (error) {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
        camera.srcObject = null;
      }
      status.textContent = error.message || "No se pudo iniciar la cámara. Revisa los permisos del navegador.";
      button.disabled = false;
      console.error("No se pudo iniciar la experiencia de cámara", error);
    }
  });

  window.addEventListener("pagehide", () => {
    if (stream) stream.getTracks().forEach(track => track.stop());
  });
})();
