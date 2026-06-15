sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/routing/History",
    "sap/ui/thirdparty/jquery"
], function (Controller, History, jQuery) {
    "use strict";

    return Controller.extend("supplier.ui.supplierui.controller.View1", {

    onInit: function () {
        var oViewModel = new sap.ui.model.json.JSONModel({
            isPanUploaded: false,
            isGstUploaded: false,
            isMsmeUploaded: false
        });

        this.getView().setModel(oViewModel, "viewModel");
    var oAvatar = this.byId("supplierAvatar");
    oAvatar.addEventDelegate({
        onAfterRendering: function () {
            var oDomRef = oAvatar.getDomRef();
            if (oDomRef) {
                oDomRef.style.border = "3px solid #3cb371";
                oDomRef.style.borderRadius = "50%";
                oDomRef.style.boxSizing = "border-box";
            }
        }
    });

    oAvatar.setSrc("img/profile.png");
    jQuery.sap.includeScript(
    sap.ui.require.toUrl("supplier/ui/supplierui/libs/pdfjs/pdf.min") + ".js",
    "pdfjs",
    function () {
        pdfjsLib.GlobalWorkerOptions.workerSrc =
            sap.ui.require.toUrl("supplier/ui/supplierui/libs/pdfjs/pdf.worker.min") + ".js";

        console.log("PDF.js loaded successfully");
    }
);
    },

onAfterRendering: function () {

    const aPanels = [
        this.byId("kycZoomPanel"),
        this.byId("bankZoomPanel")
    ];

    const oObserver = new IntersectionObserver(
        function (aEntries) {
            aEntries.forEach(function (oEntry) {
                if (oEntry.isIntersecting) {
                    oEntry.target.classList.add("active");
                } else {
                    oEntry.target.classList.remove("active");
                }
            });
        },
        {
            threshold: 0.5
        }
    );

    aPanels.forEach(function (oPanel) {
        if (oPanel && oPanel.getDomRef()) {
            oObserver.observe(oPanel.getDomRef());
        }
    });

},

        onKycUpload: function (oEvent) {

    var oFileUploader = oEvent.getSource();
    var sDocumentType = oFileUploader.getName();
    var oFile = oFileUploader.oFileUpload.files[0];

    if (!oFile) {
        return;
    }

    // Save attachment metadata in CAP
    var that = this;
    var oReader = new FileReader();

    oReader.onload = function (oLoadEvent) {

        var sContent = oLoadEvent.target.result;

        var oPayload = {
            documentType: sDocumentType,
            documentName: sDocumentType + " Document",
            fileName: oFile.name,
            mediaType: oFile.type,
            content: sContent
        };

        var oModel = that.getView().getModel();
        var oListBinding = oModel.bindList("/Attachments");
        oListBinding.create(oPayload);
    };

    oReader.readAsDataURL(oFile);

    // Show uploaded file name
    if (sDocumentType === "PAN") {
        this.byId("panFileName").setValue(oFile.name);
        this.getView().getModel("viewModel")
            .setProperty("/isPanUploaded", true);

    } else if (sDocumentType === "GST") {
        this.byId("gstFileName").setValue(oFile.name);
        this.getView().getModel("viewModel")
            .setProperty("/isGstUploaded", true);

    } else if (sDocumentType === "MSME") {
        this.byId("msmeFileName").setValue(oFile.name);
        this.getView().getModel("viewModel")
            .setProperty("/isMsmeUploaded", true);
    }

    // Read PDF and extract values
    var pdfReader = new FileReader();

    pdfReader.onload = function (e) {

        var typedArray = new Uint8Array(e.target.result);

        pdfjsLib.getDocument({
            data: typedArray
        }).promise.then(function (pdf) {

            var textPromises = [];

            for (var i = 1; i <= pdf.numPages; i++) {
                textPromises.push(
                    pdf.getPage(i).then(function (page) {
                        return page.getTextContent().then(function (content) {
                            return content.items.map(function (item) {
                                return item.str;
                            }).join(" ");
                        });
                    })
                );
            }

            Promise.all(textPromises).then(function (pagesText) {

                var fullText = pagesText.join(" ");

                if (sDocumentType === "PAN") {

                    var panMatch = fullText.match(/\b[A-Z]{5}[0-9]{4}[A-Z]\b/);
                    var aadhaarMatch = fullText.match(/\b[2-9]{1}[0-9]{3}\s?[0-9]{4}\s?[0-9]{4}\b/);

                    that.byId("panNo").setValue(
                        panMatch ? panMatch[0] : ""
                    );

                    that.byId("aadhaarNo").setValue(
                        aadhaarMatch ? aadhaarMatch[0] : ""
                    );

                } else if (sDocumentType === "GST") {

                    var gstMatch = fullText.match(/\b[0-9]{2}[A-Z0-9]{13}\b/);
                    var categoryMatch = fullText.match(
                        /(Regular|Composition|Composite|SEZ)/i
                    );

                    that.byId("gstNo").setValue(
                        gstMatch ? gstMatch[0] : ""
                    );

                    that.byId("gstCategory").setValue(
                        categoryMatch ? categoryMatch[0] : ""
                    );

                } else if (sDocumentType === "MSME") {

                    var msmeMatch = fullText.match(
                        /\bUDYAM-[A-Z]{2}-[0-9]{2}-[0-9]{7}\b/
                    );

                    var msmeCategory = fullText.match(
                        /(Micro|Small|Medium)/i
                    );

                    that.byId("msmeNo").setValue(
                        msmeMatch ? msmeMatch[0] : ""
                    );

                    that.byId("msmeCategory").setValue(
                        msmeCategory ? msmeCategory[0] : ""
                    );
                }

                sap.m.MessageToast.show("Document processed successfully");

            });

        }).catch(function (err) {
            console.error(err);
            sap.m.MessageToast.show("PDF read failed");
        });

    };

    pdfReader.readAsArrayBuffer(oFile);

},
        onDeletePan: function () {

            // Clear file name from UI
            this.byId("panFileName").setValue("");

            // Reset upload state
            var oViewModel = this.getView().getModel("viewModel");
            oViewModel.setProperty("/isPanUploaded", false);

            sap.m.MessageToast.show("PAN document removed");

        },
        onDeleteGst: function () {

            this.byId("gstFileName").setValue("");

            var oViewModel = this.getView().getModel("viewModel");
            oViewModel.setProperty("/isGstUploaded", false);

            sap.m.MessageToast.show("GST document removed");

        },
        onDeleteMsme: function () {

            this.byId("msmeFileName").setValue("");

            var oViewModel = this.getView().getModel("viewModel");
            oViewModel.setProperty("/isMsmeUploaded", false);

            sap.m.MessageToast.show("MSME document removed");

        },
        _loadBankDetails:       function () { /* load Bank fragment */ },
        _loadKYCDocuments:      function () { /* load Docs fragment */ },
        _loadVendorInformation: function () { /* load Vendor fragment */ }

    });
});