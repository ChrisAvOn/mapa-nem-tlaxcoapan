AFRAME.registerComponent("cursor-look", {
      schema: {
        sensitivity: { default: 0.0024 },
        maxPitch: { default: 80 }
      },
      init: function () {
        this.dragging = false;
        this.lastPointerX = 0;
        this.lastPointerY = 0;
        this.onPointerDown = event => {
          const canvas = this.el.sceneEl.canvas;
          if (!canvas || event.button !== 0 || (event.pointerType && event.pointerType !== "mouse")) return;
          if (event.target !== canvas && !canvas.contains(event.target)) return;
          this.dragging = true;
          this.lastPointerX = event.clientX;
          this.lastPointerY = event.clientY;
          event.preventDefault();
        };
        this.onPointerMove = event => {
          const canvas = this.el.sceneEl.canvas;
          if (!this.dragging || !canvas || (event.pointerType && event.pointerType !== "mouse")) return;

          const deltaX = event.clientX - this.lastPointerX;
          const deltaY = event.clientY - this.lastPointerY;
          this.lastPointerX = event.clientX;
          this.lastPointerY = event.clientY;
          const lookControls = this.el.components["look-controls"];
          if (!lookControls) return;

          const maxPitch = THREE.MathUtils.degToRad(this.data.maxPitch);
          lookControls.yawObject.rotation.y -= deltaX * this.data.sensitivity;
          lookControls.pitchObject.rotation.x = THREE.MathUtils.clamp(
            lookControls.pitchObject.rotation.x - deltaY * this.data.sensitivity,
            -maxPitch,
            maxPitch
          );
        };
        this.onPointerUp = event => {
          if (event.type !== "pointercancel" && event.button !== 0) return;
          this.dragging = false;
        };
        window.addEventListener("pointerdown", this.onPointerDown);
        window.addEventListener("pointermove", this.onPointerMove);
        window.addEventListener("pointerup", this.onPointerUp);
        window.addEventListener("pointercancel", this.onPointerUp);
      },
      remove: function () {
        window.removeEventListener("pointerdown", this.onPointerDown);
        window.removeEventListener("pointermove", this.onPointerMove);
        window.removeEventListener("pointerup", this.onPointerUp);
        window.removeEventListener("pointercancel", this.onPointerUp);
      }
    });
