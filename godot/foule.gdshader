shader_type spatial;
render_mode cull_disabled, unshaded, shadows_disabled;
// The spectators of the game: photographs facing the camera, that follow the ball and clap.
uniform sampler2D carte : source_color, filter_linear_mipmap_anisotropic; uniform float joie = 0.0; uniform vec3 balle; uniform vec3 lumiere : source_color;
varying vec2 u; varying vec3 teinte; varying float h;
void vertex() {
	vec4 A = INSTANCE_CUSTOM; vec3 P = MODEL_MATRIX[3].xyz; float sd = A.y, s2 = fract(sd * 57.31), s3 = fract(sd * 91.7); vec2 F = -MODEL_MATRIX[2].xz, R = vec2(-F.y, F.x), D = normalize(CAMERA_POSITION_WORLD.xz - P.xz), b = balle.xz - P.xz;
	float an = atan(dot(D, R), dot(D, F)), mir = an < 0.0 ? -1.0 : 1.0, v = floor(clamp(abs(an) / 0.39 + 0.35 + s2 * 0.3, 0.0, 3.0));
	float ba = atan(dot(b, R), dot(b, F)) + (s3 - 0.5) * 0.24, pose = ba < -0.3 ? 0.0 : ba > 0.3 ? 2.0 : 1.0; if (mir < 0.0) pose = 2.0 - pose;
	float up = 0.0; if (0.13 + sd * 0.34 < joie && A.w > 0.5) pose = 3.0 + step(0.45, fract(TIME * (3.1 + s2 * 1.5) + s3));
	if (A.w > 0.5 && joie > 0.5 + s2 * 0.75) { pose = 5.0; up = abs(sin(TIME * (5.0 + s3 * 3.0) + sd * 9.0)) * 0.07 * joie; }
	float z = pose > 4.5 ? 1.5 : 1.0; vec2 rt = vec2(D.y, -D.x); vec2 q = vec2(mir * VERTEX.x + 0.5, VERTEX.y);
	vec3 p = P; p.xz += rt * VERTEX.x * 1.12 * z * A.z; p.y += (VERTEX.y * 1.44 - 0.02) * z * A.z + up;
	float n = A.x * 24.0 + pose * 4.0 + v; q = mix(vec2(0.006), vec2(0.994), q); u = vec2((mod(n, 18.0) + q.x) / 18.0, (floor(n / 18.0) + 1.0 - q.y) / 16.0); teinte = COLOR.rgb; h = VERTEX.y * z;
	if (distance(CAMERA_POSITION_WORLD, P) < 5.0) p = vec3(0.0, -50.0, 0.0);
	POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(p, 1.0);
}
void fragment() {
	vec4 t = texture(carte, u); vec2 e = max(fwidth(u), vec2(1.0 / 2016.0, 1.0 / 2304.0)); float hi = max(t.a, max(texture(carte, u + vec2(0.0, e.y)).a, max(texture(carte, u + vec2(e.x, 0.0)).a, texture(carte, u - vec2(e.x, 0.0)).a)));
	ALBEDO = mix(t.rgb, t.rgb * teinte * 1.35, 1.0 - smoothstep(0.68, 0.92, hi)) * lumiere * mix(0.5, 1.0, smoothstep(0.0, 0.5, h)); ALPHA = t.a; ALPHA_SCISSOR_THRESHOLD = 0.36;
}
