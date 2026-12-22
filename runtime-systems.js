// BLUUNBI ROOM runtime architecture: asset catalog, world lifecycle, memory telemetry,
// graphics-quality guardrails, and durable progression checkpoints.
export function createRuntimeSystems({ renderer, storageKey = 'bluunbi_runtime_save_v1' } = {}) {
  const assets = new Map();
  const worlds = new Map();
  let activeWorld = 'home';
  let lastSaveAt = 0;
  let lastMemorySampleAt = 0;
  let lastWarningAt = 0;
  let saveStatus = 'ready';
  const memory = { jsHeapMB: null, geometries: 0, textures: 0, drawCalls: 0, triangles: 0, sampleCount: 0 };

  const assetLibrary = {
    register(id, descriptor) {
      if (!id || !descriptor || typeof descriptor !== 'object') return false;
      assets.set(String(id), { ...descriptor, id: String(id), refs: 0, value: descriptor.value ?? null });
      return true;
    },
    get(id) { return assets.get(String(id))?.value ?? null; },
    acquire(id) {
      const entry = assets.get(String(id));
      if (!entry) return null;
      entry.refs++;
      return entry.value;
    },
    release(id) {
      const entry = assets.get(String(id));
      if (!entry) return false;
      entry.refs = Math.max(0, entry.refs - 1);
      if (entry.refs === 0 && entry.disposeWhenUnused && typeof entry.dispose === 'function') {
        try { entry.dispose(entry.value); } catch (_) {}
        entry.value = null;
      }
      return true;
    },
    registerLoaded(id, value, dispose) {
      this.register(id, { value, dispose, disposeWhenUnused: true });
      return value;
    },
    stats() {
      let referenced = 0;
      for (const entry of assets.values()) if (entry.refs > 0) referenced++;
      return { total: assets.size, referenced };
    }
  };

  const worldStreaming = {
    enter(id, root = null) {
      const key = String(id || 'unknown');
      if (activeWorld !== key) this.leave(activeWorld);
      activeWorld = key;
      worlds.set(key, { root, enteredAt: Date.now() });
      return key;
    },
    leave(id = activeWorld) {
      const key = String(id || 'home');
      if (key !== activeWorld) return;
      worlds.delete(key);
      activeWorld = 'home';
    },
    get activeWorld() { return activeWorld; },
    get loadedWorldCount() { return worlds.size; }
  };

  const memoryManager = {
    sample(now = 0) {
      if (now - lastMemorySampleAt < 5000) return memory;
      lastMemorySampleAt = now;
      const heap = performance?.memory?.usedJSHeapSize;
      memory.jsHeapMB = Number.isFinite(heap) ? Math.round(heap / 1048576) : null;
      if (renderer?.info) {
        memory.geometries = renderer.info.memory.geometries || 0;
        memory.textures = renderer.info.memory.textures || 0;
        memory.drawCalls = renderer.info.render.calls || 0;
        memory.triangles = renderer.info.render.triangles || 0;
      }
      memory.sampleCount++;
      if (now - lastWarningAt > 30000 &&
          ((memory.jsHeapMB !== null && memory.jsHeapMB > 650) ||
           memory.geometries > 1800 || memory.textures > 900)) {
        lastWarningAt = now;
        window.dispatchEvent(new CustomEvent('bluunbi-memory-warning', { detail: { ...memory } }));
      }
      return memory;
    },
    snapshot() { return { ...memory }; }
  };

  const graphicsManager = {
    quality: { antialias: !!renderer?.getContext?.().getContextAttributes?.().antialias,
      pixelRatio: renderer?.getPixelRatio?.() ?? 1,
      shadows: !!renderer?.shadowMap?.enabled },
    resize(camera, width = innerWidth, height = innerHeight) {
      if (!renderer || !camera || !width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      // Keep the chosen visual-quality settings intact on resize.
      renderer.setPixelRatio(this.quality.pixelRatio);
      renderer.shadowMap.enabled = this.quality.shadows;
    },
    getQuality() { return { ...this.quality }; }
  };

  const saveSystem = {
    save(state, force = false) {
      if (!state || (!force && Date.now() - lastSaveAt < 15000)) return false;
      try {
        const payload = { version: 1, savedAt: Date.now(), state };
        localStorage.setItem(storageKey, JSON.stringify(payload));
        lastSaveAt = Date.now();
        saveStatus = 'saved';
        return true;
      } catch (_) {
        saveStatus = 'storage-full-or-unavailable';
        return false;
      }
    },
    restore() {
      try {
        const raw = localStorage.getItem(storageKey);
        if (!raw) return null;
        const payload = JSON.parse(raw);
        if (payload?.version !== 1 || !payload.state || typeof payload.state !== 'object') return null;
        saveStatus = 'restored';
        return payload.state;
      } catch (_) {
        saveStatus = 'restore-unavailable';
        return null;
      }
    },
    get status() { return saveStatus; }
  };

  function tick(now, captureState) {
    memoryManager.sample(now);
    if (typeof captureState === 'function') saveSystem.save(captureState());
  }

  return { assetLibrary, worldStreaming, memoryManager, graphicsManager, saveSystem, tick };
}
