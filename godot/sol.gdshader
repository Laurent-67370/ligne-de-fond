shader_type spatial;
uniform sampler2D dessin : source_color, filter_linear_mipmap_anisotropic; uniform sampler2D grain : hint_normal, repeat_enable, filter_linear_mipmap_anisotropic; uniform sampler2D tache : repeat_enable, filter_linear_mipmap;
varying vec3 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
void fragment() {
	float t = texture(tache, w.xz * 0.045).r, u = texture(tache, w.xz * 0.31).r; vec3 c = texture(dessin, UV).rgb;
	c = mix(vec3(dot(c, vec3(0.3, 0.55, 0.15))), c, 0.97); ALBEDO = c * (0.8 + t * 0.2 + u * 0.12); ROUGHNESS = 0.82 + u * 0.18; SPECULAR = 0.3;
	NORMAL_MAP = mix(texture(grain, w.xz * 0.9).rgb, texture(grain, w.xz * 0.23).rgb, 0.4); NORMAL_MAP_DEPTH = 0.4;
}
