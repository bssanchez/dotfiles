#version 300 es
// TV vieja desintonizada, solo sobre Lain: el texto (x < 0.36) no se toca.
// Plantilla: scripts/lock-glitch.sh reemplaza la fuerza (0.5 leve, 1.0 fuerte) y la semilla.
precision highp float;
in vec2 v_texcoord;
uniform sampler2D tex;
uniform float time;
out vec4 fragColor;

const float P = STRENGTH;
const float EDGE = 0.40;

float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
}
vec3 pick(vec2 uv) {
    if (uv.x < EDGE || uv.x > 1.0) return vec3(0.0);
    return texture(tex, vec2(uv.x, fract(uv.y))).rgb;
}
void main() {
    vec2 uv = v_texcoord;
    vec3 orig = texture(tex, uv).rgb;
    float mask = smoothstep(0.36, 0.48, uv.x);
    if (mask <= 0.0) { fragColor = vec4(orig, 1.0); return; }

    float f = floor(time * 12.0) + SEED;   // 12 saltos por segundo
    float shift = 0.006 * P * sin(uv.y * 14.0 + f * 1.7);
    float torn = 0.0;
    for (int i = 0; i < 6; i++) {
        float k = float(i);
        if (k > 1.0 + 5.0 * P) break;
        float a = hash(vec2(f, k + 0.5)), h = 0.012 + 0.09 * P * hash(vec2(k + 3.1, f));
        if (uv.y > a && uv.y < a + h) {
            shift += (hash(vec2(f + 7.3, k)) - 0.5) * 0.13 * P;
            torn = 1.0;
        }
    }
    float roll = 0.0;
    if (P > 0.8 && hash(vec2(f, 91.7)) > 0.45) {
        roll = hash(vec2(f, 17.9)) * 0.7;
        shift += 0.10 * pow(uv.y * 2.0 - 1.0, 3.0);
    }
    float split = 0.002 + 0.007 * P;
    vec2 p = vec2(uv.x + shift, uv.y + roll);
    vec3 c = vec3(pick(p + vec2(split, 0.0)).r, pick(p).g, pick(p - vec2(split, 0.0)).b);

    vec2 cell = floor(uv * vec2(480.0, 540.0));
    float n = pow(hash(cell + f * 1.37), 3.0);
    c += n * (0.05 * P + 0.38 * P * torn) * vec3(0.85, 0.95, 1.1);
    float bar = (uv.y - hash(vec2(f, 5.5))) * 24.0;
    c += 0.07 * P * exp(-bar * bar);
    c *= 1.0 - 0.25 * P * hash(vec2(f, 33.3));
    fragColor = vec4(mix(orig, c, mask), 1.0);
}
