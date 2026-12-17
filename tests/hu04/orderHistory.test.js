"use strict";
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('/opt/nvm/versions/node/v22.16.0/lib/node_modules/typescript');
const file = path.resolve(__dirname, '../../src/services/orderHistory.ts');
const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const moduleInstance = new Module(file, module);
moduleInstance.filename = file;
moduleInstance.paths = module.paths;
moduleInstance._compile(js, file);
const { normalizeOrder, normalizeOrderList, orderStatusLabel } = moduleInstance.exports;

test('normaliza resposta Strapi v4 e total registrado na API', () => {
  const [result] = normalizeOrderList({ data: [{ id: 15, attributes: {
    codigo: 'PED-15', status: 'PAGO', valor_total: '12.30',
    createdAt: '2026-12-17T10:00:00Z', tipo_entrega: 'Receber',
    loja: { data: { id: 2, attributes: { nome: 'Loja A' } } },
    itens: [{ id: 8, nome: 'Tomate', tipo: 'produto', quantidade: 2, valor_unitario: 3.1, valor_total: 6.2 }],
  } }] });
  assert.equal(result.codigo, 'PED-15');
  assert.equal(result.valor_total, 12.3);
  assert.equal(result.loja.nome, 'Loja A');
  assert.equal(result.itens[0].valor_total, 6.2);
  assert.equal(result.created_at, '2026-12-17T10:00:00Z');
});

test('normaliza retorno do entityService no formato da HU03', () => {
  const result = normalizeOrder({ id: 70, status: 'AGUARDANDO_PAGAMENTO', valor_total: 6.5,
    loja: { id: 9, nome: 'Loja B' }, itens: [{ id: 8, nome: 'Tomate', quantidade: 2, valor_unitario: 3.25, valor_total: 6.5 }] });
  assert.equal(result.id, 70);
  assert.equal(result.valor_total, 6.5);
  assert.equal(result.itens[0].nome, 'Tomate');
  assert.equal(result.loja.nome, 'Loja B');
});

test('retorno de lista vazia e payload inesperado não quebra histórico', () => {
  assert.deepEqual(normalizeOrderList({ data: [] }), []);
  assert.deepEqual(normalizeOrderList({ error: { message: 'Erro' } }), []);
});

test('campos opcionais ausentes recebem padrões seguros', () => {
  const result = normalizeOrder({ id: 10, itens: null, loja: null, valor_total: 'invalid' });
  assert.equal(result.loja.nome, 'Loja');
  assert.equal(result.valor_total, 0);
  assert.deepEqual(result.itens, []);
  assert.equal(result.codigo, 'Pedido #10');
});

test('valor total não é refeito a partir dos itens', () => {
  const result = normalizeOrder({ id: 3, valor_total: 7.5,
    itens: [{ quantidade: 1, valor_unitario: 50, valor_total: 50 }] });
  assert.equal(result.valor_total, 7.5);
});

test('rótulos de status conhecidos e desconhecidos', () => {
  assert.equal(orderStatusLabel('AGUARDANDO_PAGAMENTO'), 'Aguardando pagamento');
  assert.equal(orderStatusLabel('PAGO'), 'Pago');
  assert.equal(orderStatusLabel('ENTREGUE'), 'Entregue');
  assert.equal(orderStatusLabel('INVALIDO'), 'Status indisponível');
});
