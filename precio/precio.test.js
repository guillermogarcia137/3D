// Comprobaciones de las fórmulas. Ejecutar con: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { calcularPresupuesto, leerNumero } from "./calculo.js";

const tarifas = { w: 200, kwh: 0.15, des: 0.25, mo: 0.8, mar: 40, iva: 0, min: 4, sup: 2, merma: 10, mermaams: 25, urgp: 20, dtoq: 10, dtop: 10 };
const pieza = { nom: "", fi: 0, peso: 50, horas: 3, uds: 1, ams: false, post: 0, dis: 0 };
const calcular = (cambios = {}, extra = {}) => calcularPresupuesto({
  piezas: [{ ...pieza, ...cambios }], filamentos: [{ n: "PLA", p: 20 }], tarifas: { ...tarifas, ...extra.tarifas }, envio: extra.envio || 0, urgente: extra.urgente || false,
});
const casi = (real, esperado) => assert.ok(Math.abs(real - esperado) < 1e-9, `${real} no es ${esperado}`);

test("suma material, luz, desgaste, mano de obra y margen", () => casi(calcular().total, (1.1 + 0.09 + 0.75 + 2.4) * 1.4));
test("el AMS cambia la merma y suma un suplemento", () => casi(calcular({ ams: true }).total, (1.25 + 3.24 + 2) * 1.4));
test("aplica el descuento antes de la urgencia y del envío", () => casi(calcular({ uds: 10 }, { urgente: true, envio: 5 }).total, 60.76 * 0.9 * 1.2 + 5));
test("el pedido mínimo incluye el IVA", () => casi(calcular({ peso: 1, horas: 0 }, { tarifas: { iva: 21 } }).total, 4));
test("lee la coma decimal y descarta lo no válido", () => {
  assert.equal(leerNumero("2,5"), 2.5);
  assert.equal(leerNumero(""), 0);
  assert.equal(leerNumero("-3"), 0);
});
