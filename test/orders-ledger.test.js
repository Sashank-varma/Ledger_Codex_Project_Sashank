'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var orders = require('../lib/orders');
var dates = require('../lib/dates');
var ledger = require('../lib/ledger');

function makeDb() {
  return {
    orders: [
      { id: 1, date: '15/03/2022' },
      { id: 2, date: '30/01/2022' },
      { id: 3, date: '28/12/2021' }
    ]
  };
}

function makeCustomerDb() {
  return {
    customers: [{
      id: 1,
      name: 'Meera Joshi',
      openingBalance: 0,
      totalBilled: 2432.01,
      totalSettled: 1200,
      balance: 1232.01
    }],
    settlements: [],
    nextSettlementId: 501
  };
}

test('CURRENT BEHAVIOUR: orders.list sorts DD/MM/YYYY dates by real calendar order', function () {
  var result = orders.list(makeDb());

  assert.deepEqual(result.map(function (order) { return order.id; }), [1, 2, 3]);
});

test('CURRENT BEHAVIOUR: orders.list filters dates using normalized calendar keys', function () {
  var db = makeDb();
  var fromResult = orders.list(db, { from: '2022-02-01' });
  var toResult = orders.list(db, { to: '2022-02-28' });
  var rangeResult = orders.list(db, { from: '2022-01-01', to: '2022-02-28' });

  assert.deepEqual(fromResult.map(function (order) { return order.id; }), [1]);
  assert.deepEqual(toResult.map(function (order) { return order.id; }), [2, 3]);
  assert.deepEqual(rangeResult.map(function (order) { return order.id; }), [2]);
});

test('CURRENT BEHAVIOUR: dates.normalizeDateKey returns a validated sortable ISO key', function () {
  assert.equal(dates.normalizeDateKey('2022-03-15'), '2022-03-15');
  assert.equal(dates.normalizeDateKey('15/03/2022'), '2022-03-15');
  assert.equal(dates.normalizeDateKey('2022-3-5'), '2022-03-05');
  assert.equal(dates.normalizeDateKey('not-a-date'), '');
});

test('CURRENT BEHAVIOUR: numeric Khata settlement reduces Meera balance by the amount', function () {
  var db = makeCustomerDb();
  var result = ledger.recordSettlement(db, 1, 500, 'cash', 'payment');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('CURRENT BEHAVIOUR: string Khata settlement is converted before updating balance', function () {
  var db = makeCustomerDb();
  var result = ledger.recordSettlement(db, 1, '500', 'cash', 'payment');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('CURRENT BEHAVIOUR: zero, negative and non-numeric settlements are rejected', function () {
  var zeroDb = makeCustomerDb();
  var negativeDb = makeCustomerDb();
  var textDb = makeCustomerDb();
  var zero = ledger.recordSettlement(zeroDb, 1, 0, 'cash', 'zero');
  var negative = ledger.recordSettlement(negativeDb, 1, -500, 'cash', 'negative');
  var text = ledger.recordSettlement(textDb, 1, 'not-a-number', 'cash', 'invalid');

  assert.equal(zero.ok, false);
  assert.equal(zeroDb.customers[0].totalSettled, 1200);
  assert.equal(negative.ok, false);
  assert.equal(negativeDb.customers[0].totalSettled, 1200);
  assert.equal(text.ok, false);
  assert.equal(textDb.customers[0].totalSettled, 1200);
  assert.equal(textDb.customers[0].balance, 1232.01);
  assert.equal(textDb.settlements.length, 0);
});


test('FIXED BEHAVIOUR: orders are sorted and filtered by real calendar dates', function () {
  var db = makeDb();
  var all = orders.list(db);
  var from = orders.list(db, { from: '2022-02-01' });
  var to = orders.list(db, { to: '2022-02-28' });
  var range = orders.list(db, { from: '2022-01-01', to: '2022-02-28' });

  assert.deepEqual(all.map(function (order) { return order.id; }), [1, 2, 3]);
  assert.deepEqual(from.map(function (order) { return order.id; }), [1]);
  assert.deepEqual(to.map(function (order) { return order.id; }), [2, 3]);
  assert.deepEqual(range.map(function (order) { return order.id; }), [2]);
});

test('FIXED BEHAVIOUR: date keys sort valid supported formats and reject malformed dates', function () {
  assert.equal(dates.normalizeDateKey('2022-03-15'), '2022-03-15');
  assert.equal(dates.normalizeDateKey('15/03/2022'), '2022-03-15');
  assert.equal(dates.normalizeDateKey('2022-3-5'), '2022-03-05');
  assert.equal(dates.normalizeDateKey('not-a-date'), '');
});

test('FIXED BEHAVIOUR: numeric string settlement reduces balance and invalid amounts are rejected', function () {
  var db = makeCustomerDb();
  var result = ledger.recordSettlement(db, 1, '500', 'cash', 'payment');

  assert.equal(result.ok, true);
  assert.equal(typeof result.customer.totalSettled, 'number');
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);

  [0, -500, 'not-a-number'].forEach(function (amount) {
    var invalidDb = makeCustomerDb();
    var invalid = ledger.recordSettlement(invalidDb, 1, amount, 'cash', 'invalid');

    assert.equal(invalid.ok, false);
    assert.equal(invalidDb.customers[0].totalSettled, 1200);
    assert.equal(invalidDb.customers[0].balance, 1232.01);
    assert.equal(invalidDb.settlements.length, 0);
  });
});


