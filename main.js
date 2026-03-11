import Phaser from "phaser";
import "./style.css";

const config = {
  type: Phaser.AUTO,
  parent: "app",
  width: window.innerWidth,
  height: window.innerHeight,
  pixelArt: true,
  backgroundColor: "#000",
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  physics: {
    default: "arcade",
    arcade: { debug: true }
  },
  scene: { preload, create, update }
};

new Phaser.Game(config);

function preload() {
  this.load.image("tiles", "assets/Village.png");
  this.load.tilemapTiledJSON("map", "assets/WestWorldMainMap.json");
  // john.png is 1024×1024, 3×3 grid → 341×341 per frame
  this.load.spritesheet("guest", "assets/john.png", {
    frameWidth: 341,
    frameHeight: 341
  });
}

function create() {
  

  // ---- MAP ----
  const map = this.make.tilemap({ key: "map" });
  const tileset = map.addTilesetImage("Village", "tiles");

  map.createLayer("Base Layer", tileset);
  map.createLayer("Base Layer 2", tileset);
  map.createLayer("Low Objects", tileset);
  map.createLayer("High Objects", tileset);

  // world bounds
  this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
  this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);

  // ---- PLAYER ----
  this.player = this.physics.add.sprite(200, 200, "guest", 0);
  this.player.setScale(0.5); 

  // ---- CAMERA FOLLOW ----
  this.cameras.main.startFollow(this.player, true);
//   this.cameras.main.setZoom(0.5);

  // controls
  this.cursors = this.input.keyboard.createCursorKeys();

  this.anims.create({
    key: "walk-down",
    frames: this.anims.generateFrameNumbers("guest", { start: 0, end: 2 }),
    frameRate: 6,
    repeat: -1
  });
  
  // side walk (base facing right)
  this.anims.create({
    key: "walk-side",
    frames: this.anims.generateFrameNumbers("guest", { start: 3, end: 5 }),
    frameRate: 6,
    repeat: -1
  });
  
  this.anims.create({
    key: "walk-up",
    frames: this.anims.generateFrameNumbers("guest", { start: 6, end: 8 }),
    frameRate: 6,
    repeat: -1
  });

  // log which animation/frame is playing when walking
  this.player.on("animationupdate", (anim, frame) => {
    console.log("walk", {
      anim: anim.key,
      animFrameIndex: frame.index,
      spritesheetFrame: frame.textureFrame
    });
  });
}


function update() {
  const speed = 200;
  let vx = 0;
  let vy = 0;

  if (this.cursors.left.isDown) {
    vx = -speed;
    // base art faces right; flip to face left
    this.player.setFlipX(true);
    this.player.anims.play("walk-side", true);
  }
  else if (this.cursors.right.isDown) {
    vx = speed;
    this.player.setFlipX(false);
    this.player.anims.play("walk-side", true);
  }
  else if (this.cursors.up.isDown) {
    vy = -speed;
    this.player.anims.play("walk-up", true);
  }
  else if (this.cursors.down.isDown) {
    vy = speed;
    this.player.anims.play("walk-down", true);
  }
  else {
    this.player.setVelocity(0);
    this.player.anims.stop();
    return;
  }

  this.player.setVelocity(vx, vy);
}
  
