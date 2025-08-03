function Lobby(){
	this.games = new Array();
	this.players = new Array();
}

function Game(map){
	this.map = map;
	this.players = new Array();
	this.viewers = new Array();
	this.active = false;
	this.playing = false;
	this.starting = false;
	this.chat = new Array();
}

function Map(){
	this.areas = new Array();
	this.units = new Array();
	this.unitNumber = 0;
}

function Area(player){
	this.player = player;
	this.items = new Array();
	this.itemNumber = 0;
	this.coins = 0;
	this.targetID;
	this.gameover = false;
}

function Player(id, name, level, session) {
	this.id = id;
	this.name = name;
	this.level = level;
	this.session = session;
	this.alive = true;
}

function Item(id, name, top, left){
	this.id = id;
	this.name = name;
	this.top = top;
	this.left = left;
	this.size = 4;
	this.level = 1;
	this.damage = 100;
	this.hp = 1000;
	this.ranges = 10;
}

function Nexus(){
	this.id = 0;
	this.name = "Nexus";
	this.top;
	this.left;
	this.size = 10;
	this.level = 1;
	this.damage = 0;
	this.hp = 10000;
	this.ranges = 0;
}

function Unit(id, playerID, level, targetID){
	this.id = id;
	this.playerID = playerID;
	this.level = level;
	this.damage = factorNumber(20, level);
	this.hp = factorNumber(120, level);
	this.position;
	this.size = 1;
	this.targetID = targetID;
	this.attack = false;
}

function factorNumber(number, factor){
	while(factor > 1){
		number = number * 2;
		factor--;
	}
	return number;
}

// [[nexus], [tower]]
// [cost, factor]
var itemsCosts = [[250, 2], [100, 1.25]];

function calcCosts(costs, level){
	while(level > 1){
		costs = costs * 2;
		level--;
	}
	return costs;
}

function itemCosts(item){
	switch(item.name.toLowerCase()){
		case "nexus":
			return calcCosts(itemsCosts[0][0], item.level);
			break;
		case "tower":
			return calcCosts(itemsCosts[1][0], item.level);
			break;
	}
}

function itemFactor(item){
	switch(item.name.toLowerCase()){
		case "nexus":
			return itemsCosts[0][1];
			break;
		case "tower":
			return itemsCosts[1][1];
			break;
	}
}

// Returns a player from a id
function getPlayer(id){
	var i = lobby.players.length;
    while (i--) {
        if (lobby.players[i].id === id) {
            return lobby.players[i];
        }
    }
    return null;
}

// Get a player by session
function getPlayerBySession(session){
	var i = lobby.players.length;
    while (i--) {
        if (lobby.players[i].session === session) {
            return lobby.players[i];
        }
    }
    return id;
}

// Get a name by id
function log(id){
	var i = lobby.players.length;
    while (i--) {
        if (lobby.players[i].session === id) {
            return lobby.players[i].name;
        }
    }
    return id;
}

// Do I know this player by id
function checkPlayer(id){
	var i = lobby.players.length;
    while (i--) {
        if (lobby.players[i].id === id) {
            return true;
        }
    }
    return false;
}

// Do I know this player by name
function playerConsists(name){
	var i = lobby.players.length;
    while (i--) {
        if (lobby.players[i].name == name) {
            return true;
        }
    }
    return false;
}

// Is player already in the game
function playerInGame(gameID, id){
	var i = lobby.games[gameID].players.length;
    while (i--) {
        if (lobby.games[gameID].players[i].id == id) {
            return true;
        }
    }
	i = lobby.games[gameID].viewers.length;
    while (i--) {
        if (lobby.games[gameID].viewers[i].id == id) {
            return true;
        }
    }
    return false;
}

// Is player already in a game
function playerInAGame(id){
	for(gameID = 0; gameID < lobby.games.length; gameID++){
		var i = lobby.games[gameID].players.length;
		while (i--) {
			if (lobby.games[gameID].players[i].id == id) {
				return true;
			}
		}
		i = lobby.games[gameID].viewers.length;
		while (i--) {
			if (lobby.games[gameID].viewers[i].id == id) {
				return true;
			}
		}
	}
    return false;
}

// Get players active game
function playerActiveGame(id){
	for(gameID = 0; gameID < lobby.games.length; gameID++){
		var i = lobby.games[gameID].players.length;
		while (i--) {
			if (lobby.games[gameID].players[i].id == id) {
				return gameID;
			}
		}
		i = lobby.games[gameID].viewers.length;
		while (i--) {
			if (lobby.games[gameID].viewers[i].id == id) {
				return gameID;
			}
		}
	}
    return null;
}

function getAreaIdByPlayer(gameID, id){
	var i = lobby.games[gameID].map.areas.length;
    while (i--) {
        if (lobby.games[gameID].map.areas[i].player.id === id) {
            return i;
        }
    }
    return null;
}

const app = require("http").createServer(handler);
const options = { /* ... */ };
const io = require("socket.io")(app, options);

app.listen(8000);
console.log("listening on port 8000");

var lobby = new Lobby();
lobby.games.push(new Game(new Map()));
lobby.games[0].active = true;
lobby.games.push(new Game(new Map()));
lobby.games[1].active = true;

function handler ( req, res ) {
	res.writeHead(200);
	res.end('Game is running with' + game.players.length);
	console.log("Server online browser check...");
};

// Returns a game update to the players of the game
function updateGame(gameID, message, data){
	for(i = 0; i < lobby.games[gameID].players.length; i++){
		io.to(lobby.games[gameID].players[i].session).emit("game", [message, data]);
	}
	for(i = 0; i < lobby.games[gameID].viewers.length; i++){
		io.to(lobby.games[gameID].viewers[i].session).emit("game", [message, data]);
	}
}

// Returns a game update to the players of the game
function updateChat(gameID, playerID, playerName, message, date){
	lobby.games[gameID].chat.push({'id':playerID, 'name':playerName, 'message':message, 'date':date});
	for(i = 0; i < lobby.games[gameID].players.length; i++){
		io.to(lobby.games[gameID].players[i].session).emit("chat", [playerID, playerName, message, date]);
	}
	for(i = 0; i < lobby.games[gameID].viewers.length; i++){
		io.to(lobby.games[gameID].viewers[i].session).emit("chat", [playerID, playerName, message, date]);
	}
}

function playerDeath(gameID, areaID){
	console.log("Game " + gameID + " player " + areaID + " loses");
	lobby.games[gameID].map.areas[areaID].gameover = true;
	updateChat(gameID, "System", "Game", lobby.games[gameID].map.areas[areaID].player.name + " loses", new Date());
	updateGame(gameID, "gameover", areaID);
	for(u = 0; u < lobby.games[gameID].map.units.length; u++){
		if(lobby.games[gameID].map.units[u].playerID == areaID){
			updateGame(g, "removeUnit", lobby.games[gameID].map.units[u]);
			lobby.games[g].map.units.splice(u, 1);
			u--;
		} else if(lobby.games[gameID].map.units[u].targetID == areaID && lobby.games[gameID].map.units[u].attack){
			lobby.games[gameID].map.units[u].attack = false;
			lobby.games[gameID].map.units[u].targetID = lobby.games[gameID].map.units[u].playerID;
			lobby.games[gameID].map.units[u].playerID = areaID;
		}
	}
	var active = 0;
	var winner = null;
	for(a = 0; a < lobby.games[gameID].map.areas.length; a++){
		if(!lobby.games[gameID].map.areas[a].gameover){
			active++;
			winner = a;
		}
	}
	if(active == 1 && winner != null){
		console.log("Game " + gameID + " player " + lobby.games[gameID].map.areas[winner].player.name + " is the winner");
		lobby.games[gameID].active = false;
		lobby.games[gameID].playing = false;
		getPlayer(lobby.games[gameID].map.areas[winner].player.id).level++;
		updateGame(gameID, "winner", lobby.games[gameID].map.areas[winner].player);
		setTimeout(function() {
			lobby.games.splice(gameID, 1);
			lobby.games.push(new Game(new Map()));
			lobby.games[(lobby.games.length - 1)].active = true;
			io.sockets.emit('lobby', lobby);
		}, 200);
	}
}

// Players alive?
setInterval(function() {
	console.log("Players check");
	for(var i = 0; i < lobby.players.length; i++){
		if(lobby.players[i].alive){
			lobby.players[i].alive = false;
		} else {
			if(!playerInAGame(lobby.players[i].id)){
				console.log("Remove player " + lobby.players[i].name);
				lobby.players.splice(i, 1);
			}
		}
	}
	io.sockets.emit('alive');
}, 1800000);

// Give all players coins
setInterval(function() {
	for(g = 0; g < lobby.games.length; g++){
		if(lobby.games[g].playing){
			for(a = 0; a < lobby.games[g].map.areas.length; a++){
				if(!lobby.games[g].map.areas[a].gameover){
					lobby.games[g].map.areas[a].coins += 10;
					io.to(getPlayer(lobby.games[g].map.areas[a].player.id).session).emit("game", ["coins", lobby.games[g].map.areas[a].coins]);
				}
			}
		}
	}
}, 1000);

// Give all players a unit
setInterval(function() {
	for(g = 0; g < lobby.games.length; g++){
		if(lobby.games[g].playing){
			for(a = 0; a < lobby.games[g].map.areas.length; a++){
				if(!lobby.games[g].map.areas[a].gameover){
					var unit = new Unit(lobby.games[g].map.unitNumber, a, lobby.games[g].map.areas[a].items[0].level, lobby.games[g].map.areas[a].targetID);
					lobby.games[g].map.unitNumber++;
					
					if(unit.playerID == 0){
						left = 5;
						top = 5;
					} else if(unit.playerID == 1){
						left = 94;
						top = 5;
					} else if(unit.playerID == 2){
						left = 5;
						top = 94;
					} else {
						left = 94;
						top = 94;
					}
					unit.position = [left, top];
					lobby.games[g].map.units.push(unit);
					updateGame(g, "addUnit", unit);
				}
			}
		}
	}
}, 10000);

// Move units
setInterval(function() {
	for(g = 0; g < lobby.games.length; g++){
		if(lobby.games[g].playing){
			for(u = 0; u < lobby.games[g].map.units.length; u++){
				var unit, left, top, oldLeft, oldTop, playerID, targetID;
				unit = lobby.games[g].map.units[u];
				playerID = unit.playerID;
				targetID = unit.targetID;
				oldLeft = unit.position[0];
				oldTop = unit.position[1];
				
				if(lobby.games[g].map.areas[targetID].gameover){
					unit.attack = false;
					lobby.games[g].map.units[u].attack = false;
					lobby.games[g].map.units[u].targetID = playerID;
					if(lobby.games[g].map.units[u].playerID == targetID){
						lobby.games[g].map.units.splice(u, 1);
						u--;
					}
				}
				if(unit.attack){
					var realTop, realLeft;
					var nearestItem = lobby.games[g].map.areas[targetID].items[0];
					var byItem = true;
					var arrayID = 0;
					
					if(targetID == 0){
						realTop = (oldTop * 2);
						realLeft = (oldLeft * 2);
						// Get nearest item
						for(var i = 0; i < lobby.games[g].map.areas[targetID].items.length; i++){
							if(lobby.games[g].map.areas[targetID].items[i].top > nearestItem.top && lobby.games[g].map.areas[targetID].items[i].left > nearestItem.left){
								nearestItem = lobby.games[g].map.areas[targetID].items[i];
								arrayID = i;
							}
						}
					} else if(targetID == 1){
						realTop = (oldTop * 2);
						realLeft = ((oldLeft * 2) - 100);
						// Get nearest item
						for(var i = 0; i < lobby.games[g].map.areas[targetID].items.length; i++){
							if(lobby.games[g].map.areas[targetID].items[i].top > nearestItem.top && lobby.games[g].map.areas[targetID].items[i].left < nearestItem.left){
								nearestItem = lobby.games[g].map.areas[targetID].items[i];
								arrayID = i;
							}
						}
					} else if(targetID == 2){
						realTop = ((oldTop * 2) - 100);
						realLeft = (oldLeft * 2);
						// Get nearest item
						for(var i = 0; i < lobby.games[g].map.areas[targetID].items.length; i++){
							if(lobby.games[g].map.areas[targetID].items[i].top < nearestItem.top && lobby.games[g].map.areas[targetID].items[i].left > nearestItem.left){
								nearestItem = lobby.games[g].map.areas[targetID].items[i];
								arrayID = i;
							}
						}
					} else {
						realTop = ((oldTop * 2) - 100);
						realLeft = ((oldLeft * 2) - 100);
						// Get nearest item
						for(var i = 0; i < lobby.games[g].map.areas[targetID].items.length; i++){
							if(lobby.games[g].map.areas[targetID].items[i].top < nearestItem.top && lobby.games[g].map.areas[targetID].items[i].left < nearestItem.left){
								nearestItem = lobby.games[g].map.areas[targetID].items[i];
								arrayID = i;
							}
						}
					}
					
					// Move to item
					if((nearestItem.top + nearestItem.size) <= realTop){
						top = (oldTop - 1);
						byItem = false;
					} else if(nearestItem.top >= (realTop + unit.size)){
						top = (oldTop + 1);
						byItem = false;
					} else {
						top = oldTop;
					}
					if((nearestItem.left + nearestItem.size) <= realLeft){
						left = (oldLeft - 1);
						byItem = false;
					} else if(nearestItem.left >= (realLeft + unit.size)){
						left = (oldLeft + 1);
						byItem = false;
					} else {
						left = oldLeft;
					}
					
					// Attack
					if(byItem){
						nearestItem.hp -= lobby.games[g].map.units[u].damage;
						if(nearestItem.hp <= 0){
							updateGame(g, "removeItem", [targetID, nearestItem]);
							if(nearestItem.name.toLowerCase() == "nexus"){
								playerDeath(g, targetID);
							}
							lobby.games[g].map.areas[targetID].items.splice(arrayID, 1);
						}
					}
				} else {
					if(playerID == 0){
						left = (oldLeft + 1);
						top = (oldTop + 1);
					} else if(playerID == 1){
						left = (oldLeft- 1);
						top = (oldTop + 1);
					} else if(playerID == 2){
						left = (oldLeft + 1);
						top = (oldTop - 1);
					} else {
						left = (oldLeft - 1);
						top = (oldTop - 1);
					}
					if((left == 49 || left == 50) && (top == 49 || top == 50)){
						lobby.games[g].map.units[u].attack = true;
					}
				}
				try{
					lobby.games[g].map.units[u].position = [left, top];
					updateGame(g, "changeUnit", lobby.games[g].map.units[u]);
				} catch(e){}
			}
		}
	}
}, 500);

// Items defence
setInterval(function() {
	for(g = 0; g < lobby.games.length; g++){
		if(lobby.games[g].playing){
			for(a = 0; a < lobby.games[g].map.areas.length; a++){
				for(i = 0; i < lobby.games[g].map.areas[a].items.length; i++){
					var item = lobby.games[g].map.areas[a].items[i];
					var attack = true;
					
					if(item.damage > 0){
						for(u = 0; u < lobby.games[g].map.units.length; u++){
							var unit = lobby.games[g].map.units[u];
							var realTop, realLeft;
							
							if(unit.targetID == 0){
								realTop = (unit.position[1] * 2);
								realLeft = (unit.position[0] * 2);
							} else if(unit.targetID == 1){
								realTop = (unit.position[1] * 2);
								realLeft = ((unit.position[0] * 2) - 100);
							} else if(unit.targetID == 2){
								realTop = ((unit.position[1] * 2) - 100);
								realLeft = (unit.position[0] * 2);
							} else {
								realTop = ((unit.position[1] * 2) - 100);
								realLeft = ((unit.position[0] * 2) - 100);
							}
							
							if(unit.attack && attack && unit.targetID == a){
								if((((item.top + item.ranges + item.size) >= realTop && (item.top - item.ranges) <= realTop) || isNaN(realTop))
								&& (((item.left + item.ranges + item.size) >= realLeft && (item.left - item.ranges) <= realLeft) || isNaN(realLeft))){
									lobby.games[g].map.units[u].hp -= item.damage;
									if(lobby.games[g].map.units[u].hp <= 0){
										updateGame(g, "removeUnit", lobby.games[g].map.units[u]);
										lobby.games[g].map.units.splice(u, 1);
									}
									attack = false;
									break;
								}
							}
						}
					}
				}
			}
		}
	}
}, 2000);

io.sockets.on('connection', function (socket) {
	console.log("User " + log(socket.id) + " connected");

	/* User */
	
	// Checks if player exists
	socket.on('playerCheck', function (data) {
		var check = checkPlayer(data);
		if(check){
			getPlayer(data).session = socket.id;
		}
		console.log("Player check is " + check + ", received by " + log(socket.id));
		socket.emit('playerCheck', check);
	});
	
	// Checks and sets the player name
	socket.on('playerName', function (data) {
		var consists = !playerConsists(data);
		if(!consists){
			console.log("PlayerName change " + consists + " to " + data+ ", received by " + log(socket.id));
			socket.emit('playerName', consists);
		} else {
			var player = new Player(socket.id, data, 0, socket.id);
			lobby.players.push(player);
			
			console.log("PlayerName change " + consists + " to " + data+ ", received by " + log(socket.id));
			socket.emit('setSocketID', socket.id);
			socket.emit('playerName', consists);
			io.sockets.emit('lobby', lobby);
		}
	});
	
	// Player alive
	socket.on('alive', function (data) {
		getPlayer(data).alive = true;
	});
	
	/* Admin */
	
	// Makes a game
	socket.on('addGame', function (data) {
		console.log("Admin added a game, received by " + log(socket.id));
		lobby.games.push(new Game(new Map()));
		io.sockets.emit('lobby', lobby);
	});
	
	// Changes the state of a game
	socket.on('setGame', function (data) {
		var game = lobby.games[data];
		if(!game.playing){
			game.active = !game.active;
			console.log("Admin game change to " + game.active + ", received by " + log(socket.id));
			io.sockets.emit('lobby', lobby);
		}
	});
	
	// Removes a game
	socket.on('removeGame', function (data) {
		if(!lobby.games[data].playing){
			console.log("Admin remove " + data + ", received by " + log(socket.id));
			lobby.games.splice(data, 1);
			io.sockets.emit('lobby', lobby);
		}
	});
	
	/* Lobby */
	
	socket.emit('lobby', lobby);
	
	/* Game */
	
	// Returns a game to a client
	socket.on('getGame', function (data) {
		console.log("Get game " + data + ", received by " + log(socket.id));
		var game = lobby.games[data];
		socket.emit('makeGame', game);
	});
	
	socket.on('game', function (data) {
		var message = data[0];
		var gameID = data[1];
		var playerID = data[2];
		
		console.log("Game " + gameID + " " + message + ", received by " + log(socket.id));
		
		switch(message) {
			case "addItem":
				var itemData = data[3];
				var pAreaID = getAreaIdByPlayer(gameID, playerID);
				var item = new Item(lobby.games[gameID].map.areas[pAreaID].itemNumber, itemData.name, itemData.top, itemData.left);
				lobby.games[gameID].map.areas[pAreaID].itemNumber++;
				
				if(lobby.games[gameID].map.areas[pAreaID].coins >= itemCosts(item)){
					lobby.games[gameID].map.areas[pAreaID].coins -= itemCosts(item);
					lobby.games[gameID].map.areas[pAreaID].items.push(item);
					updateGame(gameID, message, [pAreaID, item]);
					console.log("Game " + gameID + " added a " + item.name);
				}
				break;
			case "changeItem":
				var itemID = data[3];
				var pAreaID = getAreaIdByPlayer(gameID, playerID);
				var item = null;
				var realItemID = data[3];
				
				for(i = 0; i < lobby.games[gameID].map.areas[pAreaID].items.length; i++){
					if(itemID == lobby.games[gameID].map.areas[pAreaID].items[i].id){
						item = lobby.games[gameID].map.areas[pAreaID].items[i];
						realItemID = i;
					}
				}
				
				if(item != null){
					if(lobby.games[gameID].map.areas[pAreaID].coins >= itemCosts(item)){
						lobby.games[gameID].map.areas[pAreaID].coins -= itemCosts(item);
						lobby.games[gameID].map.areas[pAreaID].items[realItemID].level++;
						lobby.games[gameID].map.areas[pAreaID].items[realItemID].damage *= itemFactor(item);
						lobby.games[gameID].map.areas[pAreaID].items[realItemID].hp *= itemFactor(item);
						updateGame(gameID, message, [pAreaID, lobby.games[gameID].map.areas[pAreaID].items[realItemID]]);
						console.log("Game " + gameID + " item:" + item.id + " to level " + lobby.games[gameID].map.areas[pAreaID].items[realItemID].level);
					}
				}
				break;
			case "setTarget":
				var targetID = data[3];
				var pAreaID = getAreaIdByPlayer(gameID, playerID);
				
				lobby.games[gameID].map.areas[pAreaID].targetID = targetID;
				console.log("Game " + gameID + " target is " + targetID);
				break;
		}
	});
	
	// Adds a player to a game
	socket.on('addPlayer', function (data) {
		var playerID = data[0];
		var gameID = data[1];
		var game = lobby.games[gameID];
		
		if(!playerInAGame(playerID)){
			var player = getPlayer(playerID);
			
			// Add player or viewer
			if(game.players.length < 4){
				game.players.push(player);
				var pArea = new Area(player);
				var nexus = new Nexus();
				if(game.map.areas.length == 0){
					nexus.top = 0;
					nexus.left = 0;
					pArea.targetID = 1;
				} else if(game.map.areas.length == 1){
					nexus.top = 0;
					nexus.left = 90;
					pArea.targetID = 0;
				} else if(game.map.areas.length == 2){
					nexus.top = 90;
					nexus.left = 0;
					pArea.targetID = 3;
				} else {
					nexus.top = 90;
					nexus.left = 90;
					pArea.targetID = 2;
				}
				pArea.items.push(nexus);
				pArea.itemNumber++;
				game.map.areas.push(pArea);
				io.sockets.emit('lobby', lobby);
				updateGame(gameID, "area", pArea);
			} else {
				game.viewers.push(player);
				io.sockets.emit('lobby', lobby);
				updateGame(gameID, "viewer", "Added Viewer");
			}
			
			updateChat(gameID, "System", "Game", log(socket.id) + " has joined", new Date());
			
			// Let the game begin
			if(game.players.length == 4 && !game.playing && !game.starting){
				game.starting = true;
				setTimeout(function() {
					updateChat(gameID, "System", "Game", "3...", new Date());
				}, 1000);
				setTimeout(function() {
					updateChat(gameID, "System", "Game", "2...", new Date());
				}, 2000);
				setTimeout(function() {
					updateChat(gameID, "System", "Game", "1...", new Date());
				}, 3000);
				setTimeout(function() {
					game.playing = true;
					updateChat(gameID, "System", "Game", "The game has begun!", new Date());
					updateGame(gameID, "start");
					io.sockets.emit('lobby', lobby);
				}, 4000);
			} else if(!game.playing && !game.starting){
				updateChat(gameID, "System", "Game", "Waiting for " + (4 - game.players.length) + " players", new Date());
			}
			console.log("Game " + log(socket.id) + " joined on " + data[1] + ", received by " + log(socket.id));
		} else {
			setTimeout(function() {
				io.to(getPlayer(playerID).session).emit("goToGame", playerActiveGame(playerID));
				console.log("Redirect player " + log(getPlayer(playerID).session));
			}, 1000);
		}
	});
	
	/* Chat */
	
	socket.on('chat', function (data) {
		console.log("Chat " + data[0] + " message " + data[1] + ", received by " + log(socket.id));
		var player = getPlayerBySession(socket.id);
		updateChat(data[0], player.id, player.name, data[1], data[2]);
	});
});