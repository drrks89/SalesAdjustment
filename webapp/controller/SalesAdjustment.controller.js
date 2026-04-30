sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/export/Spreadsheet",
    "sap/ui/export/library"
], (Controller,Spreadsheet,library) => {
    "use strict";

    return Controller.extend("com.salesadj.salesadjustments.controller.SalesAdjustment", {
        onInit() {
        },
        

        onGoPress: function () {
            var oTable = this.byId("salesAdjustmentTable");
            var that = this;
            var sBukrs = this.byId("companyCodeInput").getValue().trim();
            var oFromDate = this.byId("fromDatePicker").getDateValue();
            var oToDate = this.byId("toDatePicker").getDateValue();

            if (!sBukrs || !oFromDate || !oToDate) {
                sap.m.MessageToast.show("Please fill all filters");
                return;
            }

            var fnFormatToABAP = function (oDate) {
                var y = oDate.getFullYear();
                var m = ("0" + (oDate.getMonth() + 1)).slice(-2);
                var d = ("0" + oDate.getDate()).slice(-2);
                return y + m + d;
            };

            var sFrom = fnFormatToABAP(oFromDate);
            var sTo = fnFormatToABAP(oToDate);

            var sPath =
                "/ZC_Invoice_Sales(p_bukrs='" + sBukrs + 
                "',p_from='" +  sFrom + "',p_to='" + sTo + "')/Set";

            oTable.removeAllItems();

            oTable.bindItems({
                path: sPath,
                factory: function () {
                    return new sap.m.ColumnListItem({
                        cells: [
                            new sap.m.Text({ text: "{InvoiceNumber}" }),
                            new sap.m.Text({ text: "{InvoiceItem}" }),
                            new sap.m.Text({ text: "{Plant}" }),
                            new sap.m.Text({ text: "{PlantName}" }),
                            new sap.m.Text({ text: "{Division}" }),
                            new sap.m.Text({ text: "{DivisionName}" }),
                            new sap.m.Text({ text: "{Region}" }),
                            new sap.m.Text({ text: "{RegionName}" }),
                            new sap.m.Text({text: { 
                                    path: "OrderDate",
                                    type: "sap.ui.model.type.Date",
                                    formatOptions: {
                                        pattern: "dd-MM-yyyy"
                                    }
                                }
                            }),
                            new sap.m.Text({text: { 
                                    path: "InvoiceDate",
                                    type: "sap.ui.model.type.Date",
                                    formatOptions: {
                                        pattern: "dd-MM-yyyy"
                                    }
                                }
                            }),
                            new sap.m.Text({ text: "{InvoiceMonth}" }),
                            new sap.m.Input({
                                value: "{InvoiceYear}",
                                editable: "{= ${isEditable} === true }",
                                change: that.onInvoiceYearChange.bind(that)
                            }),
                            new sap.m.Input({ value: "{FY}", editable: false }),
                            new sap.m.Input({ value: "{Period}", editable: false }),
                            new sap.m.Text({text: { 
                                    path: "LRDate",
                                    type: "sap.ui.model.type.Date",
                                    formatOptions: {
                                        pattern: "dd-MM-yyyy"
                                    }
                                }
                            }),
                            new sap.m.Text({ text: "{MaterialNo}" }),
                            new sap.m.Text({ text: "{MaterialDesc}" }),
                            new sap.m.Text({ text: "{BatchNumber}" }),
                            new sap.m.Text({text: { 
                                    path: "ExpiryDate",
                                    type: "sap.ui.model.type.Date",
                                    formatOptions: {
                                        pattern: "dd-MM-yyyy"
                                    }
                                }
                            }),
                            new sap.m.Text({ text: "{CustomerNumber}" }),
                            new sap.m.Text({ text: "{CustomerName}" }),
                            new sap.m.Text({ text: "{ProductQty}" }),
                            new sap.m.Text({ text: "{ProductValue}" }),
                            new sap.m.Text({ text: "{ProductTaxAmount}" }),
                            new sap.m.Text({text: { 
                                    path: "ReceiptDate",
                                    type: "sap.ui.model.type.Date",
                                    formatOptions: {
                                        pattern: "dd-MM-yyyy"
                                    }
                                }
                            }),
                            new sap.m.Text({ text: "{PaymentTerms}" })
                        ]
                    });
                },
                templateShareable: false
            });
        },

        onCompanyCodeChange: function (oEvent) {
            var oInput = oEvent.getSource();
            var sValue = oInput.getValue();

            if (sValue.length > 4) {
                sap.m.MessageToast.show("Maximum length is 4");
                oInput.setValue(sValue.substring(0, 4));
            }
        },
        
        onEditPress: function () {
            var oTable = this.byId("salesAdjustmentTable");
            var aItems = oTable.getSelectedItems();

            if (!aItems.length) {
                sap.m.MessageToast.show("Select at least one row");
                return;
            }

            this._editEnabled = true; 

            aItems.forEach(function (oItem) {
                var oContext = oItem.getBindingContext();
                oContext.getModel().setProperty(oContext.getPath() + "/isEditable", true);
            });
        },

        onInvoiceYearChange: function (oEvent) {
            var oInput = oEvent.getSource();
            var sYear = oInput.getValue();

            if (!sYear || sYear.length !== 4) {
                return;
            }

            var oContext = oInput.getBindingContext();
            var oModel = oContext.getModel();
            var sPath = oContext.getPath();

            var oRow = oInput.getParent();
            var aCells = oRow.getCells();

            // Get Invoice Date
            var sInvoiceDate = aCells[9].getText();
            if (!sInvoiceDate) return;

            var parts = sInvoiceDate.split("-");
            var iMonth = parseInt(parts[1], 10);

            var iYear = parseInt(sYear, 10);

            // FY logic
            var sFY;
            if (iMonth >= 4) {
                sFY = iYear + "-" + (iYear + 1);
            } else {
                sFY = (iYear - 1) + "-" + iYear;
            }

            // Period logic
            var sPeriod = iMonth.toString().padStart(2, "0") + "-" + iYear;

            oModel.setProperty(sPath + "/InvoiceYear", sYear);
            oModel.setProperty(sPath + "/FY", sFY);
            oModel.setProperty(sPath + "/Period", sPeriod);

        },

        onSelectionChange: function (oEvent) {
            var oItem = oEvent.getParameter("listItem");
            var bSelected = oEvent.getParameter("selected");

            if (!this._editEnabled || !oItem) {
                return;
            }

            var oContext = oItem.getBindingContext();

            if (bSelected) {
                // new selection → editable true
                oContext.getModel().setProperty(oContext.getPath() + "/isEditable", true);
            } else {
                // unselect → editable false
                oContext.getModel().setProperty(oContext.getPath() + "/isEditable", false);
            }
        },

        _resetPage: function () {
            // Clear inputs
            this.byId("companyCodeInput").setValue("1000");
            this.byId("fromDatePicker").setValue("");
            this.byId("toDatePicker").setValue("");

            // Clear table
            var oTable = this.byId("salesAdjustmentTable");
            oTable.removeAllItems();
            oTable.removeSelections();

            // Reset edit flag
            this._editEnabled = false;
        },
        onSavePress: function () {
            var oTable = this.byId("salesAdjustmentTable");
            var aSelectedItems = oTable.getSelectedItems();

            if (!aSelectedItems.length) {
                sap.m.MessageToast.show("Select at least one row to save");
                return;
            }

            var oModel = this.getView().getModel("salesAdjModel");

            // Reusable success handler
            var fnSuccess = function (sMsg, oItem) {
                sap.m.MessageToast.show(sMsg);

                var oContext = oItem.getBindingContext();
                var sPath = oContext.getPath();

                oContext.getModel().setProperty(sPath + "/isEditable", false);
            };

            aSelectedItems.forEach(function (oItem) {
                var aCells = oItem.getCells();

                var sInvoiceNumber = aCells[0].getText();
                var sInvoiceItem = aCells[1].getText();

                var oPayload = {
                    Invoicenumber: sInvoiceNumber,
                    Invoiceitem: sInvoiceItem,
                    Invoiceyear: aCells[11].getValue(),
                    Fy: aCells[12].getValue(),
                    Period: aCells[13].getValue()
                };

                // Create
                oModel.create("/SalesAdjSet", oPayload, {
                    success: function () {
                        fnSuccess(
                            "Created: " + sInvoiceNumber + " / " + sInvoiceItem,
                            oItem
                        );
                    },
                    error: function (oError) {

                        // If already exists → Update
                        if (oError.statusCode === 409 || oError.statusCode === 400) {

                            var sUpdatePath = `/SalesAdjSet(Invoicenumber='${sInvoiceNumber}',Invoiceitem='${sInvoiceItem}')`;

                            oModel.update(sUpdatePath, oPayload, {
                                merge: true,
                                success: function () {
                                    fnSuccess(
                                        "Updated: " + sInvoiceNumber + " / " + sInvoiceItem,
                                        oItem
                                    );
                                },
                                error: function (oErr2) {
                                    console.error(oErr2);
                                    sap.m.MessageBox.error(
                                        "Update failed: " + sInvoiceNumber + " / " + sInvoiceItem
                                    );
                                }
                            });

                        } else {
                            console.error(oError);
                            sap.m.MessageBox.error(
                                "Save failed: " + sInvoiceNumber + " / " + sInvoiceItem
                            );
                        }
                    }
                });
            });

            // Disable edit for all selected rows (final safety)
            aSelectedItems.forEach(function (oItem) {
                var oContext = oItem.getBindingContext();
                oContext.getModel().setProperty(oContext.getPath() + "/isEditable", false);
            });

            oTable.removeSelections();
        },

        onExportPress: function () {
            var oTable = this.byId("salesAdjustmentTable");
            var oBinding = oTable.getBinding("items");

            if (!oBinding) {
                sap.m.MessageToast.show("No data to export");
                return;
            }

            var aCols = [
                { label: "Invoice Number", property: "InvoiceNumber" },
                { label: "Invoice Item", property: "InvoiceItem" },
                { label: "Plant", property: "Plant" },
                { label: "Plant Name", property: "PlantName" },
                { label: "Division", property: "Division" },
                { label: "Division Name", property: "DivisionName" },
                { label: "Region", property: "Region" },
                { label: "Region Name", property: "RegionName" },
                { label: "Order Date", property: "OrderDate", type: "date" },
                { label: "Invoice Date", property: "InvoiceDate", type: "date" },
                { label: "Invoice Month", property: "InvoiceMonth" },
                { label: "Invoice Year", property: "InvoiceYear" },
                { label: "FY", property: "FY" },
                { label: "Period", property: "Period" },
                { label: "LR Date", property: "LRDate", type: "date" },
                { label: "Material No", property: "MaterialNo" },
                { label: "Material Desc", property: "MaterialDesc" },
                { label: "Batch Number", property: "BatchNumber" },
                { label: "Expiry Date", property: "ExpiryDate", type: "date" },
                { label: "Customer Number", property: "CustomerNumber" },
                { label: "Customer Name", property: "CustomerName" },
                { label: "Product Qty", property: "ProductQty", type: "number" },
                { label: "Product Value", property: "ProductValue", type: "number" },
                { label: "Product Tax Amount", property: "ProductTaxAmount", type: "number" },
                { label: "Receipt Date", property: "ReceiptDate", type: "date" },
                { label: "Payment Terms", property: "PaymentTerms" }
            ];

            var oSettings = {
                workbook: {
                    columns: aCols
                },
                dataSource: oBinding,
                fileName: "Sales_Adjustment.xlsx"
            };

            var oSpreadsheet = new Spreadsheet(oSettings);
            oSpreadsheet.build().finally(function () {
                oSpreadsheet.destroy();
            });
        }

    });
});