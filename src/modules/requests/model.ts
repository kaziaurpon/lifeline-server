export interface DonationRequest {
  id: string;
  recipientName: string;
  district: string;
  upazila: string;
  hospital: string;
  address: string;
  bloodGroup: string;
  date: string;
  time: string;
  message: string;
  requesterName: string;
  requesterEmail: string;
  status: "pending" | "inprogress" | "done" | "canceled";
}
