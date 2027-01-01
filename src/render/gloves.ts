import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { rules, type Strike } from "../combat/config";
export function gloves(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(0, 1, 1, 0, 0.1, 2000);
  camera.position.z = 900;
  const key = new T.DirectionalLight(0xfff5ef, 3),
    rim = new T.DirectionalLight(0x88bfff, 4);
  key.position.set(-4, 6, 4);
  rim.position.set(2, 2, -3);
  scene.add(key, rim, new T.HemisphereLight(0xfffaff, 0x9990cd, 1.35));
  function build(side: number) {
    const group = new T.Group();
    const leather = new T.MeshStandardMaterial({
      color: 0xef2439,
      roughness: 0.31,
    });
    const cuff = new T.MeshStandardMaterial({ color: 0x171732 }),
      stripe = new T.MeshStandardMaterial({ color: 0xffde62 });
    function part(
      mat: T.Material,
      w: number,
      h: number,
      d: number,
      r: number,
      x: number,
      y: number,
      z: number,
    ) {
      const mesh = new T.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), mat);
      mesh.position.set(x, y, z);
      group.add(mesh);
      return mesh;
    }
    part(leather, 94, 98, 83, 35, 0, 0, 0);
    part(leather, 77, 73, 67, 25, 0, -38, 0);
    part(leather, 34, 66, 46, 17, -side * 39, -27, 12).rotation.z = side * 0.45;
    part(cuff, 79, 42, 69, 11, 0, -80, 0);
    part(stripe, 80, 6, 70, 3, 0, -65, 0);
    part(stripe, 26, 16, 4, 2, 0, -83, 35).rotation.z = 0.18;
    group.rotation.y = side * 0.27;
    scene.add(group);
    return { group, side, p: undefined as Strike | undefined, landed: false };
  }
  const hands = [build(-1), build(1)];
  return {
    resize(w: number, h: number, dpr: number) {
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.right = w;
      camera.top = h;
      camera.updateProjectionMatrix();
    },
    strike(p: Strike) {
      const hand = hands[p.hand === "left" ? 0 : 1];
      hand.p = p;
      hand.landed = false;
    },
    clear() {
      for (const hand of hands) hand.p = undefined;
    },
    draw(t: number, w: number, h: number, quiet: boolean) {
      for (const hand of hands) {
        const { group, side, p } = hand;
        const scale = Math.min(w / 360, h / 500, 1.45);
        let x = w / 2 + side * w * 0.31,
          y = h - 83 * scale + (quiet ? 0 : 4 * Math.sin(t * 0.004 + side)),
          f = 0;
        if (p) {
          const age = t - p.start;
          f =
            age < rules.flight
              ? Math.max(0, (age / rules.flight - 0.2) / 0.8)
              : hand.landed
                ? Math.max(0, 1 - (age - rules.flight) / rules.recovery)
                : 1;
          if (age >= rules.flight) hand.landed = true;
          if (age >= rules.flight + rules.recovery && f === 0)
            hand.p = undefined;
          const arc = quiet ? 0 : Math.sin(Math.PI * f) * scale;
          x += (p.x - x) * f + (p.move === "hook" ? side * arc * 85 : 0);
          y +=
            (p.y - y) * f +
            (p.move === "upper" ? arc * 95 : 0) +
            (quiet ? 0 : Math.sin(Math.PI * Math.min(1, age / 60)) * 16);
        }
        group.position.set(x, h - y, 0);
        group.rotation.z = side * 0.32 * (1 - f);
        group.scale.setScalar(scale * (1 - 0.43 * f));
      }
      renderer.render(scene, camera);
    },
    dispose() {
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
