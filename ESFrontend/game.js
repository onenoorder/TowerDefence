function Item(){
	this.name;
	this.top;
	this.left;
}

var areas = new Array();
var game, player, gameID, coins;
var aside = $('.leftSection');
var delay = 0;
var delayTimer = 0;

$(document).ready(function() {
	if(localStorage.getItem("playerID") != null) {
		// Check if socket id is valid
		socket.emit('playerCheck', localStorage.getItem("playerID"));
	} else {
		// Forward to index
		window.location.href = "index.html";
	}
	
	socket.on('playerCheck', function (data) {
		if(!data) {
			// Forward to index
			window.location.href = "index.html";
		}
	});
	
	socket.on('goToGame', function (data) {
		if(data != null){
			alert("Your game is " + data);
			window.location.href = "game.html?id=" + data;
		} else {
			window.location.href = "lobby.html";
		}
	});
	
	socket.on('lobby', function (data) {
		if(data.games.length == 0){
			// Forward to index
			window.location.href = "index.html";
		} else if(game != null && data.games[gameID].players.length == 0){
			window.location.href = "lobby.html";
		}
    });
	
	socket.on('makeGame', function (data) {
		game = data;
		makeMap();
		var gameover, targetID;
		
		if(!game.active){
			alert("This game isn't active");
			// Forward to lobby
			window.location.href = "lobby.html";
		}
		
		// Set viewers count
		$('.viewersCounter').html(game.viewers.length);
		
		// Player or viewer
		for(var i = 0; i < game.map.areas.length; i++){
			if(game.map.areas[i].player.id == localStorage.getItem("playerID")){
				player = true;
				coins = game.map.areas[i].player.coins;
				gameover = game.map.areas[i].gameover;
				targetID = game.map.areas[i].targetID;
				$('.player').data('targetID', targetID);
			}
		}
		
		if(player){
			var itemList = $('.itemList');
			var items = $('<ul>');
			var tower = $('<li title="Tower"><div class="tower"></div></li><span>(100 points)</span>').data('name', 'tower');
			items.append(tower);
			itemList.append(items);
			
			$('aside .itemList li').addClass('draggable').draggable({
				revert: true,
				helper: 'clone',
				revertDuration: 0
			}).draggable('disable');
			
			if(game.playing && !gameover){
				$('aside .itemList li').draggable('enable');
				
				var targetDOM = $('<div>').addClass('target');
				var cssTop, cssLeft;
				if(targetID == 0){
					cssTop = 22;
					cssLeft = 22;
				} else if(targetID == 1){
					cssTop = 22;
					cssLeft = 72;
				} else if(targetID == 2){
					cssTop = 72;
					cssLeft = 22;
				} else{
					cssTop = 72;
					cssLeft = 72;
				}
				targetDOM.css({'top':cssTop + "%", 'left':cssLeft + "%"});
				targetDOM.draggable({
					containment: '.map',
					cursor: 'move',
					snap: '.map',
					stop: function(event, ui){
						var top = (ui.offset.top / $(".map").height()) * 100;
						var left = ((ui.offset.left / $(".map").width()) * 100) - 20;
						var target = null;
						
						if(top < 50 && left < 50){
							target = 0;
						} else if(top < 50 && left > 50){
							target = 1;
						} else if(top > 50 && left < 50){
							target = 2;
						} else if(top > 50 && left > 50){
							target = 3;
						}
						
						if(target != null){
							socket.emit('game', ['setTarget', gameID, localStorage.getItem("playerID"), target]);
						}
					}
				});
				$('.map').append(targetDOM);
			}
		} else {
			$('.game').addClass("viewer");
		}
		
		for(c = 0; c < game.chat.length; c++){
			chatMessage(game.chat[c].id, game.chat[c].name, game.chat[c].message, game.chat[c].date);
		}
	});
	
	if(window.location.href.substr(-4, 2) == "id"){
		gameID = window.location.href.substr(-1, 2);
		// Get the game
		socket.emit('getGame', gameID);
	} else if(window.location.href.substr(-5, 2) == "id"){
		gameID = window.location.href.substr(-2, 1);
		// Get the game
		socket.emit('getGame', gameID);
	} else {
		// Forward to lobby
		window.location.href = "lobby.html";
	}

	socket.on('game', function (data) {
		var message = data[0];
		switch(message) {
			case "area":
				var pArea = data[1];
				game.map.areas.push(pArea);
				game.players.push(pArea.player);
				var pAreaDOM = $('<div>').addClass("area area" + game.map.areas.length).data("player", game.map.areas.length++);
				
				nexusDOM = $('<div>').addClass('item ' + pArea.items[0].name.toLowerCase() + ' level' + pArea.items[0].level);
				nexusDOM.css({'top':pArea.items[0].top + "%", 'left':pArea.items[0].left + "%"});
				nexusDOM.attr('title', "LVL " + pArea.items[0].level + " HP " + pArea.items[0].hp);
				nexusDOM.data({'name':pArea.items[0].name, 'level':pArea.items[0].level});
				pAreaDOM.append(nexusDOM);
				
				var nameDOM = $('<div>').addClass('name').text(pArea.player.name);
				pAreaDOM.append(nameDOM);
				
				var playerList = $('.playerList ul').prepend('<li>' + pArea.player.name + '</li>');
				areas.push(pAreaDOM);
				$('.gameSection .map').append(pAreaDOM);
				break;
			case "viewer":
				game.viewers.push(null);
				$('.viewersCounter').html(game.viewers.length);
				break;
			case "start":
				game.playing = true;
				var player = false;
				for(var p = 0; p < game.players.length; p++){
					if(game.players[p].id == localStorage.getItem("playerID")){
						player = true;
					}
				}
				if(player){
					$('aside .itemList li').addClass('draggable').draggable({
						revert: true,
						helper: 'clone',
						revertDuration: 0
					}).draggable('enable');
					
					var coinsDOM = $('<span>').addClass('coins');
					$('.player .name').append(coinsDOM);
					
					var targetDOM = $('<div>').addClass('target');
					var targetID = $('.player').data('targetID');
					var cssTop, cssLeft;
					if(targetID == 0){
						cssTop = 22;
						cssLeft = 22;
					} else if(targetID == 1){
						cssTop = 22;
						cssLeft = 72;
					} else if(targetID == 2){
						cssTop = 72;
						cssLeft = 22;
					} else{
						cssTop = 72;
						cssLeft = 72;
					}
					targetDOM.css({'top':cssTop + "%", 'left':cssLeft + "%"});
					targetDOM.draggable({
						containment: '.map',
						cursor: 'move',
						snap: '.map',
						stop: function(event, ui){
							var top = (ui.offset.top / $(".map").height()) * 100;
							var left = ((ui.offset.left / $(".map").width()) * 100) - 20;
							var target = null;
							
							if(top < 50 && left < 50){
								target = 0;
							} else if(top < 50 && left > 50){
								target = 1;
							} else if(top > 50 && left < 50){
								target = 2;
							} else if(top > 50 && left > 50){
								target = 3;
							}
							
							if(target != null){
								socket.emit('game', ['setTarget', gameID, localStorage.getItem("playerID"), target]);
							}
						}
					});
					$('.map').append(targetDOM);
				}
				break;
			case "addItem":
				var pAreaID = data[1][0];
				var item = data[1][1];
				
				game.map.areas[pAreaID].items.push(item);
				itemDOM = $('<div>').addClass('item item' + item.id + ' ' + item.name.toLowerCase() + ' level' + item.level);
				itemDOM.css({'top':item.top + "%", 'left':item.left + "%"});
				itemDOM.attr('title', "LVL " + item.level + " HP " + item.hp);
				itemDOM.data({'id':item.id, 'name':item.name, 'level':item.level});
				if(game.map.areas[pAreaID].player.id == localStorage.getItem("playerID")){
					itemDOM.click(function(){upgradeItem($(this).data('id'));});
				}
				areas[pAreaID].append(itemDOM);
				break;
			case "changeItem":
				var pAreaID = data[1][0];
				var item = data[1][1];
				var itemDOM = $('.map .area.area' + pAreaID + ' .item.item' + item.id);
				
				itemDOM.removeClass('level' + (item.level - 1));
				itemDOM.addClass('level' + item.level);
				itemDOM.attr('title', "LVL " + item.level + " HP " + item.hp);
				break;
			case "updateItem":
				var pAreaID = data[1][0];
				var item = data[1][1];
				var itemDOM = $('.map .area.area' + pAreaID + ' .item.item' + item.id);
				
				itemDOM.attr('title', "LVL " + item.level + " HP " + item.hp);
				break;
			case "removeItem":
				var pAreaID = data[1][0];
				var item = data[1][1];
				
				$('.map .area' + pAreaID + ' .item' + item.id).remove();
				break;
			case "coins":
				coins = data[1];
				$('.map .player .name .coins').text(coins);
				break;
			case "addUnit":
				var unit = data[1];
				var unitDOM = $('<div>').addClass('unit unit' + unit.id + ' level' + unit.level + ' player' + unit.playerID);
				
				unitDOM.attr('title', "HP " + unit.hp);
				unitDOM.css({'top':unit.position[1] + "%", 'left':unit.position[0] + "%"});
				$('.map').append(unitDOM);
				break;
			case "changeUnit":
				var unit = data[1];
				var unitDOM = $('.map .unit' + unit.id);
				
				unitDOM.attr('title', "HP " + unit.hp);
				unitDOM.css({'top':unit.position[1] + "%", 'left':unit.position[0] + "%"});
				break;
			case "removeUnit":
				var unit = data[1];
				$('.map .unit' + unit.id).remove();
				break;
			case "gameover":
				var areaID = data[1];
				$('.map .area' + pAreaID).addClass("gameover");
				if($('.map .area' + pAreaID).hasClass("player")){
					$('aside .itemList li').draggable('disable');
				}
				break;
			case "winner":
				var player = data[1];
				alert("The winner is " + player.name);
				// Forward to lobby
				window.location.href = "lobby.html";
				break;
		}
	});
	
	function makeMap(){
		var mapDOM = $('<div>').addClass("map");
		for(var i = 0; i < game.map.areas.length; i++){
			var pArea = $('<div>').addClass("area area" + i).data("player", i);
			var playerList = $('.playerList ul').prepend('<li>' + game.map.areas[i].player.name + '</li>');
			// Set player area
			if(game.map.areas[i].player.id == localStorage.getItem("playerID")){
				pArea.addClass('player');
				if(!game.map.areas[i].gameover){
					pArea.droppable({
						tolerance: 'fit',
						accept: '.draggable',
						drop: function(event, ui) {
							var item = new Item();
							item.name = ui.draggable.data('name');
							var position = $(this).position();
							//item.top = (ui.offset.top - position.top) + "px";
							//item.left = (ui.offset.left - $('.leftSection').width()) + "px";
							var widthFix = $(this).data('player') == 1 || $(this).data('player') == 3 ? 100 : 0;
							item.top = parseInt((((ui.offset.top - position.top) / $(this).height()) * 100), 10);
							item.left = (parseInt((((ui.offset.left - $('.leftSection').width()) / $(this).width()) * 100), 10) - widthFix);
							socket.emit('game', ['addItem', gameID, localStorage.getItem("playerID"), item]);
							
							$('.itemList ul li').remove();
							var tower = $('<li title="Tower"><div class="tower"></div></li><span>(100 points)</span>').data('name', 'tower');
							$('.itemList ul').empty().append(tower);
							
							$('aside .itemList li').addClass('draggable').draggable({
								revert: true,
								helper: 'clone',
								revertDuration: 0
							}).draggable('enable');
						}
					});
				}
			}
			if(game.map.areas[i].items.length > 0){
				for(var j = 0; j < game.map.areas[i].items.length; j++){
					var item = game.map.areas[i].items[j];
					itemDOM = $('<div>').addClass('item item' + item.id + ' ' + item.name.toLowerCase() + ' level' + item.level);
					itemDOM.css({'top':item.top + "%", 'left':item.left + "%"});
					itemDOM.attr('title', "LVL " + item.level + " HP " + item.hp);
					itemDOM.data({'id':item.id, 'name':item.name, 'level':item.level});
					if(game.map.areas[i].player.id == localStorage.getItem("playerID") && !game.map.areas[i].gameover){
						itemDOM.click(function(){upgradeItem($(this).data('id'));});
					}
					pArea.append(itemDOM);
				}
			}
			var nameDOM = $('<div>').addClass('name').text(game.map.areas[i].player.name);
			if(game.playing && game.map.areas[i].player.id == localStorage.getItem("playerID")){
				var coinsDOM = $('<span>').addClass('coins').text(game.map.areas[i].coins);
				nameDOM.append(coinsDOM);
			}
			pArea.append(nameDOM);
			
			areas.push(pArea);
			mapDOM.append(pArea);
		}
		for(var u = 0; u < game.map.units.length; u++){
			var unit = game.map.units[u];
			var unitDOM = $('<div>').addClass('unit unit' + unit.id + ' level' + unit.level + ' player' + unit.playerID);
			unitDOM.attr('title', "HP " + unit.hp);
			unitDOM.css({'top':unit.position[1] + "%", 'left':unit.position[0] + "%"});
			mapDOM.append(unitDOM);
		}
		$('.gameSection').append(mapDOM);
	}
	
	$('#inputChat').click(function() {
        $('.inputChat').val('');
    });

    $("#howToPlay").click(function() {
        $('#howToPlayInfo').show();
    });

    $("#closeBtn").click(function() {
        $('#howToPlayInfo').hide();
    });


    $('#btnSend').click(function() {
        sendMessage();
    });

    $(document).keydown(function(e) {
        if (e.shiftKey && (e.which === 13)) {
            sendMessage();
        }
    });

    function sendMessage() {
        //Send message to server
        var messageArea = $('.inputChat');

        if(messageArea.val() != '') {
            socket.emit('chat', [gameID, messageArea.val(), new Date()]);
            messageArea.val('');
           // sendMessageInterval();
        }

    }
    //
    //function sendMessageInterval() {
    //    if(delayTimer != null) {
    //        window.clearTimeout(delayTimer);
    //        if(delay > 3) {
    //            alert('Blocked!');
    //        } else {
    //            delay++;
    //        }
    //    } else {
    //        delayTimer = window.setTimeout(null, 1000);
    //        delay = 0;
    //    }
    //}

    socket.on('chat', function (data) {
        chatMessage(data[0], data[1], data[2], data[3]);
    });
	
	socket.on('alive', function (data) {
		socket.emit('alive', localStorage.getItem("playerID"));
	});
});

function chatMessage(playerID, name, message, date){
	var messageList = $('.chatMessages');
	var dt = new Date(date);
	
	messageList.append('<li class="' + (playerID == localStorage.getItem("playerID") ? "sent" : "received") + '">' + message + '<br /><small>' + name + ' - ' + dt.getHours() + ":" + (dt.getMinutes()<10?'0':'') + dt.getMinutes() + '</small></li>').addClass('active-li').focus();
	messageList.scrollTop(messageList[0].scrollHeight);
}

function upgradeItem(itemID) {
	socket.emit('game', ['changeItem', gameID, localStorage.getItem("playerID"), itemID]);
}

setInterval(function() {
	window.location.reload();
}, 60000);