/**
 * Il renderer usa il depth buffer logaritmico: gli ShaderMaterial che non
 * includono i chunk di three scrivono una profondità incompatibile e finiscono
 * dietro a oggetti più lontani (orbite disegnate sopra la Terra, lune che
 * attraversano il pianeta). Qui vengono aggiunti a quelli che ne sono privi.
 */
export function addLogDepth(material) {
  if (!material?.isShaderMaterial || material.vertexShader.includes('logdepthbuf')) return false;
  const append = (src, line) => {
    const end = src.lastIndexOf('}');
    return `${src.slice(0, end)}${line}\n}${src.slice(end + 1)}`;
  };
  material.vertexShader = `#include <common>\n#include <logdepthbuf_pars_vertex>\n${append(
    material.vertexShader,
    '#include <logdepthbuf_vertex>'
  )}`;
  material.fragmentShader = `#include <logdepthbuf_pars_fragment>\n${append(
    material.fragmentShader,
    '#include <logdepthbuf_fragment>'
  )}`;
  material.needsUpdate = true;
  return true;
}

export function addLogDepthToScene(scene) {
  scene.traverse((o) => {
    if (o.material) [].concat(o.material).forEach(addLogDepth);
  });
}
