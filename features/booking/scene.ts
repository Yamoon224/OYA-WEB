import {
  Box3,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Scene,
  Sphere,
  SphereGeometry,
  Spherical,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export interface Viewer {
  /** Turns by quarter steps: -1, 0 or 1 on each axis. */
  turn: (horizontal: number, vertical: number) => void;
  /** -1 moves closer, 1 moves away. */
  zoom: (direction: number) => void;
  dispose: () => void;
}

const STEP = Math.PI / 12;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Renders only when something changes, so an open viewer does not drain a phone battery. */
function stage(container: HTMLElement, fov: number) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.domElement.style.touchAction = 'none';
  container.append(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(fov, 1, 0.1, 1000);
  const render = () => renderer.render(scene, camera);
  const observer = new ResizeObserver(() => {
    renderer.setSize(container.clientWidth, container.clientHeight);
    camera.aspect = container.clientWidth / Math.max(1, container.clientHeight);
    camera.updateProjectionMatrix();
    render();
  });
  observer.observe(container);

  const dispose = () => {
    observer.disconnect();
    scene.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      object.geometry.dispose();
      for (const material of [object.material].flat()) {
        material.map?.dispose();
        material.dispose();
      }
    });
    renderer.dispose();
    renderer.domElement.remove();
  };

  return { renderer, scene, camera, render, dispose };
}

/** A 360 degree picture seen from inside a sphere. */
export async function panorama(container: HTMLElement, url: string): Promise<Viewer> {
  const texture = await new TextureLoader().loadAsync(url);
  texture.colorSpace = SRGBColorSpace;
  const { renderer, scene, camera, render, dispose } = stage(container, 75);
  const geometry = new SphereGeometry(10, 64, 32);
  geometry.scale(-1, 1, 1);
  const sphere = new Mesh(geometry, new MeshBasicMaterial({ map: texture }));
  // The centre of the picture faces the camera.
  sphere.rotation.y = -Math.PI / 2;
  scene.add(sphere);
  camera.rotation.order = 'YXZ';

  const look = (yaw: number, pitch: number) => {
    camera.rotation.y = yaw;
    camera.rotation.x = clamp(pitch, -1.4, 1.4);
    render();
  };
  const zoom = (direction: number) => {
    camera.fov = clamp(camera.fov + direction * 8, 35, 95);
    camera.updateProjectionMatrix();
    render();
  };

  const canvas = renderer.domElement;
  canvas.onpointerdown = (event) => canvas.setPointerCapture(event.pointerId);
  canvas.onpointermove = (event) => {
    if (!canvas.hasPointerCapture(event.pointerId)) return;
    const speed = (camera.fov / canvas.clientHeight) * (Math.PI / 180);
    look(camera.rotation.y + event.movementX * speed, camera.rotation.x + event.movementY * speed);
  };
  canvas.onwheel = (event) => zoom(Math.sign(event.deltaY));
  render();

  return {
    turn: (horizontal, vertical) => look(camera.rotation.y - horizontal * STEP, camera.rotation.x + vertical * STEP),
    zoom,
    dispose,
  };
}

/** A 3D model one can turn around. */
export async function model(container: HTMLElement, url: string): Promise<Viewer> {
  const gltf = await new GLTFLoader().loadAsync(url);
  const { renderer, scene, camera, render, dispose } = stage(container, 45);
  const sun = new DirectionalLight(0xffffff, 1.6);
  sun.position.set(3, 6, 4);
  scene.add(gltf.scene, new HemisphereLight(0xffffff, 0x666666, 2), sun);

  // Frames the model whatever its size.
  const bounds = new Box3().setFromObject(gltf.scene).getBoundingSphere(new Sphere());
  const distance = bounds.radius / Math.sin((camera.fov * Math.PI) / 360);
  camera.near = distance / 100;
  camera.far = distance * 10;
  camera.position.copy(bounds.center).add(new Vector3(0.6, 0.55, 0.8).setLength(distance));

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(bounds.center);
  controls.minDistance = distance / 5;
  controls.maxDistance = distance * 2;
  controls.addEventListener('change', render);
  controls.update();

  const move = (change: (position: Spherical) => void) => {
    const position = new Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    change(position);
    position.makeSafe();
    camera.position.setFromSpherical(position).add(controls.target);
    controls.update();
    render();
  };

  return {
    turn: (horizontal, vertical) =>
      move((position) => {
        position.theta += horizontal * STEP;
        position.phi -= vertical * STEP;
      }),
    zoom: (direction) =>
      move((position) => {
        position.radius = clamp(position.radius * (1 + direction * 0.15), controls.minDistance, controls.maxDistance);
      }),
    dispose: () => {
      controls.dispose();
      dispose();
    },
  };
}
