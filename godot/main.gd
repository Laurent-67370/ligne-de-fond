extends Node3D
# A limited trial: one court, two players, one rally recorded from the game and shown by Godot. Nothing here is played.
const VUES := ["Automatique", "Derrière le joueur", "Télévision", "Au filet", "Près du joueur", "En face"]
var d: Dictionary; var A: AnimationPlayer; var B: AnimationPlayer; var pa: Node3D; var pb: Node3D
var balle: MeshInstance3D; var cam := Camera3D.new(); var foule: ShaderMaterial; var env: Environment; var soleil := DirectionalLight3D.new(); var trace: ImmediateMesh
var vue := 0; var ici := -1; var t := 0.0; var fin := 0.0; var joie := 0.0; var lent := false; var haut := true; var pts: Array[Vector3] = []; var pos := Vector3.ZERO; var vise := Vector3.ZERO; var fov := 40.0
var info: Label; var bv: Button; var bg: Button; var bl: Button; var cumul := 0.0; var images := 0; var pires: Array[float] = []; var photo := ""; var attente := 0; var force := -1.0; var nu := false

func _ready() -> void:
	d = JSON.parse_string(FileAccess.get_file_as_string("res://scene.json"))
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--photo="): photo = a.substr(8)
		if a.begins_with("--temps="): force = float(a.substr(8))
		if a == "--nu": nu = true
		if a.begins_with("--vue="): vue = int(a.substr(6))
	_lumiere(); _decor(); _foule(); pa = _joueur("a"); pb = _joueur("b"); _balle(); _boutons(); add_child(cam); cam.near = .1; cam.far = 400; cam.current = true
	DisplayServer.screen_set_keep_on(true); _qualite(); _debut()

func _bruit(f: float, normal := false, force_ := 6.0) -> NoiseTexture2D:
	var n := FastNoiseLite.new(); n.frequency = f; n.fractal_octaves = 4; var x := NoiseTexture2D.new(); x.width = 512; x.height = 512; x.seamless = true; x.generate_mipmaps = true; x.as_normal_map = normal; x.bump_strength = force_; x.noise = n; return x

func _lumiere() -> void:
	env = Environment.new(); var s := Sky.new(); var m := ShaderMaterial.new(); m.shader = load("res://sky.gdshader"); m.set_shader_parameter("haut", Color("#3f6fae")); m.set_shader_parameter("milieu", Color("#9db8d0")); m.set_shader_parameter("bas", Color("#f4cf9d")); m.set_shader_parameter("bruit", _bruit(.012)); s.sky_material = m; s.process_mode = Sky.PROCESS_MODE_QUALITY
	env.background_mode = Environment.BG_SKY; env.sky = s; env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY; env.ambient_light_energy = .8; env.ambient_light_sky_contribution = .85; env.ambient_light_color = Color("#d8a27c"); env.tonemap_mode = Environment.TONE_MAPPER_ACES; env.tonemap_exposure = 1.0; env.tonemap_white = 6.0
	env.glow_enabled = true; env.glow_intensity = .35; env.glow_bloom = .04; env.glow_hdr_threshold = 1.1; env.fog_enabled = true; env.fog_light_color = Color("#e6cba5"); env.fog_density = .0009; env.fog_sky_affect = 0.0; env.fog_sun_scatter = .1; env.adjustment_enabled = true; env.adjustment_saturation = 1.05; env.adjustment_contrast = 1.04
	var w := WorldEnvironment.new(); w.environment = env; add_child(w)
	soleil.position = Vector3(-20, 13, 9); add_child(soleil); soleil.look_at(Vector3.ZERO); soleil.light_color = Color("#ffd2a0"); soleil.light_energy = 2.05; soleil.shadow_enabled = true; soleil.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS; soleil.directional_shadow_max_distance = 70; soleil.directional_shadow_split_1 = .16; soleil.directional_shadow_split_2 = .3; soleil.directional_shadow_split_3 = .55; soleil.shadow_blur = 1.1; soleil.shadow_bias = .04; soleil.shadow_normal_bias = 1.2; soleil.light_angular_distance = .5

func _decor() -> void:
	var g: Node3D = load("res://decor.glb").instantiate(); add_child(g); var liste: Array[MeshInstance3D] = []; for o in g.find_children("*", "MeshInstance3D", true, false): liste.append(o)
	for o in liste:
		if o.name == "sol":
			var m := ShaderMaterial.new(); m.shader = load("res://sol.gdshader"); m.set_shader_parameter("dessin", (o.mesh.surface_get_material(0) as BaseMaterial3D).albedo_texture); m.set_shader_parameter("grain", _bruit(.09, true)); m.set_shader_parameter("tache", _bruit(.02)); o.material_override = m; o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		elif d.inst.has(str(o.name)):
			var i: Dictionary = d.inst[str(o.name)]; var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_colors = i.c != null; mm.mesh = o.mesh; mm.instance_count = i.m.size() / 16
			for k in mm.instance_count:
				var e: Array = i.m.slice(k * 16, k * 16 + 16); mm.set_instance_transform(k, Transform3D(Vector3(e[0], e[1], e[2]), Vector3(e[4], e[5], e[6]), Vector3(e[8], e[9], e[10]), Vector3(e[12], e[13], e[14]))); if i.c != null: mm.set_instance_color(k, Color(i.c[k * 3], i.c[k * 3 + 1], i.c[k * 3 + 2]))
			var x := MultiMeshInstance3D.new(); x.multimesh = mm; add_child(x)
			if i.leaf:
				var m := ShaderMaterial.new(); m.shader = load("res://feuilles.gdshader"); m.set_shader_parameter("carte", (o.mesh.surface_get_material(0) as BaseMaterial3D).albedo_texture); x.material_override = m
			o.queue_free()

func _foule() -> void:
	var c: Array = d.crowd; var n: int = c[1].size() / 4; var q := ArrayMesh.new(); var a := []; a.resize(Mesh.ARRAY_MAX); a[Mesh.ARRAY_VERTEX] = PackedVector3Array([Vector3(-.5, 0, 0), Vector3(.5, 0, 0), Vector3(.5, 1, 0), Vector3(-.5, 1, 0)]); a[Mesh.ARRAY_INDEX] = PackedInt32Array([0, 1, 2, 0, 2, 3]); q.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
	var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_colors = true; mm.use_custom_data = true; mm.mesh = q; mm.instance_count = n
	for i in n:
		var f := Vector3(c[3][i * 2], 0, c[3][i * 2 + 1]); mm.set_instance_transform(i, Transform3D(Basis.looking_at(f), Vector3(c[0][i * 3], c[0][i * 3 + 1], c[0][i * 3 + 2]))); mm.set_instance_color(i, Color(c[2][i * 3], c[2][i * 3 + 1], c[2][i * 3 + 2])); mm.set_instance_custom_data(i, Color(c[1][i * 4], c[1][i * 4 + 1], c[1][i * 4 + 2], c[1][i * 4 + 3]))
	foule = ShaderMaterial.new(); foule.shader = load("res://foule.gdshader"); foule.set_shader_parameter("carte", load("res://foule.webp")); foule.set_shader_parameter("lumiere", Color("#ffe9cf")); var x := MultiMeshInstance3D.new(); x.multimesh = mm; x.material_override = foule; x.custom_aabb = AABB(Vector3(-60, 0, -60), Vector3(120, 20, 120)); add_child(x)

func _joueur(n: String) -> Node3D:
	var g: Node3D = load("res://joueur_%s.glb" % n).instantiate(); add_child(g); var p: AnimationPlayer = g.find_children("*", "AnimationPlayer", true, false)[0]; if n == "a": A = p
	else: B = p
	for o: MeshInstance3D in g.find_children("*", "MeshInstance3D", true, false):
		o.extra_cull_margin = 40; for i in o.mesh.get_surface_count():
			var m := o.mesh.surface_get_material(i) as BaseMaterial3D; if m == null: continue
			match str(m.resource_name):
				"peau": m.roughness = .52; m.metallic_specular = .45; m.rim_enabled = true; m.rim = .22; m.rim_tint = .7; m.backlight_enabled = true; m.backlight = Color(.2, .05, .03)
				"tissu": m.roughness = .85; m.normal_scale = 1.3; m.rim_enabled = true; m.rim = .25; m.rim_tint = .8
				"cheveux": m.alpha_antialiasing_mode = BaseMaterial3D.ALPHA_ANTIALIASING_ALPHA_TO_COVERAGE; m.alpha_antialiasing_edge = .3; m.roughness = .6; m.anisotropy_enabled = true; m.anisotropy = .6
				"yeux": m.roughness = .06; m.metallic_specular = .8
				"cadre": m.metallic = .45; m.roughness = .22
	return g

func _balle() -> void:
	balle = MeshInstance3D.new(); var s := SphereMesh.new(); s.radius = .0335; s.height = .067; s.radial_segments = 20; s.rings = 10; var m := StandardMaterial3D.new(); m.albedo_color = Color("#d8ee3a"); m.roughness = .95; m.rim_enabled = true; m.rim = .6; m.emission_enabled = true; m.emission = Color("#8fa31c"); m.emission_energy_multiplier = .35; s.material = m; balle.mesh = s; add_child(balle)
	trace = ImmediateMesh.new(); var x := MeshInstance3D.new(); x.mesh = trace; x.custom_aabb = AABB(Vector3(-30, 0, -30), Vector3(60, 20, 60)); x.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; var k := StandardMaterial3D.new(); k.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; k.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; k.vertex_color_use_as_albedo = true; k.cull_mode = BaseMaterial3D.CULL_DISABLED; x.material_override = k; add_child(x)

func _boutons() -> void:
	var c := CanvasLayer.new(); add_child(c); var h := HBoxContainer.new(); h.add_theme_constant_override("separation", 10); c.add_child(h); h.set_anchors_and_offsets_preset(Control.PRESET_TOP_RIGHT); h.grow_horizontal = Control.GROW_DIRECTION_BEGIN; h.offset_top = 12; h.offset_right = -28; h.offset_bottom = 60
	bv = _bouton(h, func(): vue = (vue + 1) % VUES.size(); ici = -1; _textes()); bg = _bouton(h, func(): haut = not haut; _qualite(); _textes()); bl = _bouton(h, func(): lent = not lent; _textes())
	info = Label.new(); c.add_child(info); info.position = Vector2(28, 14); info.add_theme_font_size_override("font_size", 16); info.add_theme_color_override("font_outline_color", Color(0, 0, 0, .75)); info.add_theme_constant_override("outline_size", 6); _textes(); c.visible = not nu
func _bouton(h: Control, f: Callable) -> Button:
	var b := Button.new(); b.custom_minimum_size = Vector2(150, 48); b.add_theme_font_size_override("font_size", 16); b.focus_mode = Control.FOCUS_NONE; b.pressed.connect(f); h.add_child(b); return b
func _textes() -> void:
	bv.text = "Vue : " + VUES[vue]; bg.text = "Graphismes : " + ("Beau" if haut else "Fluide"); bl.text = "Vitesse : " + ("Ralenti" if lent else "Normale")
func _qualite() -> void:
	var v := get_viewport(); v.msaa_3d = Viewport.MSAA_4X if haut else Viewport.MSAA_2X; v.scaling_3d_scale = 1.0 if haut else .7; env.glow_enabled = haut; soleil.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS if haut else DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS; RenderingServer.directional_shadow_atlas_set_size(4096 if haut else 2048, true); pires.clear()

func _debut() -> void:
	fin = 0; joie = 0; pts.clear(); ici = -1; for p: AnimationPlayer in [A, B]: p.play("echange")
	if force >= 0:
		for p: AnimationPlayer in [A, B]: p.seek(force, true)
func _ou(x: float) -> Vector3:
	var n: int = d.ball.size() / 3; var f := clampf(x * float(d.ips), 0, n - 1.001); var i := int(f); var k := f - i; return Vector3(d.ball[i * 3], d.ball[i * 3 + 1], d.ball[i * 3 + 2]).lerp(Vector3(d.ball[i * 3 + 3], d.ball[i * 3 + 4], d.ball[i * 3 + 5]), k)
func _corps(p: Node3D) -> Vector3: var j: Node3D = p.find_child("joueur_*", true, false); return (j if j else p).global_position

func _process(dt: float) -> void:
	var v := .25 if lent else 1.0; if photo != "": v = 0.0
	A.speed_scale = v; B.speed_scale = v; var L := A.get_animation("echange").length; t = A.current_animation_position if A.is_playing() else L
	if not A.is_playing() or t >= L - .02: fin += dt; if fin > 1.2: _debut()
	var b := _ou(t); balle.position = b; pts.push_front(b); if pts.size() > 12: pts.pop_back()
	joie = move_toward(joie, 1.0 if t > L - 1.0 else 0.0, dt * 1.5); foule.set_shader_parameter("joie", joie); foule.set_shader_parameter("balle", b); _camera(dt, b); _trainee(); _mesure(dt)
	if photo != "":
		attente += 1; if attente > 25: get_viewport().get_texture().get_image().save_png(photo); get_tree().quit()

func _camera(dt: float, b: Vector3) -> void:
	var a := _corps(pa); var c := _corps(pb); var v := vue; if v == 0: v = [1, 2, 4, 3, 5][int(t / 4.8) % 5]
	var p: Vector3; var q: Vector3; var f := 40.0
	match v:
		1: p = Vector3(a.x * .6, 3.1, clampf(a.z + 4.8, 14.5, 18.6)); q = Vector3(a.x * .4, 0, 3.0); f = 50
		2: p = Vector3(0, 9.6, 27.5); q = Vector3(a.x * .1, 0, .9); f = 31
		3: p = Vector3(6.6, 1.55, .9); q = Vector3(b.x * .5, 1.0, clampf(b.z, -9, 9)); f = 46
		4: p = a + Vector3(2.3 if a.x < 1.5 else -2.3, 1.45, -2.6); q = a + Vector3(0, 1.05, 0); f = 44
		5: p = Vector3(c.x * .6, 2.3, clampf(c.z - 4.4, -17.6, -14.5)); q = Vector3(c.x * .35, .8, 0); f = 46
	var s := 1.0 if ici != v else 1.0 - exp(-dt * 5.0); ici = v; pos = pos.lerp(p, s); vise = vise.lerp(q, s); fov = f; cam.fov = f; cam.look_at_from_position(pos, vise)

func _trainee() -> void:
	trace.clear_surfaces(); if pts.size() < 3 or lent: return
	trace.surface_begin(Mesh.PRIMITIVE_TRIANGLE_STRIP); for i in pts.size():
		var k := 1.0 - float(i) / pts.size(); var o := (cam.global_position - pts[i]).cross(pts[maxi(i - 1, 0)] - pts[mini(i + 1, pts.size() - 1)]).normalized() * .03 * k; trace.surface_set_color(Color(.9, 1, .45, .4 * k * k)); trace.surface_add_vertex(pts[i] + o); trace.surface_set_color(Color(.9, 1, .45, .4 * k * k)); trace.surface_add_vertex(pts[i] - o)
	trace.surface_end()

func _mesure(dt: float) -> void:
	images += 1; cumul += dt; pires.append(dt); if pires.size() > 600: pires.pop_front()
	if cumul >= .5:
		var p := pires.duplicate(); p.sort(); info.text = "Essai Godot · %d images par seconde\nPassages les plus lents : %d\n%s" % [roundi(images / cumul), roundi(1.0 / p[int(p.size() * .98)]), RenderingServer.get_video_adapter_name()]; images = 0; cumul = 0
