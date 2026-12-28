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
  donorName?: string;
  donorEmail?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface RequestParticipant {
  name: string;
  email: string;
}
export interface RequestInput {
  recipientName: string;
  district: string;
  upazila: string;
  hospital: string;
  address: string;
  bloodGroup: string;
  date: string;
  time: string;
  message: string;
}
