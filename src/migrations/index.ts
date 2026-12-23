import * as migration_20261222_201848_inicial from "./20261222_201848_inicial";

export const migrations = [
  {
    up: migration_20261222_201848_inicial.up,
    down: migration_20261222_201848_inicial.down,
    name: "20261222_201848_inicial",
  },
];
