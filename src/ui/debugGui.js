/**
 * @file debugGui.js
 * @description Pannello avanzato (lil-gui), nascosto finché non si preme Shift+D.
 */

import GUI from 'lil-gui';

export function createDebugGui({ state, camera, renderer, bloomPass, outlinePass }) {
  const gui = new GUI({ title: 'Solar System Controls' });
  const postFolder = gui.addFolder('Postprocessing');
  postFolder.add(bloomPass, 'strength', 0, 3).name('Bloom Strength');
  postFolder.add(bloomPass, 'radius', 0, 1).name('Bloom Radius');
  postFolder.add(bloomPass, 'threshold', 0, 1).name('Bloom Threshold');
  postFolder.add(outlinePass, 'edgeStrength', 0, 10).name('Outline Strength');
  postFolder.add(outlinePass, 'edgeThickness', 0, 5).name('Outline Thickness');
  postFolder.close();

  const simFolder = gui.addFolder('Simulation');
  simFolder
    .add({ speed: 1 }, 'speed', -2, 7)
    .name('Time Speed')
    .onChange((v) => {
      const speedInput = document.getElementById('speed');
      if (speedInput) speedInput.value = v;
    });
  simFolder
    .add({ paused: false }, 'paused')
    .name('Pause')
    .onChange((v) => {
      state.paused = v;
      const toggleBtn = document.getElementById('toggle');
      if (toggleBtn) toggleBtn.textContent = v ? 'Play' : 'Pause';
    });
  simFolder.open();

  const viewFolder = gui.addFolder('Display');
  viewFolder
    .add({ showOrbits: true }, 'showOrbits')
    .name('Show Orbits')
    .onChange((v) => {
      const orbitsCheckbox = document.getElementById('orbits');
      if (orbitsCheckbox) orbitsCheckbox.checked = v;
    });
  viewFolder
    .add({ showLabels: true }, 'showLabels')
    .name('Show Labels')
    .onChange((v) => {
      const labelsCheckbox = document.getElementById('labels');
      if (labelsCheckbox) labelsCheckbox.checked = v;
    });
  viewFolder.close();

  const camFolder = gui.addFolder('Camera');
  camFolder
    .add(camera, 'fov', 30, 120)
    .name('FOV')
    .onChange(() => camera.updateProjectionMatrix());
  camFolder
    .add({ near: 0.1 }, 'near', 0.01, 10)
    .name('Near Plane')
    .onChange((v) => {
      camera.near = v;
      camera.updateProjectionMatrix();
    });
  camFolder
    .add({ far: 200000000 }, 'far', 10000, 500000000)
    .name('Far Plane')
    .onChange((v) => {
      camera.far = v;
      camera.updateProjectionMatrix();
    });
  camFolder.close();

  const renderFolder = gui.addFolder('Rendering');
  renderFolder.add(renderer, 'toneMappingExposure', 0.5, 3).name('Exposure');
  renderFolder
    .add({ pixelRatio: Math.min(devicePixelRatio, 2) }, 'pixelRatio', 0.5, 3)
    .name('Pixel Ratio')
    .onChange((v) => renderer.setPixelRatio(v));
  renderFolder.close();

  const navFolder = gui.addFolder('Navigation');
  navFolder
    .add(
      {
        reset: () => {
          camera.position.set(0, 300, 500);
          camera.lookAt(0, 0, 0);
          state.selectedBody = null;
        },
      },
      'reset'
    )
    .name('Reset View');
  navFolder
    .add(
      {
        top: () => {
          camera.position.set(0, 800, 0);
          camera.lookAt(0, 0, 0);
        },
      },
      'top'
    )
    .name('Top View');
  navFolder
    .add(
      {
        side: () => {
          camera.position.set(800, 0, 0);
          camera.lookAt(0, 0, 0);
        },
      },
      'side'
    )
    .name('Side View');
  navFolder
    .add(
      {
        inner: () => {
          camera.position.set(0, 50, 100);
          camera.lookAt(0, 0, 0);
        },
      },
      'inner'
    )
    .name('Inner System');
  navFolder
    .add(
      {
        outer: () => {
          camera.position.set(0, 400, 600);
          camera.lookAt(0, 0, 0);
        },
      },
      'outer'
    )
    .name('Outer System');
  navFolder.close();

  // Pannello avanzato (debug) nascosto di default — Shift+D per mostrarlo
  let visible = false;
  gui.hide();

  return {
    /** Mostra o nasconde il pannello e restituisce se ora è visibile. */
    toggle() {
      visible = !visible;
      if (visible) gui.show();
      else gui.hide();
      return visible;
    },
  };
}
