extends SceneTree
var g
var failures=0
func check(condition,msg):
	if not condition:
		print("FAIL ",msg)
		failures+=1

func _initialize():
	call_deferred("run")
func run():
	g=load("res://Arena.tscn").instantiate()
	root.add_child(g)
	g.testing=true
	g.hud.press(0,Vector2(70,600))
	check(g.state=="play","deploy")
	var p=g.roster[0]
	g.ability(p,"shift")
	for i in 20:g.step(.05)
	check(p.form==1,"vehicle mode")
	g.ability(p,"shift")
	p.p=g.items[0].p
	p.hp=20
	g.step(.05)
	check(p.bag[0]==1 and p.hp>20,"repair")
	g.gain(p,65)
	g.ability(p,"pulse")
	check(p.level>=2 and p.shield>0,"pulse")
	p.p=g.sites[0].p
	g.sectors(3,true)
	check(g.sites[0].team==0 and g.score[0]>0,"capture")
	var e=g.roster[g.size_team]
	e.p=p.p
	var original=g.score[0]
	g.sectors(3,true)
	check(g.score[0]==original,"contest")
	p.p=p.home
	g.sectors(3,false)
	g.sectors(3,true)
	check(g.sites[0].team==1,"recapture")
	check(not g.city.clear(Vector2(5,8),Vector2(13,8)),"cover")
	g.options[5]=1
	g.start(false)
	check(g.roster[g.size_team].pilot==2,"second player")
	g.options[5]=0
	g.options[1]=1
	g.start(false)
	g.clock=70
	var exposed=g.roster[0]
	var hp=exposed.hp
	g.step(.05)
	check(exposed.hp<hp and g.radius<2,"storm damage")
	g.hurt(exposed,999)
	g.step(.05)
	check(exposed.dead>1000 and not exposed.node.visible,"no royale respawn")
	for size_i in 3:
		for mode in 3:
			g.options=[size_i,mode,0,0,1,0]
			g.start(true)
			for i in 3700:
				g.step(.05)
				if g.state=="end":break
			print("team ",g.size_team," mode ",mode," ",g.result," ",g.score," shots ",g.shot_count," loot ",g.taken," seconds ",int(g.clock))
			check(g.state=="end" and g.shot_count>0,"sim")
			for a in g.roster:check(not g.city.blocked(a.p),"collision")
	print("failures ",failures)
	g.free()
	quit(failures)
