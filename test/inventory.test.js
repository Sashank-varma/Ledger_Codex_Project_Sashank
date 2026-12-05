'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var inventory = require('../lib/inventory');
var orders = require('../lib/orders');

function product(stock, reserved) {
  return { id: 7, sku: 'SKU-7', name: 'Test Product', price: 100, stock: stock, reserved: reserved };
}

function routeLineItem(qty) {
  return { id: 7, sku: 'SKU-7', name: 'Test Product', hsn: '1006', price: 100, qty: qty };
}

test('CURRENT BEHAVIOUR: inventory.check allows exactly sellable stock and rejects more', function () {
  var products = [product(1, 0)];

  assert.equal(inventory.getSellableStock(products[0]), 1);
  assert.equal(inventory.check(products, [routeLineItem(1)]).ok, true);
  assert.equal(inventory.check(products, [routeLineItem(2)]).ok, false);
  assert.equal(inventory.check(products, [routeLineItem(0)]).ok, true);
});

test('CURRENT BEHAVIOUR: inventory.check allows the last unreserved unit', function () {
  var products = [product(4, 3)];

  assert.equal(inventory.getSellableStock(products[0]), 1);
  assert.equal(inventory.check(products, [routeLineItem(1)]).ok, true);
});

test('CURRENT BEHAVIOUR: cancelling a pending route-shaped order restores stock', function () {
  var item = routeLineItem(1);
  var db = {
    products: [product(4, 3)],
    orders: [{ id: 1001, status: 'pending', items: [item], paymentMode: 'cash', total: 100 }]
  };
  var before = { stock: db.products[0].stock, reserved: db.products[0].reserved };

  inventory.reserve(db.products, [item]);
  var afterReserve = { stock: db.products[0].stock, reserved: db.products[0].reserved };
  var result = orders.cancel(db, 1001, 'test cancellation');
  var afterCancel = { stock: db.products[0].stock, reserved: db.products[0].reserved };
  var secondCancel = orders.cancel(db, 1001, 'repeat cancellation');

  assert.deepEqual(before, { stock: 4, reserved: 3 });
  assert.deepEqual(afterReserve, { stock: 3, reserved: 3 });
  assert.equal(result.ok, true);
  assert.deepEqual(afterCancel, { stock: 4, reserved: 3 });
  assert.equal(secondCancel.ok, false);
  assert.deepEqual({ stock: db.products[0].stock, reserved: db.products[0].reserved }, afterCancel);
});

test('FIXED BEHAVIOUR: inventory.check allows exactly sellable stock but never more', function () {
  var oneAvailable = [product(1, 0)];
  var oneAfterReservations = [product(4, 3)];

  assert.equal(inventory.check(oneAvailable, [routeLineItem(1)]).ok, true);
  assert.equal(inventory.check(oneAvailable, [routeLineItem(2)]).ok, false);
  assert.equal(inventory.check(oneAfterReservations, [routeLineItem(1)]).ok, true);
});

test('FIXED BEHAVIOUR: cancelling a route-shaped pending order restores stock exactly once', function () {
  var item = routeLineItem(1);
  var db = {
    products: [product(4, 3)],
    orders: [{ id: 1001, status: 'pending', items: [item], paymentMode: 'cash', total: 100 }]
  };

  inventory.reserve(db.products, [item]);
  assert.deepEqual({ stock: db.products[0].stock, reserved: db.products[0].reserved }, { stock: 3, reserved: 3 });
  assert.equal(orders.cancel(db, 1001, 'test cancellation').ok, true);
  assert.deepEqual({ stock: db.products[0].stock, reserved: db.products[0].reserved }, { stock: 4, reserved: 3 });
  assert.equal(orders.cancel(db, 1001, 'repeat cancellation').ok, false);
  assert.deepEqual({ stock: db.products[0].stock, reserved: db.products[0].reserved }, { stock: 4, reserved: 3 });
});

