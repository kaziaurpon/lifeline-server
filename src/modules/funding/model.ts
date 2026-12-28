export interface FundingRecord {
  _id: string;
  contributorId: string;
  contributorName: string;
  amountMinor: number;
  currency: string;
  date: Date;
}
export interface CheckoutContributor {
  id: string;
  name: string;
  email: string;
}
