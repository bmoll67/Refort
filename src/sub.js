// The torpedo model, used by the attack boats' torpedo launchers.
// (The sailable submarine was removed on 19 Dec 2026: it will not be part of V3.)
function makeTorpedo() {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0x2f3a30, roughness: .5, metalness: .5 }), n = new THREE.MeshStandardMaterial({ color: 0x8a8f86, roughness: .4, metalness: .6 });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(.27, .27, 5.6, 20), m); b.rotation.x = Math.PI / 2; g.add(b);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.27, 20, 12, 0, TAU, 0, Math.PI / 2), n); nose.rotation.x = Math.PI / 2; nose.position.z = 2.8; g.add(nose);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(.27, 1.1, 20), m); tail.rotation.x = -Math.PI / 2; tail.position.z = -3.35; g.add(tail);
  for (let k = 0; k < 4; k++) { const f = new THREE.Mesh(new THREE.BoxGeometry(.04, .6, .5), m); f.position.z = -3.4; f.rotation.z = k * Math.PI / 2; f.position.x = Math.sin(k * Math.PI / 2) * .3; f.position.y = Math.cos(k * Math.PI / 2) * .3; g.add(f); }
  const pr = new THREE.Mesh(new THREE.TorusGeometry(.22, .05, 6, 12), n); pr.position.z = -3.95; g.add(pr); g.userData.pr = pr;
  return g;
}
Object.assign(window.REFORT, { JFX: () => JF, THREE });
