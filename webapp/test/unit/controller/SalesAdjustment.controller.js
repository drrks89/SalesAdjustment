/*global QUnit*/

sap.ui.define([
	"com/salesadj/salesadjustments/controller/SalesAdjustment.controller"
], function (Controller) {
	"use strict";

	QUnit.module("SalesAdjustment Controller");

	QUnit.test("I should test the SalesAdjustment controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
