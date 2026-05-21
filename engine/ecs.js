/**
 * @file ecs.js
 * @description Noyau Entity-Component-System : Entity, World (createEntity,
 *   destroyEntity, clearEntities, query).
 * @dependencies aucune
 */
export class Entity {
  constructor(id) {
    this.id = id;
    this.components = {};
  }

  add(name, data) {
    this.components[name] = data;
    return this;
  }

  get(name) {
    return this.components[name];
  }

  has(...names) {
    return names.every(n => n in this.components);
  }

  remove(name) {
    delete this.components[name];
    return this;
  }
}

export class World {
  constructor() {
    this._nextId = 0;
    this._entities = new Map();
    this._systems = [];
  }

  createEntity() {
    const entity = new Entity(this._nextId++);
    this._entities.set(entity.id, entity);
    return entity;
  }

  destroyEntity(id) {
    this._entities.delete(id);
  }

  clearEntities() {
    this._entities.clear();
    this._nextId = 0;
  }

  query(...componentNames) {
    const result = [];
    for (const entity of this._entities.values()) {
      if (entity.has(...componentNames)) {
        result.push(entity);
      }
    }
    return result;
  }

  addSystem(system) {
    this._systems.push(system);
  }

  update(dt) {
    for (const system of this._systems) {
      system(this, dt);
    }
  }
}
