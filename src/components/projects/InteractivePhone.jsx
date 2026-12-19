import { useEffect, useRef, useState } from "react";
import useReducedMotion from "../../hooks/useReducedMotion";
import useTouchDevice from "../../hooks/useTouchDevice";
import { motionDurationMs, motionEase } from "../../animations/motionTokens";
import { portfolioProjects } from "../../data/portfolioProjects";
import { scrollToTarget } from "../../animations/smoothScroll";

const screens = portfolioProjects
  .filter((project) => project.phoneScreens.length > 0)
  .map((project) => ({
    title: project.title,
    slug: project.slug,
    src: project.phoneScreens[0],
  }));

const screenWidth = 540;
const screenHeight = 1160;

function createPlaceholder(title) {
  const canvas = document.createElement("canvas");
  canvas.width = screenWidth;
  canvas.height = screenHeight;
  const context = canvas.getContext("2d");
  const gradient = context.createLinearGradient(0, 0, screenWidth, screenHeight);
  gradient.addColorStop(0, getThemeColor("--accent"));
  gradient.addColorStop(0.6, getThemeColor("--surface"));
  gradient.addColorStop(1, getThemeColor("--accent-pink"));
  context.fillStyle = gradient;
  context.fillRect(0, 0, screenWidth, screenHeight);
  context.fillStyle = getThemeColor("--white");
  context.font = "700 44px Unbounded, sans-serif";
  context.textAlign = "center";
  context.fillText(title, screenWidth / 2, screenHeight / 2);
  return canvas;
}

function getThemeColor(token) {
  const color = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  if (!color) throw new Error(`Missing design color token: ${token}`);
  return color;
}

function roundedRectangle(THREE, width, height, radius) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const pi = Math.PI;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.absarc(x + width - radius, y + radius, radius, -pi / 2, 0);
  shape.lineTo(x + width, y + height - radius);
  shape.absarc(x + width - radius, y + height - radius, radius, 0, pi / 2);
  shape.lineTo(x + radius, y + height);
  shape.absarc(x + radius, y + height - radius, radius, pi / 2, pi);
  shape.lineTo(x, y + radius);
  shape.absarc(x + radius, y + radius, radius, pi, pi * 1.5);
  return shape;
}

export default function InteractivePhone({ onSelectProject }) {
  const box = useRef(null);
  const canvas = useRef(null);
  const navigateScreen = useRef(null);
  const reduced = useReducedMotion();
  const touchDevice = useTouchDevice();
  const motionDisabled = reduced || touchDevice;
  const [index, setIndex] = useState(0);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    const THREE = window.THREE;
    if (!THREE || screens.length === 0) {
      setSupported(false);
      return undefined;
    }

    let renderer;
    let animationFrame = 0;
    let resizeObserver;
    let intersectionObserver;
    let visible = false;
    let transition = null;
    let currentIndex = 0;
    let velocity = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let moved = 0;
    let idle = motionDisabled ? 0 : 2;
    let autoAdvance = 0;
    let lastFrame = performance.now();
    const transitionDuration = motionDurationMs("--dur-base") / 1000;
    const easeProgress = motionEase();
    let rotY = motionDisabled ? 0.35 : Math.PI * 3;
    let rotX = 0.06;
    const disposables = [];

    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas.current,
        antialias: true,
        alpha: true,
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputEncoding = THREE.sRGBEncoding;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
      camera.position.set(0, 0, 9);
      scene.add(new THREE.AmbientLight(getThemeColor("--white"), 0.55));

      const keyLight = new THREE.DirectionalLight(getThemeColor("--white"), 1.3);
      keyLight.position.set(3, 4, 6);
      scene.add(keyLight);
      const rimLight = new THREE.DirectionalLight(getThemeColor("--accent-soft"), 1.7);
      rimLight.position.set(-5, 2, -3);
      scene.add(rimLight);
      const warmLight = new THREE.DirectionalLight(getThemeColor("--accent-pink"), 1.2);
      warmLight.position.set(5, -3, -4);
      scene.add(warmLight);

      const width = 1.6;
      const height = 3.3;
      const depth = 0.16;
      const bevel = 0.03;
      const frontZ = depth / 2 + bevel;
      const body = new THREE.Group();
      const titanium = new THREE.MeshStandardMaterial({
        color: getThemeColor("--palette-3a2570"),
        metalness: 0.78,
        roughness: 0.3,
      });
      const bodyGeometry = new THREE.ExtrudeGeometry(
        roundedRectangle(THREE, width, height, 0.27),
        {
          depth,
          bevelEnabled: true,
          bevelThickness: bevel,
          bevelSize: bevel,
          bevelSegments: 8,
          curveSegments: 32,
        }
      );
      bodyGeometry.translate(0, 0, -depth / 2);
      body.add(new THREE.Mesh(bodyGeometry, titanium));

      const black = new THREE.MeshStandardMaterial({
        color: getThemeColor("--black"),
        roughness: 0.2,
        metalness: 0.2,
      });
      const bezel = new THREE.Mesh(
        new THREE.ShapeGeometry(roundedRectangle(THREE, width - 0.04, height - 0.04, 0.24), 32),
        black
      );
      bezel.position.z = frontZ + 0.002;
      body.add(bezel);

      const screenWidth3d = width - 0.13;
      const screenHeight3d = height - 0.13;
      const screenGeometry = new THREE.ShapeGeometry(
        roundedRectangle(THREE, screenWidth3d, screenHeight3d, 0.2),
        32
      );
      const position = screenGeometry.attributes.position;
      const uv = screenGeometry.attributes.uv;
      for (let i = 0; i < position.count; i += 1) {
        uv.setXY(
          i,
          (position.getX(i) + screenWidth3d / 2) / screenWidth3d,
          (position.getY(i) + screenHeight3d / 2) / screenHeight3d
        );
      }

      const screenCanvas = document.createElement("canvas");
      screenCanvas.width = screenWidth;
      screenCanvas.height = screenHeight;
      const screenContext = screenCanvas.getContext("2d");
      if (!screenContext) throw new Error("Could not create the phone screen canvas.");
      screenContext.drawImage(createPlaceholder(screens[0].title), 0, 0);

      const texture = new THREE.CanvasTexture(screenCanvas);
      texture.encoding = THREE.sRGBEncoding;
      texture.minFilter = THREE.LinearFilter;
      texture.generateMipmaps = false;
      const screen = new THREE.Mesh(
        screenGeometry,
        new THREE.MeshBasicMaterial({ map: texture, toneMapped: false })
      );
      screen.position.z = frontZ + 0.004;
      body.add(screen);

      const island = new THREE.Mesh(
        new THREE.ShapeGeometry(roundedRectangle(THREE, 0.44, 0.12, 0.06), 24),
        black
      );
      island.position.set(0, height / 2 - 0.2, frontZ + 0.006);
      body.add(island);

      const backZ = -frontZ;
      const cameraY = height / 2 - 0.6;
      const cameraPlate = new THREE.Mesh(
        new THREE.ExtrudeGeometry(roundedRectangle(THREE, 0.74, 0.74, 0.19), {
          depth: 0.03,
          bevelEnabled: true,
          bevelThickness: 0.012,
          bevelSize: 0.012,
          bevelSegments: 3,
          curveSegments: 16,
        }),
        new THREE.MeshStandardMaterial({
          color: getThemeColor("--palette-14122e"),
          metalness: 0.35,
          roughness: 0.25,
        })
      );
      cameraPlate.rotation.y = Math.PI;
      cameraPlate.position.set(0.4, cameraY, backZ);
      body.add(cameraPlate);

      const lensRing = new THREE.MeshStandardMaterial({
        color: getThemeColor("--palette-a6a9d8"),
        metalness: 0.9,
        roughness: 0.25,
      });
      const lensGlass = new THREE.MeshStandardMaterial({
        color: getThemeColor("--palette-05060b"),
        metalness: 0.9,
        roughness: 0.08,
      });
      [[0.23, 0.18], [0.23, -0.18], [0.58, 0]].forEach(([x, y]) => {
        const ring = new THREE.Mesh(
          new THREE.CylinderGeometry(0.15, 0.15, 0.05, 32),
          lensRing
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.set(x, y + cameraY, backZ - 0.06);
        body.add(ring);

        const lens = new THREE.Mesh(
          new THREE.CylinderGeometry(0.105, 0.105, 0.056, 32),
          lensGlass
        );
        lens.rotation.x = Math.PI / 2;
        lens.position.set(x, y + cameraY, backZ - 0.064);
        body.add(lens);
      });

      [[1, 0.5, 0.34], [-1, 0.55, 0.3], [-1, 0.12, 0.3], [-1, 1, 0.14]].forEach(
        ([side, y, buttonHeight]) => {
          const button = new THREE.Mesh(
            new THREE.BoxGeometry(0.035, buttonHeight, 0.07),
            titanium
          );
          button.position.set(side * (width / 2 + bevel + 0.01), y, 0);
          body.add(button);
        }
      );

      const rig = new THREE.Group();
      rig.add(body);
      scene.add(rig);

      const effects = new THREE.Group();
      scene.add(effects);
      [[1.45, 1.25, getThemeColor("--accent-soft"), 0.6], [1.72, 1.95, getThemeColor("--accent-pink"), 0.45]].forEach(
        ([radius, rotation, color, opacity]) => {
          const orbit = new THREE.Mesh(
            new THREE.TorusGeometry(radius, 0.012, 8, 160),
            new THREE.MeshBasicMaterial({ color, transparent: true, opacity })
          );
          orbit.rotation.x = rotation;
          effects.add(orbit);
        }
      );

      const particlePositions = new Float32Array(180 * 3);
      for (let i = 0; i < 180; i += 1) {
        const radius = 1.8 + Math.random() * 1.5;
        const angle = Math.random() * 6.283;
        const polar = Math.acos(2 * Math.random() - 1);
        particlePositions.set(
          [
            radius * Math.sin(polar) * Math.cos(angle),
            radius * Math.sin(polar) * Math.sin(angle),
            radius * Math.cos(polar),
          ],
          i * 3
        );
      }
      const particleGeometry = new THREE.BufferGeometry();
      particleGeometry.setAttribute(
        "position",
        new THREE.BufferAttribute(particlePositions, 3)
      );
      effects.add(
        new THREE.Points(
          particleGeometry,
          new THREE.PointsMaterial({
            color: getThemeColor("--palette-d9c4ff"),
            size: 0.04,
            transparent: true,
            opacity: 0.85,
          })
        )
      );

      scene.traverse((object) => {
        if (object.geometry) disposables.push(object.geometry);
        if (object.material) {
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];
          disposables.push(...materials);
        }
      });
      disposables.push(texture);

      const renderStaticFrame = () => {
        texture.needsUpdate = true;
        if (motionDisabled && visible) renderer.render(scene, camera);
      };

      const resize = () => {
        if (!box.current) return;
        const boxWidth = box.current.clientWidth;
        const boxHeight = box.current.clientHeight;
        if (boxWidth === 0 || boxHeight === 0) return;
        renderer.setSize(boxWidth, boxHeight, false);
        camera.aspect = boxWidth / boxHeight;
        camera.updateProjectionMatrix();
      };
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(box.current);
      resize();
      if ("IntersectionObserver" in window) {
        intersectionObserver = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          if (visible && !animationFrame) {
            lastFrame = performance.now();
            animationFrame = requestAnimationFrame(tick);
          } else if (!visible && animationFrame) {
            cancelAnimationFrame(animationFrame);
            animationFrame = 0;
          }
        }, { threshold: 0 });
        intersectionObserver.observe(box.current);
      } else {
        visible = true;
      }

      const loadScreen = (item) =>
        new Promise((resolve) => {
          const image = new Image();
          image.crossOrigin = "anonymous";
          image.onload = () => {
            try {
              const output = document.createElement("canvas");
              output.width = screenWidth;
              output.height = screenHeight;
              const context = output.getContext("2d");
              const scale = Math.max(
                screenWidth / image.width,
                screenHeight / image.height
              );
              const imageWidth = image.width * scale;
              const imageHeight = image.height * scale;
              context.fillStyle = getThemeColor("--black");
              context.fillRect(0, 0, screenWidth, screenHeight);
              context.drawImage(
                image,
                (screenWidth - imageWidth) / 2,
                (screenHeight - imageHeight) / 2,
                imageWidth,
                imageHeight
              );
              context.getImageData(0, 0, 1, 1);
              resolve(output);
            } catch (error) {
              console.error(`Could not prepare phone screenshot: ${item.src}`, error);
              resolve(createPlaceholder(item.title));
            }
          };
          image.onerror = () => {
            console.error(`Could not load phone screenshot: ${item.src}`);
            resolve(createPlaceholder(item.title));
          };
          image.src = item.src;
        });

      const goToScreen = (nextIndex, direction) => {
        if (transition) transition.done();
        currentIndex = (nextIndex + screens.length) % screens.length;
        setIndex(currentIndex);
        autoAdvance = 0;
        const previous = document.createElement("canvas");
        previous.width = screenWidth;
        previous.height = screenHeight;
        previous.getContext("2d").drawImage(screenCanvas, 0, 0);
        loadScreen(screens[currentIndex]).then((nextScreen) => {
          if (motionDisabled) {
            screenContext.drawImage(nextScreen, 0, 0);
            renderStaticFrame();
            return;
          }
          transition = {
            progress: 0,
            done() {
              screenContext.drawImage(nextScreen, 0, 0);
              renderStaticFrame();
              transition = null;
            },
            step(delta) {
              this.progress += delta / transitionDuration;
              const eased = easeProgress(Math.min(this.progress, 1));
              screenContext.drawImage(previous, -direction * eased * screenWidth, 0);
              screenContext.drawImage(
                nextScreen,
                direction * (1 - eased) * screenWidth,
                0
              );
              renderStaticFrame();
              if (this.progress >= 1) this.done();
            },
          };
        });
      };
      navigateScreen.current = goToScreen;

      const onPointerDown = (event) => {
        if (motionDisabled) return;
        dragging = true;
        moved = 0;
        lastX = event.clientX;
        lastY = event.clientY;
        velocity = 0;
        canvas.current.setPointerCapture(event.pointerId);
      };
      const onPointerMove = (event) => {
        if (motionDisabled || !dragging) return;
        const deltaX = event.clientX - lastX;
        const deltaY = event.clientY - lastY;
        lastX = event.clientX;
        lastY = event.clientY;
        moved += Math.abs(deltaX) + Math.abs(deltaY);
        velocity = deltaX * 0.012;
        rotY += velocity;
        rotX = Math.max(-0.4, Math.min(0.4, rotX + deltaY * 0.005));
      };
      const onPointerUp = () => {
        if (!dragging) return;
        dragging = false;
        idle = 0;
        if (moved < 6) goToScreen(currentIndex + 1, 1);
      };
      const onPointerCancel = () => {
        dragging = false;
      };
      canvas.current.addEventListener("pointerdown", onPointerDown);
      canvas.current.addEventListener("pointermove", onPointerMove);
      canvas.current.addEventListener("pointerup", onPointerUp);
      canvas.current.addEventListener("pointercancel", onPointerCancel);

      const tick = (now) => {
        animationFrame = 0;
        const delta = Math.min((now - lastFrame) / 1000, 0.05);
        lastFrame = now;
        if (!visible) return;

        if (motionDisabled) {
          rig.rotation.set(0, 0.35, 0);
          rig.position.y = 0;
        } else {
          if (!dragging) {
            rotY += velocity;
            velocity *= 0.94;
            idle += delta;
            if (idle > 1.5) {
              const base = Math.round(rotY / (Math.PI * 2)) * Math.PI * 2;
              const target = base + Math.sin(now / 1000 * 0.7) * 0.4;
              rotY += (target - rotY) * 0.045;
              rotX += (0.06 - rotX) * 0.05;
            }
          }
          rig.rotation.set(rotX, rotY, 0);
          rig.position.y = Math.sin(now / 1000 * 1.1) * 0.06;
          effects.rotation.y += delta * 0.18;
          effects.rotation.z = Math.sin(now / 4000) * 0.12;
        }
        if (transition) transition.step(delta);
        else if (!motionDisabled && !dragging) {
          autoAdvance += delta;
          if (autoAdvance > 4.5) goToScreen(currentIndex + 1, 1);
        }
        renderer.render(scene, camera);
        if (!motionDisabled && visible) animationFrame = requestAnimationFrame(tick);
      };

      loadScreen(screens[0]).then((image) => {
        screenContext.drawImage(image, 0, 0);
        renderStaticFrame();
      });
      if (!intersectionObserver) animationFrame = requestAnimationFrame(tick);

      return () => {
        cancelAnimationFrame(animationFrame);
        resizeObserver.disconnect();
        intersectionObserver?.disconnect();
        canvas.current?.removeEventListener("pointerdown", onPointerDown);
        canvas.current?.removeEventListener("pointermove", onPointerMove);
        canvas.current?.removeEventListener("pointerup", onPointerUp);
        canvas.current?.removeEventListener("pointercancel", onPointerCancel);
        navigateScreen.current = null;
        disposables.forEach((resource) => resource.dispose());
        renderer.dispose();
      };
    } catch (error) {
      console.error("Could not initialize the interactive phone.", error);
      renderer?.dispose();
      setSupported(false);
      return undefined;
    }
  }, [motionDisabled]);

  const selectProject = () => {
    onSelectProject?.(screens[index].slug);
    scrollToTarget("#work");
  };
  const changeScreen = (direction) => {
    navigateScreen.current?.(index + direction, direction < 0 ? -1 : 1);
    if (!navigateScreen.current) {
      setIndex((value) => (value + direction + screens.length) % screens.length);
    }
  };

  return (
    <div className="p3" ref={box}>
      {supported ? (
        <canvas
          ref={canvas}
          className="p3-canvas"
          aria-label={motionDisabled ? "Static 3D phone showing app screenshots." : "3D phone showing app screenshots. Drag to rotate."}
        />
      ) : (
        <div className="p3-fallback" aria-label={`${screens[index]?.title ?? "Project"} phone preview`}>
          {screens[index] && (
            <div className="ph">
              <div className="s">
                <img src={screens[index].src} alt={`${screens[index].title} app screenshot`} />
              </div>
            </div>
          )}
        </div>
      )}
      {screens.length > 0 && (
        <>
          <div className="cap">
            <button type="button" onClick={() => changeScreen(-1)} aria-label="Previous screen">
              ‹
            </button>
            <button type="button" className="cap-label" onClick={selectProject}>
              {screens[index].title}
            </button>
            <button type="button" onClick={() => changeScreen(1)} aria-label="Next screen">
              ›
            </button>
          </div>
          <p className="hint">{motionDisabled ? "Use the arrows to browse project previews." : "Drag to spin the phone. Tap the screen to swipe."}</p>
        </>
      )}
    </div>
  );
}
