import { initialState } from "./mockData.js";

const STORAGE_KEY = "liftrank:v2";

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export const repository = {
  load() {
    let serialized;
    try {
      serialized = localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      throw new Error(`No se pudo leer el almacenamiento local: ${error.message}`);
    }
    if (serialized === null) return clone(initialState);
    try {
      return JSON.parse(serialized);
    } catch (error) {
      throw new Error(`Los datos locales de Klisanlift no son válidos: ${error.message}`);
    }
  },

  save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      throw new Error(`No se pudieron guardar los cambios localmente: ${error.message}`);
    }
  }
};
