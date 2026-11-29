// @ts-nocheck

// Property metadata is only used in Figma Design, so this is a no-op.
function defineProperties(
  _component: unknown,
  _properties: unknown,
): void {}

export default function Effect() { }
export function setup(device, frame) {
    var wgsl = `diagnostic(off,derivative_uniformity);
struct Uniforms {
  res: vec4f,
  tint: vec4f,
  ctrl: vec4f,
  wave: vec4f,
};
@group(0) @binding(0) var<uniform> uniforms: Uniforms;

struct VsIn {
  @location(0) pos: vec2f,
  @location(1) uv: vec2f,
};
struct VsOut {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
};

fn hash21(p: vec2f) -> f32 {
  var p3 = fract(vec3f(p.x, p.y, p.x) * 0.1031);
  p3 = p3 + vec3f(dot(p3, p3.yzx + 33.33));
  return fract((p3.x + p3.y) * p3.z);
}

@vertex fn vs_main(in: VsIn) -> VsOut {
  var out: VsOut;
  out.position = vec4f(in.pos, 0.0, 1.0);
  out.uv = in.uv;
  return out;
}

@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let res = uniforms.res.xy;
  let cellSize = max(uniforms.res.z, 0.5);
  let t = uniforms.res.w;

  let contrast = uniforms.ctrl.x;
  let fadeTop = uniforms.ctrl.y;
  let fadeBottom = uniforms.ctrl.z;
  let drift = uniforms.ctrl.w;

  let waveScale = uniforms.wave.x;
  let waveStrength = uniforms.wave.y;
  let waveSpeed = uniforms.wave.z;

  let wander = vec2f(sin(t * 0.13), cos(t * 0.09)) * drift * 26.0;
  let flow = vec2f(t * drift * 30.0, t * drift * 12.0) + wander;
  let cell = floor((uv * res + flow) / cellSize);

  let n1 = hash21(cell);
  let n2 = hash21(cell + vec2f(41.7, 93.1));

  let k = 1.0 + waveScale * 7.0;
  let s1 = sin((uv.x * 3.1 - uv.y * 1.7) * k + t * waveSpeed * 1.2);
  let s2 = sin((uv.x * 1.3 + uv.y * 2.9) * k * 0.6 - t * waveSpeed * 0.8);
  let s3 = sin((uv.x * 0.5 + uv.y * 0.5) * k * 0.25 + t * waveSpeed * 0.45);
  let swell = (s1 + s2 + s3) * 0.3333333;
  let breathe = clamp(1.0 + waveStrength * swell, 0.0, 2.0);

  let fade = mix(fadeTop, fadeBottom, uv.y);
  let lum = clamp((n1 - 0.5) * contrast * 2.0, -1.0, 1.0);
  let rgb = clamp(uniforms.tint.rgb + vec3f(lum), vec3f(0.0), vec3f(1.0));

  var a = uniforms.tint.a * fade * breathe * mix(1.0, n2, contrast * 0.9);
  a = clamp(a, 0.0, 1.0);
  return vec4f(rgb, a);
}
`;
    frame.state.module = device.createShaderModule({ code: wgsl });
    frame.state.pipeline = null;
    frame.state.pipelineFormat = null;
    frame.state.quad = device.createBuffer({
        size: 6 * 4 * 4,
        usage: GPUBufferUsage.VERTEX,
        mappedAtCreation: true,
    });
    new Float32Array(frame.state.quad.getMappedRange()).set([
        -1, -1, 0, 1,
        1, -1, 1, 1,
        -1, 1, 0, 0,
        -1, 1, 0, 0,
        1, -1, 1, 1,
        1, 1, 1, 0,
    ]);
    frame.state.quad.unmap();
    frame.state.uniforms = device.createBuffer({
        size: 64,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
}
export function render(device, frame) {
    var params = frame.params || {};
    function num(value, fallback) {
        var parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : fallback;
    }
    var tint = params.grainColor || {};
    var seconds = Number(frame.time) * 0.001;
    device.queue.writeBuffer(frame.state.uniforms, 0, new Float32Array([
        frame.output.width,
        frame.output.height,
        num(params.grainSize, 1.5),
        seconds,
        num(tint.r, 0.5),
        num(tint.g, 0.5),
        num(tint.b, 0.5),
        num(tint.a, 0.55),
        num(params.grainContrast, 55) / 100,
        num(params.fadeTop, 0) / 100,
        num(params.fadeBottom, 100) / 100,
        num(params.driftSpeed, 25) / 100,
        num(params.waveScale, 35) / 100,
        (num(params.waveStrength, 60) / 100) * 0.6,
        (num(params.waveSpeed, 20) / 100) * 1.2,
        0,
    ]));
    var outputFormat = frame.output.format;
    if (frame.state.pipeline == null || frame.state.pipelineFormat !== outputFormat) {
        frame.state.pipeline = device.createRenderPipeline({
            layout: 'auto',
            vertex: {
                module: frame.state.module,
                entryPoint: 'vs_main',
                buffers: [{
                        arrayStride: 16,
                        attributes: [
                            { shaderLocation: 0, format: 'float32x2', offset: 0 },
                            { shaderLocation: 1, format: 'float32x2', offset: 8 },
                        ],
                    }],
            },
            fragment: {
                module: frame.state.module,
                entryPoint: 'fs_main',
                targets: [{ format: outputFormat }],
            },
            primitive: { topology: 'triangle-list' },
        });
        frame.state.pipelineFormat = outputFormat;
    }
    var encoder = device.createCommandEncoder();
    var pass = encoder.beginRenderPass({
        colorAttachments: [{
                view: frame.output.createView(),
                loadOp: 'clear',
                clearValue: { r: 0, g: 0, b: 0, a: 0 },
                storeOp: 'store',
            }],
    });
    pass.setPipeline(frame.state.pipeline);
    var bindGroup = device.createBindGroup({
        layout: frame.state.pipeline.getBindGroupLayout(0),
        entries: [{ binding: 0, resource: { buffer: frame.state.uniforms } }],
    });
    pass.setBindGroup(0, bindGroup);
    pass.setVertexBuffer(0, frame.state.quad);
    pass.draw(6);
    pass.end();
    device.queue.submit([encoder.finish()]);
}
defineProperties(Effect, {
    grainColor: {
        type: 'color',
        label: 'Grain Color',
        defaultValue: { r: 0.5, g: 0.5, b: 0.5, a: 0.55 },
    },
    grainSize: {
        type: 'number',
        label: 'Grain Size',
        control: 'slider',
        unit: 'px',
        min: 0.5,
        max: 8,
        step: 0.5,
        defaultValue: 1.5,
    },
    grainContrast: {
        type: 'number',
        label: 'Grain Contrast',
        control: 'slider',
        unit: '%',
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
    },
    fadeTop: {
        type: 'number',
        label: 'Opacity Top',
        control: 'slider',
        unit: '%',
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 0,
    },
    fadeBottom: {
        type: 'number',
        label: 'Opacity Bottom',
        control: 'slider',
        unit: '%',
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 100,
    },
    driftSpeed: {
        type: 'number',
        label: 'Drift Speed',
        control: 'slider',
        unit: '%',
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 25,
    },
    waveScale: {
        type: 'number',
        label: 'Wave Scale',
        control: 'slider',
        unit: '%',
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 35,
    },
    waveStrength: {
        type: 'number',
        label: 'Wave Strength',
        control: 'slider',
        unit: '%',
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 60,
    },
    waveSpeed: {
        type: 'number',
        label: 'Wave Speed',
        control: 'slider',
        unit: '%',
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 20,
    },
});

export const manifest = {
  "isAnimated": true,
  "name": "Drifting Grain",
  "usesMouse": false,
  "version": 2
}
