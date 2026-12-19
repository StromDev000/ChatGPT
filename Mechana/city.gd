extends Node3D

const AQUA = Color("52efff")
const GOLD = Color("ffae48")
const RED = Color("ff4d65")
var mats = {}
var blocks: Array[Rect2] = []
var nav = AStarGrid2D.new()
var rng = RandomNumberGenerator.new()

func mat(col:Color, glow=false):
	var key = str(col)+str(glow)
	if not mats.has(key):
		var m = StandardMaterial3D.new()
		m.albedo_color=col
		m.roughness=0.64
		if glow: m.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
		mats[key]=m
	return mats[key]

func box(p,s,c,bright=false,parent=self):
	var node=MeshInstance3D.new()
	var shape=BoxMesh.new()
	shape.size=s
	node.mesh=shape
	node.material_override=mat(c,bright)
	parent.add_child(node)
	node.position=p
	return node

func disc(p,r,h,c,parent=self):
	var b=MeshInstance3D.new()
	var m=CylinderMesh.new()
	m.top_radius=r
	m.bottom_radius=r
	m.height=h
	m.radial_segments=48
	b.mesh=m
	b.material_override=mat(c)
	parent.add_child(b)
	b.position=p
	return b

func ring(p,r,c,w=.10,parent=self):
	var b=MeshInstance3D.new()
	var m=TorusMesh.new()
	m.inner_radius=r-w
	m.outer_radius=r+w
	m.rings=64
	m.ring_segments=6
	b.mesh=m
	b.material_override=mat(c,true)
	parent.add_child(b)
	b.position=p
	return b

func build():
	rng.seed=821
	box(Vector3(0,-.22,0),Vector3(61,.4,37),Color("263449"))
	for i in range(-29,30,3):
		for z in [-14,0,14]:
			box(Vector3(i,0,z),Vector3(1.45,.014,.1),Color("9bafb9"))
	for s in [-1,1]:
		for z in [-17.4,17.4]:
			box(Vector3(s*15,.04,z),Vector3(30,.06,.13),GOLD,true)
		box(Vector3(s*30,.18,0),Vector3(.16,.36,36),AQUA if s<0 else RED,true)
		for i in range(-2,3):
			box(Vector3(s*25,.01,i*7),Vector3(.12,.02,4),Color("829db4"))
		for d in [-1,1]:
			tower(s*9,d*8,5.6,6,3.1)
			tower(s*20,d*2.9,4.1,2.5,1.5)
			tower(s*3.4,d*14.5,4,2,1.1)
			tower(s*14.6,d*14.9,3,2,1.2)
			tower(s*24,d*11,2.6,4,2.4)
		for i in range(-3,4):
			tower(s*35,i*6,5,5,rng.randf_range(3,12),false)
	for i in range(-5,6):
		tower(i*6,-22,5,5,rng.randf_range(5,15),false)
		tower(i*6,24,5,5,1.3,false)
	nav.region=Rect2i(-29,-17,59,35)
	nav.diagonal_mode=AStarGrid2D.DIAGONAL_MODE_ONLY_IF_NO_OBSTACLES
	nav.update()
	for x in range(-29,30):
		for y in range(-17,18):
			nav.set_point_solid(Vector2i(x,y),blocked(Vector2(x,y),1.03))

func tower(x,z,w,d,h,solid=true):
	if solid: blocks.append(Rect2(x-w/2.,z-d/2.,w,d))
	var c=AQUA if x<0 else RED
	var p=Vector3(x,0,z)
	box(p+Vector3.UP*h/2,Vector3(w,h,d),Color("394e67"))
	box(p+Vector3.UP*h,Vector3(w+.16,.20,d+.16),Color("607891"))
	box(p+Vector3.UP*(h+.15),Vector3(w-.45,.13,d-.45),Color("203049"))
	box(p+Vector3(w*.2,h+.34,0),Vector3(w*.28,.34,d*.52),Color("495d76"))
	for j in range(1,int(h)+1,2):
		box(p+Vector3(0,j-.3,d*.5+.018),Vector3(w*.86,.21,.05),c*.82,true)
	box(p+Vector3(-w*.36,h+.24,0),Vector3(.14,.04,d*.75),GOLD,true)

func blocked(p:Vector2,r=.72):
	for rect in blocks:
		if rect.grow(r).has_point(p):return true
	return false

func clear(a:Vector2,b:Vector2):
	var delta=b-a
	for rect in blocks:
		var t0=0.
		var t1=1.
		for axis in 2:
			if abs(delta[axis])<.0001:
				if a[axis]<rect.position[axis] or a[axis]>rect.end[axis]:t0=2.
			else:
				var t=(rect.position[axis]-a[axis])/delta[axis]
				var u=(rect.end[axis]-a[axis])/delta[axis]
				t0=max(t0,min(t,u))
				t1=min(t1,max(t,u))
		if t0<=t1:return false
	return true

func waypoint(p,goal):
	var start=Vector2i(p.round())
	var end=Vector2i(goal.round())
	for a in [start,end]:
		if nav.is_point_solid(a):
			for off in [Vector2i.LEFT,Vector2i.RIGHT,Vector2i.UP,Vector2i.DOWN]:
				if nav.is_in_boundsv(a+off) and not nav.is_point_solid(a+off):
					if a==start:start+=off
					else:end+=off
					break
	var path=nav.get_id_path(start,end,true)
	return Vector2(path[1]) if path.size()>1 else goal

func markings():
	for s in [-1,1]:
		var c=AQUA if s<0 else RED
		for d in [-1,1]:
			for i in 4:
				var bar=box(Vector3(s*(26.3+i*.65),.02,d*14.6),Vector3(.28,.03,2.4),c,true)
				bar.rotation.y=.4*s*d
			for j in 3:
				box(Vector3(s*(9+j*.85),.02,d*3.5),Vector3(.45,.025,1.55),Color("697c8c"))
			for j in 2:
				box(Vector3(s*9,.04,d*(4.74+j*6.5)),Vector3(6,.06,.10),GOLD,true)
			for i in 2:
				var p=Vector3(s*(12+i*7),0,d*17.65)
				box(p+Vector3.UP*1.62,Vector3(.12,3.25,.12),Color("283d55"))
				box(p+Vector3.UP*3.3,Vector3(1.22,.10,.17),c,true)
			for k in 4:
				var angle=k*PI*.5
				var a=box(Vector3(s*18+cos(angle)*3.84,.03,d*8+sin(angle)*3.84),Vector3(.12,.04,1.22),Color("92abba"))
				a.rotation.y=-angle
		for j in 3:
			for k in [-1,1]:
				var a=box(Vector3(s*(9+j*1.12),.03,k*.61),Vector3(.21,.02,1.4),c,true)
				a.rotation.y=.52*k*s

func batch():
	var grouped={}
	for n in get_children():
		if n is MeshInstance3D and n.mesh is BoxMesh:
			if not grouped.has(n.material_override):grouped[n.material_override]=[]
			grouped[n.material_override].append(n)
	for material in grouped:
		var parts=grouped[material]
		var group=MultiMeshInstance3D.new()
		var data=MultiMesh.new()
		data.transform_format=MultiMesh.TRANSFORM_3D
		data.mesh=BoxMesh.new()
		data.instance_count=parts.size()
		for i in parts.size():
			var n=parts[i]
			data.set_instance_transform(i,n.transform.scaled_local(n.mesh.size))
			n.free()
		group.multimesh=data
		group.material_override=material
		add_child(group)
