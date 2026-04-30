/* global QUnit */
QUnit.config.autostart = false;

sap.ui.require(["com/salesadj/salesadjustments/test/integration/AllJourneys"
], function () {
	QUnit.start();
});
