const cds = require("@sap/cds");

module.exports = cds.service.impl(async function () {

    this.after("CREATE", "Attachments", async (data, req) => {

        console.log("======== EVENT TRIGGERED ========");
        console.log(data);

        console.log("Document Type :", data.documentType);
        console.log("File Name     :", data.fileName);
        console.log("Media Type    :", data.mediaType);
        console.log("Content Type  :", typeof data.content);
        console.log("Content       :", data.content);

        if (data.content) {

            const chunks = [];

            for await (const chunk of data.content) {
                console.log("Chunk Received:", chunk.length);
                chunks.push(chunk);
            }

            const pdfBuffer = Buffer.concat(chunks);

            console.log("PDF Size:", pdfBuffer.length);
        }

    });

});