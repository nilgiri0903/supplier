namespace supplier;

entity Supplier {

    key ID                : UUID;

    supplierName          : String(100);
    businessEntity        : String(100);
    businessCategory      : String(100);
    vendorType            : String(50);
    department            : String(100);

    contactPerson         : String(100);
    mobileNo              : String(15);
    email                 : String(100);

    profileImage          : String(255);

    kyc                   : Composition of one KYCDetails
                                on kyc.supplier = $self;

    bank                  : Composition of one BankDetails
                                on bank.supplier = $self;

    documents             : Composition of many Attachments
                                on documents.supplier = $self;
}


entity KYCDetails {

    key ID                : UUID;

    supplier              : Association to Supplier;

    aadharNo              : String(12);
    panNo                 : String(10);
    gstNo                 : String(15);

    gstCategory           : String(50);

    msmeNo                : String(20);
    msmeCategory          : String(50);
}


entity BankDetails {

    key ID                : UUID;

    supplier              : Association to Supplier;

    bankName              : String(100);
    accountHolderName     : String(100);
    accountNo             : String(30);

    branchName            : String(100);
    branchCode            : String(20);

    ifscCode              : String(20);
}


entity Attachments {

    key ID                : UUID;

    supplier              : Association to Supplier;

    documentType          : String(30);    // PAN, GST, MSME, BANK
    documentName          : String(255);   // PAN Card, GST Certificate
    fileName              : String(255);   // pan.pdf
    mediaType             : String(100);   // application/pdf

    content               : LargeBinary
                                @Core.MediaType : mediaType;
}