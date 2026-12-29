import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { addLogDepth, addLogDepthToScene } from './logDepth.js';

const shader = () =>
  new THREE.ShaderMaterial({
    vertexShader: 'void main() { gl_Position = vec4(0.0); }',
    fragmentShader: 'float f() { return 1.0; }\nvoid main() { gl_FragColor = vec4(f()); }',
  });

describe('addLogDepth', () => {
  it('inserisce i chunk una sola volta, dentro main()', () => {
    const m = shader();
    expect(addLogDepth(m)).toBe(true);
    expect(m.vertexShader).toMatch(
      /gl_Position = vec4\(0\.0\);\s*#include <logdepthbuf_vertex>\s*}/
    );
    expect(m.fragmentShader).toMatch(/vec4\(f\(\)\);\s*#include <logdepthbuf_fragment>\s*}/);
    const once = m.vertexShader;
    expect(addLogDepth(m)).toBe(false);
    expect(m.vertexShader).toBe(once);
  });

  it('ignora i materiali standard di three', () => {
    expect(addLogDepth(new THREE.MeshBasicMaterial())).toBe(false);
    const scene = new THREE.Scene();
    const m = shader();
    scene.add(new THREE.Mesh(new THREE.BufferGeometry(), m));
    addLogDepthToScene(scene);
    expect(m.vertexShader).toContain('logdepthbuf_vertex');
  });
});
