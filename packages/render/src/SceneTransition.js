/* eslint-disable camelcase */
const twgl = require('twgl.js');

// Draw the captured RGB frame over the live stage, using the renderer's premultiplied blend mode.
// One texture per switch, no readPixels, DOM overlays, additional clocks or per-frame allocations of textures.
const kinds = ['fade', 'left', 'right', 'up', 'down', 'iris', 'curtain', 'blinds', 'diagonal',
    'diamond', 'zoom', 'dissolve', 'spin', 'pixels', 'black'];
const vertex = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
    v_uv = a_position + 0.5;
    gl_Position = vec4(a_position * 2.0, 0.0, 1.0);
}`;
const fragment = `
precision highp float;
varying vec2 v_uv;
uniform sampler2D u_frame;
uniform float u_progress, u_aspect, u_preview;
uniform int u_kind;
float edge(float coord, float p) {
    return smoothstep(p * 1.04 - 0.04, p * 1.04, coord);
}
void main() {
    float p = u_progress;
    vec2 uv = v_uv;
    vec2 d = uv - 0.5;
    vec2 aspect = vec2(u_aspect, 1.0);
    float a = 1.0;
    float light = 1.0;
    if (u_kind == 0) a = 1.0 - p;
    else if (u_kind == 1) uv.x += p;
    else if (u_kind == 2) uv.x -= p;
    else if (u_kind == 3) uv.y -= p;
    else if (u_kind == 4) uv.y += p;
    else if (u_kind == 5) a = edge(2.0 * length(d * aspect) / length(aspect), p);
    else if (u_kind == 6) uv.x -= sign(d.x) * p * 0.5;
    else if (u_kind == 7) a = edge(fract(uv.x * 12.0), p);
    else if (u_kind == 8) a = edge((uv.x + 1.0 - uv.y) * 0.5, p);
    else if (u_kind == 9) a = edge(abs(d.x) + abs(d.y), p);
    else if (u_kind == 10) { uv = d / (1.0 + 0.4 * p) + 0.5; a = 1.0 - p; }
    else if (u_kind == 11) {
        vec2 cell = floor(uv * 52.0 * aspect);
        float seed = fract(sin(dot(cell, vec2(12.9898,78.233))) * 43758.5453);
        a = edge(seed, p);
    }
    else if (u_kind == 12) {
        float r = p * 1.55;
        uv = mat2(cos(r), -sin(r), sin(r), cos(r)) * (d * aspect) / aspect / max(0.01, 1.0 - p) + 0.5;
        a = 1.0 - p * p;
    }
    else if (u_kind == 13) {
        vec2 grid = aspect * 400.0 / (1.0 + 32.0 * p);
        uv = mix(uv, (floor(uv * grid) + 0.5) / grid, smoothstep(0.0, 0.18, p));
        a = 1.0 - smoothstep(0.2, 1.0, p);
    }
    else if (u_kind == 14) { light = max(0.0, 1.0 - 2.0 * p); a = min(1.0, 2.0 - 2.0 * p); }
    if (u_kind == 6 && abs(d.x) < p * 0.5) a = 0.0;
    if (u_kind != 13 && (min(uv.x,uv.y) < 0.0 || max(uv.x,uv.y) > 1.0)) a = 0.0;
    vec3 rgb = texture2D(u_frame, uv).rgb;
    rgb = mix(rgb, rgb * 0.33 + vec3(0.04, 0.13, 0.23), u_preview);
    gl_FragColor = vec4(rgb * light * a, a);
}`;

class SceneTransition {
    constructor (gl) {
        this.gl = gl;
        this.shader = null;
        this.frame = null;
    }

    clear () {
        if (this.frame) this.gl.deleteTexture(this.frame);
        this.frame = null;
    }

    begin (renderer, config, preview) {
        const gl = this.gl;
        const kind = kinds.indexOf(config && config.kind);
        if (kind < 0 || gl.isContextLost() || !gl.drawingBufferWidth || !gl.drawingBufferHeight) {
            this.clear();
            return false;
        }
        if (!this.shader) this.shader = twgl.createProgramInfo(gl, [vertex, fragment]);
        if (!this.shader) return false;
        // The drawing buffer is not preserved. Redraw before copying, including any unfinished transition.
        const last = renderer._frameId;
        renderer.dirty = true;
        renderer.draw();
        this.clear();
        if (last === renderer._frameId) return false;
        renderer._doExitDrawRegion();
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        this.frame = gl.createTexture();
        if (!this.frame) return false;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.frame);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGB, 0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, 0);
        gl.bindTexture(gl.TEXTURE_2D, null);
        this.kind = kind;
        this.preview = preview;
        this.duration = Math.min(2000, Math.max(100, Number(config.ms) || 450));
        this.start = performance.now();
        renderer.dirty = true;
        return true;
    }

    draw (renderer) {
        const gl = this.gl;
        const t = Math.max(0, (performance.now() - this.start) / this.duration);
        if (t >= 1 || gl.isContextLost()) {
            this.clear();
            return;
        }
        renderer._doExitDrawRegion();
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(this.shader.program);
        twgl.setBuffersAndAttributes(gl, this.shader, renderer._bufferInfo);
        twgl.setUniforms(this.shader, {
            u_frame: this.frame, u_kind: this.kind, u_progress: t * t * (3 - 2 * t),
            u_aspect: gl.drawingBufferWidth / Math.max(1, gl.drawingBufferHeight), u_preview: this.preview ? 1 : 0
        });
        twgl.drawBufferInfo(gl, renderer._bufferInfo, gl.TRIANGLES);
        renderer.dirty = true;
    }
}

module.exports = SceneTransition;
