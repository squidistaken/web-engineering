export type Format = "json" | "csv";

export type UseChip =
  | "Online Transaction"
  | "Swipe Transaction"
  | "Chip Transaction";

export interface MerchantCreate {
  merchant_id: number;
  merchant_city?: string;
  merchant_state?: string;
  zip?: number;
  mcc: number;
  online: boolean;
}

export interface MerchantResponse {
  merchant_id: number;
  merchant_city: string | null;
  merchant_state: string | null;
  zip_code: number | null;
  mcc: number;
  online: boolean;
}

export interface TransactionCreate {
  client_id: number;
  card_id: number;
  amount: number;
  use_chip: UseChip;
  merchant_id: number;
}

export interface TransactionResponse {
  id: number;
  date: string;
  client_id: number;
  card_id: number;
  amount: number;
  use_chip: UseChip;
  merchant_id: number;
  errors: string[] | null;
}

export interface TransactionUpdate {
  amount?: number;
  use_chip?: UseChip;
  client_id?: number;
  card_id?: number;
  merchant_id?: number;
}

export interface TransactionWithMerchantResponse {
  transaction: TransactionResponse;
  merchant: MerchantResponse;
}

export interface TransactionAverageResponse {
  city: string;
  year: number;
  month: number;
  average_amount: number;
}

export interface TransactionTotalResponse {
  date: string;
  total_amount: number;
}
