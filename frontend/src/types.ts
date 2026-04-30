export type Photo = {
  id: number;
  employeeId: string;
  matricula?: string;
  brand?: string;
  productName?: string;
  model?: string;
  registrationCode?: string;
  serialNumber?: string;
  location?: string;
  classification?: string;
  imageBase64?: string;
  capturedAt: string;
  createdAt: string;
};
