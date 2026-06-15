using supplier from '../db/schema';

service SupplierService {

    entity Suppliers   as projection on supplier.Supplier;
    entity KYCDetails  as projection on supplier.KYCDetails;
    entity BankDetails as projection on supplier.BankDetails;
    entity Attachments as projection on supplier.Attachments;

  action uploadDocument(
        documentType : String,
        fileName     : String
    ) returns String;
}