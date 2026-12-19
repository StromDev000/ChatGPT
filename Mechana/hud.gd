extends Control
var g
var held={}
var stick=Vector2.ZERO
var anchor=Vector2(146,570)
var actions={"fire":Vector2(1155,567),"shift":Vector2(977,618),"dash":Vector2(1020,489),"pulse":Vector2(1155,416),"jump":Vector2(871,548)}
const INK=Color("091626ed")
const PALE=Color("b7cee3")
const WHITE=Color("f0faff")
const BLUE=Color("46ebff")
const GOLD=Color("ffbf62")
const RED=Color("ff5266")
const FIELDS=["Squad size","Objective","Your frame","Score limit","Time limit","Players"]
const VALUES=[["1 vs 1","3 vs 3","5 vs 5"],["CONTROL","ROYALE","SKIRMISH"],["Vanguard","Bastion","Strider"],["40","80","120"],["90 s","180 s","300 s"],["Solo + bots","Local PvP"]]
const DESC=["Hold sectors for points. Contested sectors stop scoring.","Last team standing. Stay inside the amber circle.","Eliminate rivals to score. Defeated units return."]
const NAMES=["A","B","C"]
func reset():
	held.clear()
	stick=Vector2.ZERO
	anchor=Vector2(146,570)

func proj(p):
	return g.cam.unproject_position(p)*Vector2(1280,720)/size

func text(x,y,s,n=20,c=WHITE,center=false):
	var font=ThemeDB.fallback_font
	var start=x-font.get_string_size(str(s),HORIZONTAL_ALIGNMENT_LEFT,-1,n).x*.5 if center else x
	draw_string_outline(font,Vector2(start,y),str(s),HORIZONTAL_ALIGNMENT_LEFT,-1,n,3,Color("071320a0"))
	draw_string(font,Vector2(start,y),str(s),HORIZONTAL_ALIGNMENT_LEFT,-1,n,c)

func panel(x,y,w,h,c=INK):
	draw_rect(Rect2(x,y,w,h),c)

func _draw():
	if g==null:return
	draw_set_transform(Vector2.ZERO,0,size/Vector2(1280,720))
	if g.state=="menu":
		panel(0,0,590,720,Color("071323f8"))
		panel(0,0,7,720,BLUE)
		text(42,52,"MECHANA    /    DISTRICT  07",19,BLUE)
		text(39,114,"CROSSFIRE",54)
		text(42,148,"MATCH SETUP",16,PALE)
		for i in 6:
			var y=164+i*54
			panel(40,y,507,48,Color("152b42"))
			text(56,y+31,FIELDS[i],19,PALE)
			text(362,y+32,"—" if i==3 and g.options[1]==1 else VALUES[i][g.options[i]],21,BLUE,true)
			text(507,y+31,"›",28)
		text(42,514,DESC[g.options[1]],17,GOLD)
		text(42,548,["Balanced armor and speed","Heavy armor and cannon","Fast scout with light armor"][g.options[2]],18,PALE)
		panel(40,580,297,77,BLUE)
		text(189,629,"DEPLOY",27,Color("0a2034"),true)
		panel(350,580,197,77,Color("22425c"))
		text(449,627,"WATCH BOTS",18,WHITE,true)
		text(43,693,"Tap a setting to cycle it. Local PvP uses one keyboard.",17,PALE)
		panel(655,550,570,130)
		text(678,584,"FOUNDRY WARD    /    SALVAGE",18,WHITE)
		for i in 3:
			draw_circle(Vector2(689+175*i,622),8,g.LOOT[i])
			text(706+175*i,629,g.LOOT_NAME[i],18,g.LOOT[i])
		text(678,661,"Drive to move faster. Shift back to fire.",18,PALE)
		return
	var me=g.roster[0]
	if g.mode==0:
		for i in g.sites.size():
			var s=g.sites[i]
			var p=proj(g.v3(s.p,.24))
			var color=WHITE if s.team<0 else g.TEAM[s.team]
			draw_circle(p,18,INK)
			draw_arc(p,19,-PI/2,-PI/2+abs(s.progress)*TAU,36,BLUE if s.progress>0 else RED,4)
			text(p.x,p.y+7,"!" if s.contested else NAMES[i],19,color,true)
	for m in g.roster:
		if m.dead>0:continue
		var p=proj(g.v3(m.p,3.38))
		var c=g.TEAM[m.team]
		panel(p.x-25,p.y,50,7,INK)
		panel(p.x-24,p.y+1,48*m.hp/m.maxhp,5,c)
		if m.pilot:text(p.x,p.y-5,"P%d  L%d"%[m.pilot,m.level],15,c,true)
	panel(443,12,394,64)
	text(498,53,g.score[0],30,BLUE,true)
	text(778,53,g.score[1],30,RED,true)
	var sec=max(0,ceil(g.TIMES[g.options[4]]-g.clock))
	text(640,37,g.MODES[g.mode],16,PALE,true)
	text(640,62,"%02d:%02d"%[int(sec/60),int(sec)%60],22,WHITE,true)
	panel(20,16,302,82)
	text(34,44,"LV %d     %d HP     %d KO"%[me.level,me.hp,me.kills],19,BLUE)
	panel(35,53,270,6,Color("284155"))
	panel(35,53,270 if me.level==6 else fmod(me.xp,g.cfg.xp_per_level)*270/g.cfg.xp_per_level,6,GOLD)
	text(34,84,"%d XP    •    %s    •    %d items"%[me.xp,"DRIVE" if me.drive else "MECH",me.bag[0]+me.bag[1]+me.bag[2]],16)
	if me.power>0 or me.shield>0:text(28,125,"POWER %.1f     SHIELD %.1f"%[me.power,me.shield],17,GOLD)
	for i in 2:
		panel(989+132*i,16,121,55)
		text(1050+132*i,51,("FOLLOW" if g.overview else "MAP") if i==0 else "PAUSE",17,WHITE,true)
	if not g.demo and g.options[5]==0:
		if not g.overview:
			panel(996,86,244,143,Color("091626c9"))
			for s in g.sites:
				if g.mode==0:draw_circle(Vector2(1118,157)+s.p*3.74,10,WHITE if s.team<0 else g.TEAM[s.team],false,2)
			for m in g.roster:
				if m.dead<=0:draw_circle(Vector2(1118,157)+m.p*3.74,5 if m.pilot else 3.5,WHITE if m.pilot else g.TEAM[m.team])
		draw_circle(anchor,83,Color("09162690"))
		draw_circle(anchor,82,Color("93c7e5ad"),false,3)
		draw_circle(anchor+stick*55,29,Color("6eeeffbb"))
		for key in actions:
			var p=actions[key]
			var r=68 if key=="fire" else 49
			var label=key.to_upper()
			if key=="shift":label="MECH" if me.drive else "DRIVE"
			if key=="pulse" and me.level<2:label="LV 2"
			elif key in ["dash","pulse","jump"] and me[key]>0:label="%.1f"%me[key]
			draw_circle(p,r,Color("0e3345dd") if held.values().has(key) else Color("08192aca"))
			draw_circle(p,r,RED if key=="fire" else BLUE,false,3)
			text(p.x,p.y+6,label,20 if key=="fire" else 16,WHITE,true)
	elif g.demo:text(640,690,"BOT SIMULATION",18,GOLD,true)
	else:text(640,690,"P1   WASD / F / G / H / R / T          P2   Arrows / K / L / J / I / O",18,WHITE,true)
	if g.feed_time>0:text(640,118,g.feed,21,GOLD,true)
	if me.dead>0 and not g.demo:text(640,180,"SPECTATING" if g.mode==1 else "REBUILDING  %.1f"%me.dead,24,GOLD,true)
	if g.state in ["end","pause"]:
		panel(0,0,1280,720,Color("061021ad"))
		panel(344,193,592,338)
		text(640,267,g.result if g.state=="end" else "PAUSED",40,BLUE,true)
		text(640,316,"Azure %d     /     Ember %d"%g.score,24,WHITE,true)
		text(640,358,"Hold fire to auto-aim. Dash to evade. Pulse unlocks at LV 2.",17,PALE,true)
		panel(380,402,248,78,Color("146e83"))
		panel(650,402,245,78,Color("23425a"))
		text(504,450,"REMATCH" if g.state=="end" else "RESUME",22,WHITE,true)
		text(772,450,"SETUP",22,WHITE,true)

func direction(who):
	var keys=[KEY_D,KEY_A,KEY_S,KEY_W] if who==1 else [KEY_RIGHT,KEY_LEFT,KEY_DOWN,KEY_UP]
	var d=Vector2(int(Input.is_key_pressed(keys[0]))-int(Input.is_key_pressed(keys[1])),int(Input.is_key_pressed(keys[2]))-int(Input.is_key_pressed(keys[3])))
	return stick if who==1 and stick.length()>.08 else d.normalized()

func firing(who):
	return (held.values().has("fire") or Input.is_key_pressed(KEY_F) or Input.is_key_pressed(KEY_SPACE)) if who==1 else Input.is_key_pressed(KEY_K)

func press(id,p):
	if g.state=="menu":
		if p.x>=40 and p.x<=547 and p.y>=164 and p.y<488:
			var i=int((p.y-164)/54)
			g.options[i]=(g.options[i]+1)%VALUES[i].size()
			g.setup()
			g.state="menu"
		elif Rect2(40,580,507,77).has_point(p):g.start(p.x>343)
		return
	if g.state!="play":
		if Rect2(380,402,248,78).has_point(p):
			if g.state=="end":g.start(g.demo)
			else:g.state="play"
		elif Rect2(650,402,245,78).has_point(p):
			g.demo=false
			g.setup()
			g.state="menu"
		return
	if p.y<80 and p.x>=989:
		if p.x>1110:
			g.state="pause"
			reset()
		else:g.overview=not g.overview
		return
	if g.demo or g.options[5]==1:return
	if p.x<570 and p.y>260 and not held.values().has("stick"):
		held[id]="stick"
		anchor=p
		return
	for key in actions:
		if p.distance_to(actions[key])<=(72 if key=="fire" else 53):
			held[id]=key
			g.ability(g.roster[0],key)
			break

func _input(e):
	if g==null:return
	if e is InputEventKey and e.pressed and not e.echo:
		if e.keycode==KEY_ENTER and g.state=="menu":g.start()
		elif e.keycode==KEY_ESCAPE and g.state in ["play","pause"]:
			g.state="pause" if g.state=="play" else "play"
			reset()
		elif g.state=="play":
			if e.keycode==KEY_M:g.overview=not g.overview
			for m in g.roster:
				if m.pilot==0:continue
				var keys=[KEY_G,KEY_H,KEY_R,KEY_T] if m.pilot==1 else [KEY_L,KEY_J,KEY_I,KEY_O]
				if e.keycode in keys:g.ability(m,["shift","dash","jump","pulse"][keys.find(e.keycode)])
		return
	if e is InputEventScreenTouch or e is InputEventScreenDrag or e is InputEventMouseButton or e is InputEventMouseMotion:
		if e.device==InputEvent.DEVICE_ID_EMULATION:return
		if e is InputEventMouseButton and e.button_index!=MOUSE_BUTTON_LEFT:return
		var id=-1 if e is InputEventMouse else e.index
		var p=e.position*Vector2(1280,720)/size
		if e is InputEventScreenDrag or e is InputEventMouseMotion:
			if held.get(id)=="stick":stick=((p-anchor)/65).limit_length()
		elif e.pressed:press(id,p)
		else:
			if held.get(id)=="stick":reset_stick()
			held.erase(id)

func reset_stick():
	stick=Vector2.ZERO
	anchor=Vector2(146,570)
