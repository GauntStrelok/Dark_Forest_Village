// Initialize game stuff containers

// Preserve static definitions installed by the ES module compatibility bridge.
var game = globalThis.game;
game.elements = {};
game.tech = {};
game.render = {};
game.game = {};
game.prestige = {};

// Initialize some other stuff

game.saveload = new SaveLoad(constants.SAVE_NAME);
