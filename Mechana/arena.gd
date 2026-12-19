extends Node3D
const City=preload("res://city.gd")
const HUD=preload("res://hud.gd")
const TITAN=preload("res://Titan.glb")
const MODES=["CONTROL","ROYALE","SKIRMISH"]
const FRAMES=["VANGUARD","BASTION","STRIDER"]
const SIZES=[1,3,5]
const LIMITS=[40,80,120]
const TIMES=[90,180,300]
const TEAM=[Color("43eeff"),Color("ff536b")]
const LOOT=[Color("4bffad"),Color("ffbd4f"),Color("bd94ff")]
const LOOT_NAME=["Repair","Overdrive","Barrier"]
var cfg=JSON.parse_string(FileAccess.get_file_as_string("res://rules.json"))
var city=City.new()
var hud=HUD.new()
var cam=Camera3D.new()
var world=Node3D.new()
var roster=[]
var sites=[]
var items=[]
var beams=[]
var storm
var options=[1,0,0,1,1,0]
var score=[0,0]
var mode=0
var size_team=3
var state="menu"
var clock=0.
var radius=36.
var result=""
var overview=false
var demo=false
var testing=false
var tick=0.
var feed=""
var feed_time=0.
var shot_count=0
var taken=0
var fx
var sound=AudioStreamGenerator.new()
var tone=0.
var hz=0.
var phase=0.
func _ready():
	add_child(city)
	city.build()
	city.markings()
	if not OS.get_cmdline_user_args().has("--raw-map"):city.batch()
	add_child(world)
	add_child(cam)
	cam.projection=Camera3D.PROJECTION_ORTHOGONAL
	cam.current=true
	var sun=DirectionalLight3D.new()
	add_child(sun)
	sun.rotation_degrees=Vector3(-56,-34,0)
	sun.light_energy=1.35
	var env=Environment.new()
	env.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color=Color("cedfff")
	env.ambient_light_energy=.84
	env.background_mode=Environment.BG_COLOR
	env.background_color=Color("101e32")
	cam.environment=env
	var layer=CanvasLayer.new()
	add_child(layer)
	layer.add_child(hud)
	hud.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	hud.g=self
	sound.mix_rate=22050
	sound.buffer_length=.1
	fx=AudioStreamPlayer.new()
	add_child(fx)
	fx.stream=sound
	if DisplayServer.get_name()!="headless":fx.play()
	setup()
	state="menu"
	camera_update()

func beep(freq):
	hz=freq
	tone=.085

func audio():
	if not fx.playing or state!="play":return
	var play=fx.get_stream_playback()
	for i in play.get_frames_available():
		if tone>0:
			phase+=hz*tone/.085/22050.
			tone-=1./22050
			play.push_frame(Vector2.ONE*sin(phase*TAU)*tone)
		else:play.push_frame(Vector2.ZERO)

func v3(p,h=0.):
	return Vector3(p.x,h,p.y)

func setup():
	for child in world.get_children():child.free()
	roster.clear()
	items.clear()
	sites.clear()
	beams.clear()
	score=[0,0]
	clock=0.
	tick=0.
	shot_count=0
	taken=0
	feed_time=0
	radius=36.
	mode=options[1]
	size_team=SIZES[options[0]]
	overview=options[5]==1 or demo
	state="play"
	hud.reset()
	for pos in cfg.sectors:
		var p=Vector2(pos[0],pos[1])
		var r=city.ring(v3(p,.09),cfg.capture_radius,Color.WHITE,.105,world)
		r.visible=mode==0
		sites.append({"p":p,"team":-1,"progress":0.,"ring":r,"contested":false})
	storm=city.ring(Vector3.UP*.20,1.,City.GOLD,.009,world)
	storm.visible=mode==1
	storm.scale=Vector3.ONE*radius
	var j=0
	for p in [Vector2(-14,0),Vector2(14,0),Vector2(0,-9),Vector2(0,9),Vector2(-22,7),Vector2(22,-7),Vector2(-6,2),Vector2(6,-2),Vector2(-17,-13),Vector2(17,13)]:
		var kind=[0,0,1,1,2,2,2,2,0,0][j]
		var n=city.box(v3(p,.78),Vector3.ONE*.94,LOOT[kind],true,world)
		n.rotation.z=PI*.25
		city.ring(v3(p,.1),1.,LOOT[kind],.06,world)
		items.append({"p":p,"node":n,"kind":kind,"cd":0.})
		j+=1
	for t in 2:
		for i in size_team:
			var pilot=0 if i!=0 or demo or (t==1 and options[5]==0) else t+1
			var frame=options[2] if pilot==1 else (i+t)%3
			var n=Node3D.new()
			world.add_child(n)
			var model=TITAN.instantiate()
			n.add_child(model)
			model.scale=Vector3.ONE*[2.85,3.22,2.57][frame]
			var hull=model.get_node("Turntable/TitanPart00")
			for flank in [-1,1]:
				var plate=city.box(Vector3(flank*.202,.795,.03),Vector3(.105,.07,.165),TEAM[t],true,hull)
				plate.rotation.z=-flank*.3
				if frame==1:city.box(Vector3(flank*.22,.83,-.10),Vector3(.084,.092,.37),Color("516683"),false,hull)
				if frame==2:
					var fin=city.box(Vector3(flank*.236,.788,-.12),Vector3(.039,.26,.12),TEAM[t],true,hull)
					fin.rotation.z=-flank*.56
			var anim=model.get_node("AnimationPlayer")
			anim.play("Titan_30s")
			anim.pause()
			city.ring(Vector3.UP*.095,1.27,TEAM[t],.11 if pilot else .055,n)
			var guard=city.ring(Vector3.UP*.75,1.55,LOOT[2],.06,n)
			guard.visible=false
			var home=Vector2(-27 if t==0 else 27,(i-(size_team-1)*.5)*4)
			var hp=[135,175,108][frame]
			var m={"team":t,"pilot":pilot,"id":i,"frame":frame,"p":home,"home":home,"node":n,"anim":anim,"guard":guard,"hp":float(hp),"maxhp":float(hp),"xp":0.,"level":1,"kills":0,"dead":0.,"cd":0.,"dash":0.,"burst":0.,"jump":0.,"form":0.,"drive":false,"shield":0.,"power":0.,"pulse":0.,"ward":1.,"face":Vector2.RIGHT if not t else Vector2.LEFT,"goal":home,"think":0.,"stride":0.,"moving":false,"bag":[0,0,0],"ranked":0}
			roster.append(m)
			pose(m,0.)
	camera_update()

func start(sim=false):
	demo=sim
	setup()
	beep(550)

func camera_update():
	var aspect=get_viewport().get_visible_rect().size.aspect()
	var center=Vector3.ZERO
	if state=="menu" or overview:
		cam.size=max(44.,66./aspect)
		if state=="menu":center.x=-6
	else:
		var p=roster[0].p
		center=v3(Vector2(clamp(p.x,-18,18),clamp(p.y,-12,12)))
		cam.size=max(24.,35./aspect)
	cam.position=center+Vector3(0,39,24)
	cam.look_at(center)

func gain(m,x):
	m.xp+=x
	var level=min(6,1+int(m.xp/cfg.xp_per_level))
	if level>m.level:
		m.level=level
		m.maxhp+=14
		m.hp=min(m.maxhp,m.hp+35)
		if m.pilot==1:
			notify("LEVEL %d   /   %s"%[level,"Pulse unlocked" if level==2 else "+14 armor   +12% power"])
			beep(950)

func notify(msg):
	feed=msg
	feed_time=1.7

func hurt(m,amount,attacker=null):
	if m.dead>0 or (attacker!=null and (m.ward>0 or m.jump>.18)):return
	m.hp-=amount*(.46 if m.shield>0 else 1.)
	if m.hp>0:return
	m.hp=0.
	m.dead=9999. if mode==1 else cfg.respawn_seconds
	m.node.hide()
	if attacker!=null:
		attacker.kills+=1
		gain(attacker,45)
		if mode!=1:score[attacker.team]+=int(cfg.kill_points)
		if attacker.pilot==1:notify("Elimination   +45 XP")
	if m.pilot==1:beep(105)

func target(m,limit):
	var best=null
	for e in roster:
		if e.team==m.team or e.dead>0:continue
		var d=m.p.distance_to(e.p)
		if d<limit and city.clear(m.p,e.p):
			best=e
			limit=d
	return best

func shoot(m,e):
	m.cd=.32 if m.frame!=1 else .44
	shot_count+=1
	var a=v3(m.p,1.38)
	var b=v3(e.p,1.38)
	if a.distance_to(b)>.01 and not testing:
		var ray=city.box((a+b)*.5,Vector3(.15,.15,a.distance_to(b)),TEAM[m.team],true,world)
		ray.look_at(b,Vector3.UP)
		beams.append([ray,.096])
	hurt(e,[15,19,13][m.frame]*(.48 if mode==1 else 1.)*(1+.12*(m.level-1))*(1.55 if m.power>0 else 1.),m)
	gain(m,2)
	if m.pilot:beep(365)

func ability(m,what):
	if m.dead>0:return
	match what:
		"shift":
			m.drive=not m.drive
			if m.pilot:beep(680 if m.drive else 250)
		"dash":
			if m.dash<=0:
				m.dash=2.8
				m.burst=.19
		"jump":
			if m.jump<=0 and m.form<.05:m.jump=.86
		"pulse":
			if m.level>=2 and m.pulse<=0:
				m.pulse=8.
				m.shield=3.
				for e in roster:
					if e.team!=m.team and e.p.distance_to(m.p)<8 and city.clear(m.p,e.p):hurt(e,34,m)
				if not testing:
					var ring=city.ring(v3(m.p,.32),7.9,TEAM[m.team],.15,world)
					beams.append([ring,.26])
				if m.pilot:beep(180)

func think(m,e):
	var dest=Vector2.ZERO
	if mode==0:
		var site=sites[(m.id+1)%sites.size()]
		if size_team==1:
			for s in sites:
				if s.team!=m.team and (site.team==m.team or s.p.distance_to(m.p)<site.p.distance_to(m.p)):site=s
		dest=site.p
	else:
		var best=999.
		for a in roster:
			if a.team!=m.team and a.dead<=0 and m.p.distance_to(a.p)<best:
				dest=a.p
				best=m.p.distance_to(a.p)
	if e!=null and m.p.distance_to(e.p)<10 and (mode!=0 or dest.distance_to(m.p)<6):
		dest=m.p if m.p.distance_to(e.p)<6 else e.p
	if m.hp<m.maxhp*.5:
		for it in items:
			if it.kind==0 and it.cd<=0 and m.p.distance_to(it.p)<9:dest=it.p
	if mode==1:
		dest=dest.limit_length(max(0,radius-3))
	m.drive=e==null and m.p.distance_to(dest)>8
	m.goal=city.waypoint(m.p,dest) if m.p.distance_to(dest)>1.2 else dest
	if e!=null and m.p.distance_to(e.p)<7:ability(m,"pulse")
	m.think=.16

func move_unit(m,dir,dt):
	var speed=[6.8,5.6,8.1][m.frame]*(1+.76*m.form)
	if m.burst>0:
		speed=23.
		if dir.is_zero_approx():dir=m.face
	var delta=dir.limit_length()*speed*dt
	var old=m.p
	for axis in 2:
		var p=m.p
		p[axis]+=delta[axis]
		if abs(p.x)<=29 and abs(p.y)<=17 and not city.blocked(p):m.p=p
	m.moving=old.distance_to(m.p)>.0001
	if m.moving:
		m.face=dir.normalized()
		m.stride+=dt

func pose(m,dt):
	m.node.position=v3(m.p)
	m.node.rotation.y=atan2(m.face.x,m.face.y)
	m.guard.visible=m.shield>0 or m.ward>0
	var clip=1.56
	if m.form>0.:clip=1.36*(1-m.form)
	elif m.jump>0:clip=14.16+(1-m.jump/.86)*1.32
	elif m.burst>0:clip=25.55+(.19-m.burst)*2.4
	elif m.moving:clip=7.72+fmod(m.stride,.47619)
	m.anim.seek(clip,true)

func unit(m,dt):
	if m.dead>0:
		m.dead=max(0,m.dead-dt)
		if m.dead==0:
			m.p=m.home
			m.hp=m.maxhp
			m.node.show()
			m.ward=2.
			m.drive=false
			m.form=0.
			m.think=0.
			m.power=0.
			m.shield=0.
		return
	for key in ["ward","cd","dash","burst","jump","shield","power","pulse","think"]:
		m[key]=max(0.,m[key]-dt)
	if mode==1 and m.p.length()>radius:
		hurt(m,dt*cfg.storm_damage)
		if m.dead>0:return
	var e=target(m,13.5)
	var fire=true
	if m.pilot==0:
		if m.think<=0:think(m,e)
		var dir=m.p.direction_to(m.goal) if m.p.distance_to(m.goal)>.27 else Vector2.ZERO
		move_unit(m,dir,dt)
	else:
		move_unit(m,hud.direction(m.pilot),dt)
		fire=hud.firing(m.pilot)
	m.form=move_toward(m.form,1. if m.drive else 0.,dt*1.8)
	if e!=null and fire and m.form==0 and not m.drive and m.jump<.2:
		m.face=m.p.direction_to(e.p)
		if m.cd<=0:shoot(m,e)
	for it in items:
		if it.cd<=0 and m.p.distance_to(it.p)<1.64:
			it.cd=cfg.loot_seconds
			it.node.hide()
			m.bag[it.kind]+=1
			taken+=1
			gain(m,15)
			match it.kind:
				0:m.hp=min(m.maxhp,m.hp+55)
				1:m.power=8.
				2:m.shield=7.
			if m.pilot==1:
				notify(LOOT_NAME[it.kind]+"   +15 XP")
				beep(1120)
	if not testing:pose(m,dt)

func sectors(dt,award):
	for site in sites:
		var teams=[0,0]
		for m in roster:
			if m.dead<=0 and m.p.distance_to(site.p)<cfg.capture_radius:teams[m.team]+=1
		site.contested=teams[0]>0 and teams[1]>0
		if site.contested:continue
		var t=0 if teams[0]>0 else 1
		if teams[t]>0:
			var dest=1. if t==0 else -1.
			site.progress=move_toward(site.progress,dest,dt/cfg.capture_seconds)
			if site.team!=t and site.progress==dest:
				site.team=t
				site.ring.material_override=city.mat(TEAM[t],true)
				for m in roster:
					if m.dead<=0 and m.team==t and m.p.distance_to(site.p)<cfg.capture_radius:gain(m,32)
			elif site.team==1-t and site.progress*dest>=0:
				site.team=-1
				site.ring.material_override=city.mat(Color.WHITE,true)
		if award and site.team>=0:
			score[site.team]+=int(cfg.hold_points_per_second)
			for m in roster:
				if m.dead<=0 and m.team==site.team and m.p.distance_to(site.p)<cfg.capture_radius:gain(m,4)

func step(dt):
	clock+=dt
	tick+=dt
	feed_time-=dt
	if mode==1:
		radius=lerp(30.,1.6,clamp((clock-cfg.storm_delay)/cfg.storm_close_seconds,0.,1.))
		storm.scale=Vector3.ONE*radius
	for it in items:
		it.cd=max(0.,it.cd-dt)
		if it.cd==0:
			it.node.show()
			it.node.rotate_y(dt*2)
			it.node.position.y=.8+.18*sin(clock*3)
	for b in beams.duplicate():
		b[1]-=dt
		if b[1]<=0:
			b[0].queue_free()
			beams.erase(b)
	var start_at=int(clock*30)%roster.size()
	for i in roster.size():unit(roster[(start_at+i)%roster.size()],dt)
	separate()
	if mode==0:sectors(dt,tick>=1)
	if tick>=1:tick-=1
	if mode==1:
		score=[0,0]
		for m in roster:
			if m.dead<=0:score[m.team]+=1
	if clock>=TIMES[options[4]] or (mode==1 and score.min()==0) or (mode!=1 and score.max()>=LIMITS[options[3]]):
		result="DRAW" if score[0]==score[1] else ("AZURE WINS" if score[0]>score[1] else "EMBER WINS")
		state="end"
		hud.reset()

func _process(dt):
	if testing:return
	audio()
	if state=="play":step(min(dt,.05))
	camera_update()
	hud.queue_redraw()

func separate():
	for i in roster.size():
		var a=roster[i]
		if a.dead>0:continue
		for j in range(i+1,roster.size()):
			var b=roster[j]
			if b.dead>0:continue
			var d=a.p-b.p
			if d.length()>=2.1:continue
			var push=(d.normalized() if d.length()>.001 else Vector2.UP)*(.5*(2.1-d.length()))
			for unit_data in [a,b]:
				var next=unit_data.p+(push if unit_data==a else -push)
				if abs(next.x)<=29 and abs(next.y)<=17 and not city.blocked(next):
					unit_data.p=next
					unit_data.node.position=v3(next)

func _exit_tree():
	if is_instance_valid(fx):
		fx.stop()
		fx.stream=null
