extends SceneTree
var game
var failed=0
func _initialize():
	call_deferred("run")

func touch(i,pos,pressed=true):
	var e=InputEventScreenTouch.new()
	e.index=i
	e.position=pos*game.hud.size/Vector2(1280,720)
	e.pressed=pressed
	game.hud._input(e)

func check(ok,label):
	print(label," ",ok)
	if not ok:failed+=1

func run():
	game=load("res://Arena.tscn").instantiate()
	root.add_child(game)
	await process_frame
	touch(0,Vector2(100,620))
	check(game.state=="play","deploy")
	touch(0,Vector2(160,565))
	var drag=InputEventScreenDrag.new()
	drag.index=0
	drag.position=Vector2(250,565)*game.hud.size/Vector2(1280,720)
	game.hud._input(drag)
	touch(1,Vector2(1155,567))
	check(game.hud.direction(1).x>.8 and game.hud.firing(1),"simultaneous move and fire")
	var p=game.roster[0]
	var start=p.p
	game.step(.05)
	check(p.p.x>start.x,"walk")
	touch(0,Vector2.ZERO,false)
	touch(1,Vector2.ZERO,false)
	check(not game.hud.firing(1) and game.hud.direction(1)==Vector2.ZERO,"touch release")
	touch(1,Vector2(977,618))
	check(p.drive,"transform")
	touch(2,Vector2(1190,36))
	check(game.state=="pause","pause")
	touch(2,Vector2(715,430))
	check(game.state=="menu","setup")
	game.free()
	print("failures ",failed)
	quit(failed)
