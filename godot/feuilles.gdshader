shader_type spatial;
render_mode cull_disabled, diffuse_lambert_wrap, specular_disabled;
uniform sampler2D carte : source_color, filter_linear_mipmap_anisotropic; uniform float seuil = 0.42;
varying vec3 n;
void vertex() { vec3 o = MODEL_MATRIX[3].xyz; float p = o.x + o.z; VERTEX.xz += vec2(sin(TIME * 1.1 + p + VERTEX.y * 6.0), cos(TIME * 0.9 + p + VERTEX.x * 9.0)) * 0.0055 * smoothstep(0.25, 1.0, VERTEX.y); n = (MODELVIEW_NORMAL_MATRIX * NORMAL); }
void fragment() { vec4 t = texture(carte, UV); ALBEDO = t.rgb * COLOR.rgb; ALPHA = t.a; ALPHA_SCISSOR_THRESHOLD = seuil; ALPHA_ANTIALIASING_EDGE = 0.3; ALPHA_TEXTURE_COORDINATE = UV * vec2(textureSize(carte, 0)); NORMAL = normalize(n); ROUGHNESS = 0.9; BACKLIGHT = t.rgb * COLOR.rgb * vec3(0.5, 0.55, 0.25); }
