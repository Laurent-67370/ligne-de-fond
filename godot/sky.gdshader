shader_type sky;
uniform vec3 haut : source_color; uniform vec3 milieu : source_color; uniform vec3 bas : source_color; uniform sampler2D bruit : repeat_enable, filter_linear_mipmap;
void sky() {
	vec3 v = EYEDIR; float y = max(v.y, 0.0);
	vec3 k = mix(bas, milieu, smoothstep(0.0, 0.22, y)); k = mix(k, haut, smoothstep(0.15, 0.8, y));
	vec2 p = v.xz / (y + 0.14) * 0.09; float q = texture(bruit, p).r * 0.62 + texture(bruit, p * 2.7 + 0.3).r * 0.38, l = texture(bruit, p + LIGHT0_DIRECTION.xz * 0.012).r * 0.62 + 0.19;
	float c = smoothstep(0.5, 0.78, q) * smoothstep(0.03, 0.25, y); k = mix(k, mix(vec3(0.72, 0.7, 0.72), vec3(1.25, 1.12, 0.98), clamp(0.6 + (q - l) * 3.0, 0.0, 1.0)), c * 0.8);
	float d = max(dot(v, LIGHT0_DIRECTION), 0.0); k += vec3(1.0, 0.8, 0.5) * (pow(d, 700.0) * 9.0 + pow(d, 9.0) * 0.16);
	COLOR = v.y < 0.0 ? bas * 0.55 : k;
}
