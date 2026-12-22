(function () {
  const obstacleSelector = "a-box, a-sphere, a-cylinder, a-cone, a-torus";

  AFRAME.registerComponent("room-controls", {
    init: function () {
      this.scene = this.el.sceneEl;
      this.cameraEl = null;
      this.colliders = [];
      this.keys = new Set();
      this.eyeHeight = 1.65;
      this.playerRadius = 0.24;
      this.speed = 3;
      this.jumpVelocity = 5.4;
      this.gravity = 12;
      this.verticalVelocity = 0;
      this.grounded = true;

      this.onKeyDown = event => {
        if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.code)) {
          this.keys.add(event.code);
          event.preventDefault();
        }
        if (event.code === "Space") {
          event.preventDefault();
          this.jump();
        }
      };
      this.onKeyUp = event => this.keys.delete(event.code);
      this.onBlur = () => this.keys.clear();
      this.onSceneLoaded = () => this.buildColliders();

      window.addEventListener("keydown", this.onKeyDown);
      window.addEventListener("keyup", this.onKeyUp);
      window.addEventListener("blur", this.onBlur);

      if (this.scene.hasLoaded) this.buildColliders();
      else this.scene.addEventListener("loaded", this.onSceneLoaded, { once: true });
    },

    remove: function () {
      window.removeEventListener("keydown", this.onKeyDown);
      window.removeEventListener("keyup", this.onKeyUp);
      window.removeEventListener("blur", this.onBlur);
      this.scene.removeEventListener("loaded", this.onSceneLoaded);
    },

    buildColliders: function () {
      this.scene.object3D.updateMatrixWorld(true);
      this.cameraEl = this.scene.querySelector("a-camera");
      this.colliders = [];

      this.scene.querySelectorAll(obstacleSelector).forEach(entity => {
        if (
          entity.classList.contains("clickable") ||
          entity.classList.contains("cloud") ||
          entity.closest(".display-only")
        ) return;
        const mesh = entity.getObject3D("mesh");
        if (!mesh || !mesh.visible || !mesh.geometry) return;

        mesh.updateWorldMatrix(true, false);
        const bounds = new THREE.Box3().setFromObject(mesh);
        if (bounds.isEmpty()) return;

        const size = bounds.getSize(new THREE.Vector3());
        // Low floor objects are stepped over instead of acting as walls.
        if (bounds.min.y <= 0.12 && bounds.max.y <= 0.6) return;
        if (size.y < 0.08 || Math.max(size.x, size.z) < 0.11) return;

        this.colliders.push({
          minX: bounds.min.x,
          maxX: bounds.max.x,
          minY: bounds.min.y,
          maxY: bounds.max.y,
          minZ: bounds.min.z,
          maxZ: bounds.max.z
        });
      });
    },

    jump: function () {
      if (!this.grounded) return;
      this.verticalVelocity = this.jumpVelocity;
      this.grounded = false;
    },

    collidesAt: function (x, z, eyeY) {
      const feetY = eyeY - this.eyeHeight;
      return this.colliders.some(box => (
        x + this.playerRadius > box.minX &&
        x - this.playerRadius < box.maxX &&
        z + this.playerRadius > box.minZ &&
        z - this.playerRadius < box.maxZ &&
        feetY < box.maxY - 0.01 &&
        eyeY > box.minY + 0.01
      ));
    },

    hasSupportAt: function (x, z, eyeY) {
      if (eyeY <= this.eyeHeight + 0.02) return true;
      const feetY = eyeY - this.eyeHeight;
      return this.colliders.some(box => (
        x + this.playerRadius > box.minX &&
        x - this.playerRadius < box.maxX &&
        z + this.playerRadius > box.minZ &&
        z - this.playerRadius < box.maxZ &&
        Math.abs(feetY - box.maxY) <= 0.04
      ));
    },

    tick: function (time, delta) {
      const dt = Math.min(delta / 1000, 0.05);
      if (!dt) return;

      const position = this.el.object3D.position;
      if (this.grounded && !this.hasSupportAt(position.x, position.z, position.y)) {
        this.grounded = false;
        this.verticalVelocity = 0;
      }
      if (this.verticalVelocity !== 0 || !this.grounded) {
        const previousY = position.y;
        const nextY = position.y + this.verticalVelocity * dt;
        const horizontalOverlap = box => (
          position.x + this.playerRadius > box.minX &&
          position.x - this.playerRadius < box.maxX &&
          position.z + this.playerRadius > box.minZ &&
          position.z - this.playerRadius < box.maxZ
        );

        if (this.verticalVelocity > 0) {
          const ceiling = this.colliders.find(box => (
            horizontalOverlap(box) &&
            previousY <= box.minY &&
            nextY > box.minY &&
            previousY - this.eyeHeight < box.maxY
          ));
          if (ceiling) {
            position.y = ceiling.minY;
            this.verticalVelocity = 0;
          } else {
            position.y = nextY;
          }
        } else {
          const feetY = previousY - this.eyeHeight;
          const nextFeetY = nextY - this.eyeHeight;
          const landing = this.colliders
            .filter(box => horizontalOverlap(box) && feetY >= box.maxY && nextFeetY <= box.maxY)
            .sort((left, right) => right.maxY - left.maxY)[0];
          if (landing) {
            position.y = landing.maxY + this.eyeHeight;
            this.verticalVelocity = 0;
            this.grounded = true;
          } else {
            position.y = nextY;
          }
        }

        if (position.y <= this.eyeHeight) {
          position.y = this.eyeHeight;
          this.verticalVelocity = 0;
          this.grounded = true;
        }
        if (!this.grounded) this.verticalVelocity -= this.gravity * dt;
      }

      const forwardInput = Number(this.keys.has("KeyW") || this.keys.has("ArrowUp")) -
        Number(this.keys.has("KeyS") || this.keys.has("ArrowDown"));
      const rightInput = Number(this.keys.has("KeyD") || this.keys.has("ArrowRight")) -
        Number(this.keys.has("KeyA") || this.keys.has("ArrowLeft"));
      if (!forwardInput && !rightInput) return;
      if (!this.cameraEl) this.cameraEl = this.scene.querySelector("a-camera");
      if (!this.cameraEl) return;

      this.cameraEl.object3D.updateWorldMatrix(true, false);
      const orientation = this.cameraEl.object3D.getWorldQuaternion(new THREE.Quaternion());
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(orientation);
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(orientation);
      forward.y = 0;
      right.y = 0;
      if (forward.lengthSq() > 0.0001) forward.normalize();
      else forward.set(-right.z, 0, right.x).normalize();
      if (right.lengthSq() > 0.0001) right.normalize();
      else right.set(1, 0, 0);

      let moveX = forward.x * forwardInput + right.x * rightInput;
      let moveZ = forward.z * forwardInput + right.z * rightInput;
      const length = Math.hypot(moveX, moveZ);
      if (length > 1) {
        moveX /= length;
        moveZ /= length;
      }

      const distance = this.speed * dt;
      const nextX = position.x + moveX * distance;
      const nextZ = position.z + moveZ * distance;
      if (!this.collidesAt(nextX, position.z, position.y)) position.x = nextX;
      if (!this.collidesAt(position.x, nextZ, position.y)) position.z = nextZ;
    }
  });
})();
