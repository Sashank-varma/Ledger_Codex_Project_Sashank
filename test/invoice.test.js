'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

var orders = [
  {
    id: 1001,
    coupon: '',
    items: [
      { id: 'rice', name: 'Rice', sku: 'RICE', hsn: '1006', gstRate: 5, price: 100, qty: 2 },
      { id: 'ghee', name: 'Ghee', sku: 'GHEE', hsn: '0405', gstRate: 12, price: 200, qty: 1 }
    ]
  },
  {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      { id: 'rice', name: 'Rice', sku: 'RICE', hsn: '1006', gstRate: 5, price: 300, qty: 2 },
      { id: 'tea', name: 'Tea', sku: 'TEA', hsn: '0902', gstRate: 18, price: 200, qty: 1 }
    ]
  },
  {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { id: 'rice', name: 'Rice', sku: 'RICE', hsn: '1006', gstRate: 5, price: 1000, qty: 2 },
      { id: 'ghee', name: 'Ghee', sku: 'GHEE', hsn: '0405', gstRate: 12, price: 240, qty: 1 }
    ]
  },
  {
    id: 1008,
    coupon: '',
    items: [
      { id: 'tea', name: 'Tea', sku: 'TEA', hsn: '0902', gstRate: 18, price: 250, qty: 2 },
      { id: 'coffee', name: 'Coffee', sku: 'COFFEE', hsn: '0901', gstRate: 18, price: 150, qty: 1 }
    ]
  }
];

test('CURRENT BEHAVIOUR: #1001 invoice applies each item GST slab to full line', function () {
  var order = orders[0];
  var figures = invoice.computeInvoiceFigures(order);
  var checkout = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(
    { subtotal: figures.subtotal, discount: figures.discount, tax: figures.tax, cgst: figures.cgst, sgst: figures.sgst, total: figures.total },
    { subtotal: 400, discount: 0, tax: 34, cgst: 17, sgst: 17, total: 434 }
  );
  assert.equal(figures.rows[0].gstPercent, 5);
  assert.equal(figures.rows[1].gstPercent, 12);
  assert.equal(checkout.subtotal, 400);
  assert.equal(checkout.tax, 34);
  assert.equal(checkout.total, 434);
});

test('CURRENT BEHAVIOUR: #1002 invoice uses checkout discount before tax', function () {
  var order = orders[1];
  var figures = invoice.computeInvoiceFigures(order);
  var checkout = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(
    { subtotal: figures.subtotal, discount: figures.discount, tax: figures.tax, total: figures.total },
    { subtotal: 800, discount: 80, tax: 59.4, total: 779.4 }
  );
  assert.equal(checkout.discount, 80);
  assert.equal(checkout.tax, 59.4);
  assert.equal(checkout.total, 779.4);
});

test('CURRENT BEHAVIOUR: #1004 invoice applies the ₹150 coupon cap before tax', function () {
  var order = orders[2];
  var figures = invoice.computeInvoiceFigures(order);
  var checkout = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(
    { subtotal: figures.subtotal, discount: figures.discount, tax: figures.tax, total: figures.total },
    { subtotal: 2240, discount: 150, tax: 120.17, total: 2210.17 }
  );
  assert.equal(checkout.discount, 150);
  assert.equal(checkout.tax, 120.17);
  assert.equal(checkout.total, 2210.17);
});

test('CURRENT BEHAVIOUR: #1008 invoice agrees with checkout for all 18% items', function () {
  var order = orders[3];
  var figures = invoice.computeInvoiceFigures(order);
  var checkout = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(
    { subtotal: figures.subtotal, discount: figures.discount, tax: figures.tax, total: figures.total },
    { subtotal: 650, discount: 0, tax: 117, total: 767 }
  );
  assert.equal(checkout.subtotal, 650);
  assert.equal(checkout.tax, 117);
  assert.equal(checkout.total, 767);
});


test('CURRENT BEHAVIOUR: invoice matches checkout totals and per-line GST after coupon allocation', function () {
  orders.forEach(function (order) {
    var figures = invoice.computeInvoiceFigures(order);
    var checkout = pricing.computeTotals(order.items, order.coupon);

    assert.equal(figures.subtotal, checkout.subtotal, 'order #' + order.id + ' subtotal');
    assert.equal(figures.discount, checkout.discount, 'order #' + order.id + ' discount');
    assert.equal(figures.tax, checkout.tax, 'order #' + order.id + ' GST');
    assert.equal(figures.cgst, checkout.cgst, 'order #' + order.id + ' CGST');
    assert.equal(figures.sgst, checkout.sgst, 'order #' + order.id + ' SGST');
    assert.equal(figures.total, checkout.total, 'order #' + order.id + ' total');
    figures.rows.forEach(function (row, index) {
      assert.equal(row.gstPercent, checkout.lines[index].gstPercent, 'order #' + order.id + ' GST slab');
      assert.equal(row.lineTax, checkout.lines[index].tax, 'order #' + order.id + ' line GST');
    });
  });
});


