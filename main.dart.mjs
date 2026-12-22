// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(
      await _compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

let _isCompileStreamingSupported;
async function _compileStreaming(source, builtins) {
  _isCompileStreamingSupported ??= WebAssembly.compileStreaming(
    new Response(
      new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,2,23,1,14,119,97,115,109,58,106,115,45,115,116,114,105,110,103,4,99,97,115,116,0,0]),
      {headers: {'Content-Type': 'application/wasm'}},
    ),
    builtins,
  ).then(() => false, (e) => e instanceof WebAssembly.CompileError);
  if (await _isCompileStreamingSupported) {
    return WebAssembly.compileStreaming(source, builtins);
  }
  return WebAssembly.compile(await (await source).arrayBuffer(), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: b => !!b,
      AC: Function.prototype.call.bind(DataView.prototype.setInt16),
      AD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      AE: (x0,x1) => { x0.textContent = x1 },
      AF: x0 => x0.touches,
      AG: (x0,x1) => x0.adoptText(x1),
      AH: x0 => x0.value,
      AI: x0 => x0.stopPropagation(),
      AJ: x0 => x0.body,
      AK: (x0,x1) => new OffscreenCanvas(x0,x1),
      AL: (x0,x1,x2) => x0.put(x1,x2),
      AM: x0 => x0.body,
      B: s => printToConsole(s),
      BB: () => globalThis.document,
      BC: Function.prototype.call.bind(DataView.prototype.setUint16),
      BD: x0 => x0.tabIndex,
      BE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      BF: x0 => x0.pressure,
      BG: x0 => x0.first(),
      BH: x0 => x0.selectionDirection,
      BI: x0 => x0.disabled,
      BJ: x0 => x0.documentElement,
      BK: x0 => x0.allocationSize(),
      BL: x0 => x0.transaction,
      BM: x0 => x0.assetBase,
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CC: Function.prototype.call.bind(DataView.prototype.setUint8),
      CD: (x0,x1) => x0.contains(x1),
      CE: x0 => x0.matches,
      CF: x0 => x0.tiltY,
      CG: x0 => x0.next(),
      CH: x0 => x0.selectionStart,
      CI: (x0,x1) => { x0.min = x1 },
      CJ: () => globalThis.document,
      CK: (x0,x1) => x0.copyTo(x1),
      CL: (x0,x1) => x0.createObjectStore(x1),
      CM: x0 => x0.loader,
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (x0,x1) => x0.focus(x1),
      DC: Function.prototype.call.bind(DataView.prototype.setInt8),
      DD: x0 => x0.activeElement,
      DE: (x0,x1) => x0.matchMedia(x1),
      DF: x0 => x0.tiltX,
      DG: x0 => x0.current(),
      DH: x0 => x0.selectionEnd,
      DI: (x0,x1) => { x0.max = x1 },
      DJ: x0 => x0.maxTouchPoints,
      DK: (x0,x1) => { x0.height = x1 },
      DL: x0 => x0.version,
      DM: () => globalThis._flutter,
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: () => ({}),
      EC: Function.prototype.call.bind(DataView.prototype.getInt8),
      ED: x0 => x0.parentNode,
      EE: x0 => x0.matches,
      EF: x0 => x0.pointerType,
      EG: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      EH: (x0,x1) => { x0.name = x1 },
      EI: (x0,x1) => { x0.disabled = x1 },
      EJ: x0 => x0.platform,
      EK: (x0,x1) => { x0.width = x1 },
      EL: x0 => x0.objectStoreNames,
      F: () => new Error().stack,
      FB: (o, p, v) => o[p] = v,
      FC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      FD: x0 => x0.tagName,
      FE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      FF: x0 => x0.pointerId,
      FG: x0 => x0.v8BreakIterator,
      FH: (x0,x1) => { x0.placeholder = x1 },
      FI: (x0,x1) => { x0.scrollLeft = x1 },
      FJ: x0 => x0.userAgent,
      FK: (x0,x1) => x0.toDataURL(x1),
      FL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      G: s => JSON.stringify(s),
      GB: () => [],
      GC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      GD: x0 => x0.target,
      GE: f => f.dartFunction,
      GF: x0 => x0.getCoalescedEvents(),
      GG: () => globalThis.Intl,
      GH: (x0,x1) => { x0.autocomplete = x1 },
      GI: (x0,x1) => { x0.spellcheck = x1 },
      GJ: x0 => x0.navigator,
      GK: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      GL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (a, i) => a.push(i),
      HC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      HD: x0 => x0.clientY,
      HE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      HF: s => s.trimLeft(),
      HG: (x0,x1) => x0.segment(x1),
      HH: (x0,x1) => { x0.type = x1 },
      HI: (x0,x1) => { x0.disabled = x1 },
      HJ: () => globalThis.window,
      HK: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      HL: (x0,x1) => { x0.onupgradeneeded = x1 },
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => new Int8Array(x0),
      IC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      ID: x0 => x0.clientX,
      IE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      IF: (x0,x1) => x0[x1],
      IG: x0 => x0.index,
      IH: (x0,x1) => { x0.name = x1 },
      II: (x0,x1) => x0.getRandomValues(x1),
      IJ: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      IK: (x0,x1) => x0.getContext(x1),
      IL: x0 => x0.indexedDB,
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      JC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      JD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      JE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      JF: (o, p, r) => o.replace(p, () => r),
      JG: x0 => x0.next(),
      JH: (x0,x1) => { x0.placeholder = x1 },
      JI: () => globalThis.crypto,
      JJ: () => Date.now(),
      JK: x0 => x0.format,
      JL: x0 => x0.self,
      K: o => o,
      KB: x0 => new Uint8Array(x0),
      KC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      KD: (x0,x1,x2) => x0.setAttribute(x1,x2),
      KE: (o, i) => o[i],
      KF: s => s.toUpperCase(),
      KG: x0 => x0.value,
      KH: (x0,x1) => { x0.scrollTop = x1 },
      KI: l => new DataView(new ArrayBuffer(l)),
      KJ: (handle) => clearInterval(handle),
      KK: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      KL: x0 => x0.canvasKitMaximumSurfaces,
      L: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      LB: x0 => new Uint8ClampedArray(x0),
      LC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      LD: (x0,x1) => x0.closest(x1),
      LE: o => o.length,
      LF: (x0,x1) => x0.test(x1),
      LG: x0 => x0.done,
      LH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      LI: (x0,x1,x2) => x0.set(x1,x2),
      LJ: x0 => x0.debugSkipFontRetryDelay,
      LK: x0 => x0.data,
      LL: (x0,x1,x2) => ({body: x0,tag: x1,icon: x2}),
      M: x0 => x0.index,
      MB: x0 => new Int16Array(x0),
      MC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      MD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      ME: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      MF: x0 => x0.length,
      MG: (o, m, a) => o[m].apply(o, a),
      MH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      MI: x0 => x0.close(),
      MJ: x0 => x0.fontFallbackBaseUrl,
      MK: x0 => ({tag: x0}),
      ML: (x0,x1,x2) => x0.showNotification(x1,x2),
      N: o => String(o),
      NB: x0 => new Uint16Array(x0),
      NC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      ND: (handle) => clearTimeout(handle),
      NE: x0 => x0.language,
      NF: x0 => x0.pop(),
      NG: x0 => x0.iterator,
      NH: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      NI: x0 => x0.height,
      NJ: () => globalThis.Notification.requestPermission(),
      NK: (x0,x1) => x0.getNotifications(x1),
      NL: x0 => x0.baseURI,
      O: o => o === undefined,
      OB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      OC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      OD: x0 => x0.maxTouchPoints,
      OE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      OF: x0 => x0.flags,
      OG: () => globalThis.Symbol,
      OH: x0 => x0.keyCode,
      OI: x0 => x0.width,
      OJ: (x0,x1) => x0.register(x1),
      OK: x0 => x0.close(),
      OL: x0 => x0.hidden,
      P: (x0,x1) => x0.exec(x1),
      PB: x0 => new Int32Array(x0),
      PC: (x0,x1) => x0.querySelector(x1),
      PD: x0 => x0.platform,
      PE: () => globalThis.window.FinalizationRegistry,
      PF: (a, s) => a.join(s),
      PG: (x0,x1) => new Intl.Segmenter(x0,x1),
      PH: (x0,x1) => x0.scrollIntoView(x1),
      PI: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      PJ: x0 => x0.serviceWorker,
      PK: a => a.pop(),
      PL: x0 => x0.hostElement,
      Q: (x0,x1) => { x0.lastIndex = x1 },
      QB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      QC: (x0,x1) => x0.item(x1),
      QD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      QE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      QF: (x0,x1) => x0.error(x1),
      QG: x0 => x0.Segmenter,
      QH: x0 => x0.multiViewEnabled,
      QI: (x0,x1) => x0.createImageBitmap(x1),
      QJ: () => globalThis.Notification.permission,
      QK: (x0,x1,x2) => x0.setItem(x1,x2),
      QL: x0 => x0.location,
      R: o => o,
      RB: x0 => new Uint32Array(x0),
      RC: x0 => x0.length,
      RD: Date.now,
      RE: x0 => new window.FinalizationRegistry(x0),
      RF: () => globalThis.console,
      RG: x0 => x0.buffer,
      RH: (x0,x1) => x0.replaceWith(x1),
      RI: x0 => new Blob(x0),
      RJ: x0 => x0.isSecureContext,
      RK: x0 => x0.localStorage,
      RL: (x0,x1) => x0.getModifierState(x1),
      S: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      SB: x0 => new Float32Array(x0),
      SC: (x0,x1) => x0.querySelectorAll(x1),
      SD: (x0,x1) => x0.contains(x1),
      SE: (x0,x1) => x0.unregister(x1),
      SF: s => s.trimRight(),
      SG: x0 => x0.wasmMemory,
      SH: (x0,x1) => { x0.className = x1 },
      SI: x0 => x0.close(),
      SJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      SK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      SL: x0 => x0.metaKey,
      T: o => o instanceof RegExp,
      TB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      TC: (x0,x1) => x0.getAttribute(x1),
      TD: (decoder, codeUnits) => decoder.decode(codeUnits),
      TE: x0 => x0.preventDefault(),
      TF: x0 => x0.blur(),
      TG: () => globalThis.window._flutter_skwasmInstance,
      TH: (x0,x1) => { x0.tabIndex = x1 },
      TI: x0 => x0.naturalHeight,
      TJ: (x0,x1,x2) => x0.addEventListener(x1,x2),
      TK: x0 => x0.stopImmediatePropagation(),
      TL: x0 => x0.altKey,
      U: (string, times) => string.repeat(times),
      UB: x0 => new Float64Array(x0),
      UC: x0 => x0.remove(),
      UD: () => new TextDecoder("utf-8", {fatal: true}),
      UE: x0 => x0.parent,
      UF: x0 => x0.button,
      UG: () => new TextDecoder(),
      UH: (x0,x1) => { x0.action = x1 },
      UI: x0 => x0.naturalWidth,
      UJ: x0 => x0.data,
      UK: (x0,x1,x2) => x0.pushState(x1,x2),
      UL: x0 => x0.ctrlKey,
      V: o => o,
      VB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      VC: (x0,x1) => x0.appendChild(x1),
      VD: () => new TextDecoder("utf-8", {fatal: false}),
      VE: x0 => x0.timeStamp,
      VF: (x0,x1) => x0.prepend(x1),
      VG: (map, o, v) => map.set(o, v),
      VH: (x0,x1) => { x0.method = x1 },
      VI: (x0,x1) => { x0.src = x1 },
      VJ: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      VK: x0 => x0.state,
      VL: x0 => x0.isComposing,
      W: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      WB: x0 => new ArrayBuffer(x0),
      WC: (x0,x1) => x0.append(x1),
      WD: (a, i, v) => a[i] = v,
      WE: (x0,x1) => x0.hasAttribute(x1),
      WF: x0 => x0.parentElement,
      WG: (map, o) => map.get(o),
      WH: (x0,x1) => { x0.noValidate = x1 },
      WI: x0 => x0.displayHeight,
      WJ: (a, i) => a.splice(i, 1),
      WK: x0 => x0.history,
      WL: x0 => x0.code,
      X: x0 => x0.dotAll,
      XB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      XC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      XD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      XE: x0 => x0.type,
      XF: x0 => x0.innerHeight,
      XG: () => new WeakMap(),
      XH: x0 => x0.click(),
      XI: x0 => x0.displayWidth,
      XJ: x0 => globalThis.URL.createObjectURL(x0),
      XK: x0 => x0.back(),
      XL: x0 => x0.repeat,
      Y: x0 => x0.unicode,
      YB: (x0,x1,x2) => new DataView(x0,x1,x2),
      YC: x0 => x0.style,
      YD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI16ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      YE: (x0,x1) => x0.getModifierState(x1),
      YF: x0 => x0.innerWidth,
      YG: (d, digits) => d.toFixed(digits),
      YH: (x0,x1) => x0.getElementsByClassName(x1),
      YI: x0 => x0.duration,
      YJ: x0 => ({type: x0}),
      YK: (x0,x1,x2) => x0.open(x1,x2),
      YL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      Z: x0 => x0.ignoreCase,
      ZB: (o, p) => o[p],
      ZC: x0 => x0.debugShowSemanticsNodes,
      ZD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      ZE: x0 => x0.buttons,
      ZF: x0 => x0.height,
      ZG: x0 => x0.maxHeight,
      ZH: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      ZI: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      ZJ: (x0,x1) => new Blob(x0,x1),
      ZK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ZL: (x0,x1) => x0.canShare(x1),
      a: x0 => x0.multiline,
      aB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      aC: (x0,x1) => x0.warn(x1),
      aD: (s) => +s,
      aE: x0 => x0.ctrlKey,
      aF: x0 => x0.width,
      aG: x0 => x0.maxWidth,
      aH: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      aI: (x0,x1) => x0.decode(x1),
      aJ: o => o.byteLength,
      aK: (x0,x1) => x0.contains(x1),
      aL: (x0,x1) => x0.share(x1),
      b: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      bB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      bC: x0 => x0.console,
      bD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      bE: x0 => x0.getBoundingClientRect(),
      bF: x0 => x0.clientHeight,
      bG: x0 => x0.minHeight,
      bH: (x0,x1) => x0.dispatchEvent(x1),
      bI: x0 => x0.image,
      bJ: () => new FileReader(),
      bK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      bL: x0 => x0.message,
      c: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      cB: o => o.byteOffset,
      cC: () => globalThis.window,
      cD: s => s.trim(),
      cE: x0 => x0.y,
      cF: x0 => x0.clientWidth,
      cG: x0 => x0.minWidth,
      cH: (x0,x1) => x0.createEvent(x1),
      cI: x0 => x0.close(),
      cJ: (x0,x1) => x0.readAsArrayBuffer(x1),
      cK: (x0,x1) => x0.getAll(x1),
      cL: x0 => x0.name,
      d: (x0,x1) => x0.didCreateEngineInitializer(x1),
      dB: o => o.buffer,
      dC: (o, c) => o instanceof c,
      dD: x0 => x0.classList,
      dE: x0 => x0.x,
      dF: x0 => x0.isConnected,
      dG: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      dH: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      dI: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      dJ: x0 => x0.result,
      dK: x0 => x0.value,
      dL: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      e: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eB: Function.prototype.call.bind(DataView.prototype.getUint8),
      eC: (string, token) => string.split(token),
      eD: x0 => x0.relatedTarget,
      eE: x0 => x0.top,
      eF: x0 => x0.head,
      eG: x0 => x0.history,
      eH: x0 => x0.readText(),
      eI: x0 => new window.ImageDecoder(x0),
      eJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eK: x0 => x0.openCursor(),
      eL: x0 => x0.click(),
      f: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      fB: (b, o) => new DataView(b, o),
      fC: o => o instanceof Array,
      fD: x0 => x0.hasFocus(),
      fE: x0 => x0.left,
      fF: (x0,x1) => { x0.content = x1 },
      fG: x0 => x0.search,
      fH: x0 => x0.clipboard,
      fI: x0 => x0.name,
      fJ: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      fK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      fL: x0 => x0.remove(),
      g: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      gB: (b, o, l) => new DataView(b, o, l),
      gC: (a, i) => a[i],
      gD: x0 => x0.shiftKey,
      gE: x0 => x0.scrollTop,
      gF: (x0,x1) => { x0.name = x1 },
      gG: x0 => x0.location,
      gH: (x0,x1) => x0.writeText(x1),
      gI: x0 => x0.repetitionCount,
      gJ: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      gK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      gL: (o, a) => o + a,
      h: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      hB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      hC: a => a.length,
      hD: x0 => x0.body,
      hE: x0 => x0.offsetTop,
      hF: (x0,x1) => x0.removeChild(x1),
      hG: x0 => x0.pathname,
      hH: x0 => x0.unlock(),
      hI: x0 => x0.frameCount,
      hJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      hK: (x0,x1) => { x0.onerror = x1 },
      hL: x0 => x0.children,
      i: x0 => new Promise(x0),
      iB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      iC: x0 => x0.userAgent,
      iD: x0 => x0.visibilityState,
      iE: x0 => x0.scrollLeft,
      iF: x0 => x0.firstChild,
      iG: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      iH: (x0,x1) => x0.lock(x1),
      iI: x0 => x0.selectedTrack,
      iJ: () => new XMLHttpRequest(),
      iK: x0 => x0.error,
      iL: (x0,x1) => { x0.download = x1 },
      j: (x0,x1,x2) => x0.call(x1,x2),
      jB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      jC: x0 => x0.navigator,
      jD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      jE: x0 => x0.offsetLeft,
      jF: x0 => x0.viewConstraints,
      jG: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      jH: x0 => x0.orientation,
      jI: x0 => x0.completed,
      jJ: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      jK: (x0,x1) => { x0.onsuccess = x1 },
      jL: (x0,x1) => { x0.display = x1 },
      k: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      kB: (t, s) => t.set(s),
      kC: Function.prototype.call.bind(String.prototype.toLowerCase),
      kD: x0 => x0.disconnect(),
      kE: x0 => x0.offsetParent,
      kF: x0 => x0.hostElement,
      kG: o => Object.keys(o),
      kH: (x0,x1) => x0.querySelector(x1),
      kI: x0 => x0.ready,
      kJ: x0 => x0.send(),
      kK: x0 => x0.continue(),
      kL: (x0,x1) => { x0.href = x1 },
      l: x0 => new Array(x0),
      lB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      lC: Object.is,
      lD: x0 => new Intl.Locale(x0),
      lE: x0 => x0.offsetY,
      lF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lG: x0 => x0.state,
      lH: (x0,x1) => { x0.title = x1 },
      lI: x0 => x0.tracks,
      lJ: x0 => x0.type,
      lK: x0 => x0.result,
      lL: (x0,x1) => ({files: x0,title: x1}),
      m: o => [o],
      mB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      mC: x0 => x0.vendor,
      mD: x0 => x0.region,
      mE: x0 => x0.offsetX,
      mF: x0 => ({runApp: x0}),
      mG: x0 => x0.hash,
      mH: (x0,x1) => x0.vibrate(x1),
      mI: () => globalThis.window.ImageDecoder,
      mJ: x0 => x0.response,
      mK: x0 => x0.target,
      mL: x0 => ({files: x0}),
      n: (o0, o1) => [o0, o1],
      nB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      nC: (x0,x1) => x0.createTextNode(x1),
      nD: x0 => x0.script,
      nE: (o, p, r) => o.replaceAll(p, () => r),
      nF: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      nG: x0 => x0.state,
      nH: x0 => x0.arrayBuffer(),
      nI: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      nJ: (x0,x1) => { x0.responseType = x1 },
      nK: (x0,x1,x2) => x0.transaction(x1,x2),
      nL: () => ({}),
      o: (o0, o1, o2) => [o0, o1, o2],
      oB: Function.prototype.call.bind(DataView.prototype.getUint32),
      oC: (x0,x1) => { x0.id = x1 },
      oD: x0 => x0.language,
      oE: x0 => x0.deltaMode,
      oF: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      oG: (x0,x1) => x0.go(x1),
      oH: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      oI: (x0,x1) => x0.querySelectorAll(x1),
      oJ: x0 => x0.vendor,
      oK: (x0,x1) => x0.objectStore(x1),
      oL: (x0,x1,x2) => new File(x0,x1,x2),
      p: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      pB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      pC: (x0,x1) => { x0.nonce = x1 },
      pD: x0 => x0.languages,
      pE: x0 => x0.deltaY,
      pF: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      pG: (x0,x1) => x0.querySelectorAll(x1),
      pH: x0 => x0.status,
      pI: (x0,x1) => x0.item(x1),
      pJ: (x0,x1,x2,x3) => x0.putImageData(x1,x2,x3),
      pK: (x0,x1) => x0.getAllKeys(x1),
      pL: (x0,x1) => { x0.type = x1 },
      q: (x0,x1,x2) => { x0[x1] = x2 },
      qB: Function.prototype.call.bind(DataView.prototype.getInt32),
      qC: x0 => x0.nonce,
      qD: (x0,x1) => x0.observe(x1),
      qE: x0 => x0.deltaX,
      qF: () => typeof dartUseDateNowForTicks !== "undefined",
      qG: (x0,x1) => x0.removeProperty(x1),
      qH: (x0,x1) => x0.fetch(x1),
      qI: (x0,x1) => { x0.content = x1 },
      qJ: x0 => x0.arrayBuffer(),
      qK: x0 => x0.key,
      qL: () => globalThis.removeSplashFromWeb(),
      r: (o, p) => o[p],
      rB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      rC: () => globalThis.window.flutterConfiguration,
      rD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      rE: x0 => x0.wheelDeltaY,
      rF: () => Date.now(),
      rG: (x0,x1) => x0.add(x1),
      rH: x0 => x0.content,
      rI: x0 => x0.length,
      rJ: (x0,x1) => x0.transferFromImageBitmap(x1),
      rK: (o, t) => typeof o === t,
      rL: x0 => x0.extraAssets,
      s: () => globalThis,
      sB: o => o instanceof Uint16Array,
      sC: (x0,x1) => x0.attachShadow(x1),
      sD: x0 => new ResizeObserver(x0),
      sE: x0 => x0.wheelDeltaX,
      sF: () => 1000 * performance.now(),
      sG: x0 => x0.data,
      sH: x0 => x0.document,
      sI: (x0,x1) => x0.getElementById(x1),
      sJ: x0 => x0.rasterEndMilliseconds,
      sK: x0 => x0.close(),
      sL: x0 => x0.fontManifest,
      t: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tB: Function.prototype.call.bind(DataView.prototype.getUint16),
      tC: (x0,x1) => x0.createElement(x1),
      tD: (x0,x1) => x0.getPropertyValue(x1),
      tE: x0 => x0.bottom,
      tF: (x0,x1) => x0.requestAnimationFrame(x1),
      tG: (x0,x1) => x0.removeAttribute(x1),
      tH: x0 => new WeakRef(x0),
      tI: (x0,x1) => x0.append(x1),
      tJ: x0 => x0.rasterStartMilliseconds,
      tK: x0 => x0.abort(),
      tL: x0 => x0.assetManifest,
      u: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uB: o => o instanceof Int16Array,
      uC: x0 => x0.scale,
      uD: x0 => globalThis.parseFloat(x0),
      uE: x0 => x0.right,
      uF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uG: (x0,x1) => { x0.value = x1 },
      uH: x0 => x0.deref(),
      uI: (x0,x1) => { x0.cssText = x1 },
      uJ: x0 => x0.imageBitmaps,
      uK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uL: x0 => x0.buildConfig,
      v: (x0,x1) => ({addView: x0,removeView: x1}),
      vB: Function.prototype.call.bind(DataView.prototype.getInt16),
      vC: x0 => x0.visualViewport,
      vD: (x0,x1) => x0.getComputedStyle(x1),
      vE: x0 => x0.clientY,
      vF: x0 => x0.now(),
      vG: (x0,x1) => { x0.value = x1 },
      vH: () => globalThis.WeakRef,
      vI: (x0,x1) => { x0.id = x1 },
      vJ: (x0,x1) => { x0.height = x1 },
      vK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      vL: x0 => x0.length,
      w: (l, r) => l === r,
      wB: o => o instanceof Uint8ClampedArray,
      wC: x0 => x0.devicePixelRatio,
      wD: x0 => x0.documentElement,
      wE: x0 => x0.clientX,
      wF: x0 => x0.performance,
      wG: x0 => x0.value,
      wH: (x0,x1,x2) => x0.insertBefore(x1,x2),
      wI: (x0,x1) => x0.createElement(x1),
      wJ: (x0,x1) => { x0.width = x1 },
      wK: (x0,x1) => { x0.onabort = x1 },
      wL: x0 => x0.getReader(),
      x: x0 => x0.random(),
      xB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      xC: x0 => x0.height,
      xD: x0 => x0.computedStyleMap(),
      xE: x0 => x0.changedTouches,
      xF: x0 => new Uint8Array(x0),
      xG: x0 => x0.selectionDirection,
      xH: x0 => x0.id,
      xI: (x0,x1) => { x0.backgroundImage = x1 },
      xJ: x0 => x0.convertToBlob(),
      xK: x0 => x0.error,
      xL: x0 => x0.value,
      y: () => globalThis.Math,
      yB: Function.prototype.call.bind(DataView.prototype.setInt32),
      yC: x0 => x0.width,
      yD: (x0,x1) => x0.get(x1),
      yE: x0 => x0.key,
      yF: (x0,x1,x2) => x0.slice(x1,x2),
      yG: x0 => x0.selectionStart,
      yH: x0 => x0.offsetHeight,
      yI: (x0,x1) => { x0.backgroundColor = x1 },
      yJ: (x0,x1,x2) => new ImageData(x0,x1,x2),
      yK: (x0,x1) => { x0.oncomplete = x1 },
      yL: x0 => x0.done,
      z: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      zB: Function.prototype.call.bind(DataView.prototype.setUint32),
      zC: x0 => x0.screen,
      zD: (o, p) => p in o,
      zE: x0 => x0.identifier,
      zF: (x0,x1) => x0.decode(x1),
      zG: x0 => x0.selectionEnd,
      zH: x0 => x0.offsetWidth,
      zI: x0 => x0.style,
      zJ: (x0,x1) => x0.getContext(x1),
      zK: (x0,x1) => x0.delete(x1),
      zL: x0 => x0.read(),

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
