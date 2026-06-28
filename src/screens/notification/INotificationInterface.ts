export interface Notifications {
  notification_id: string | number;
  title: string;
  content: string;
  created_dt: string;
  is_read_ind: boolean;
  type: string;
  type_id: string;
}
export interface Sender {
  image: string;
  antro_id: number;
  alias_nn: string;
}
export interface PendingRequest {
  verification_id: string;
  created_dt: string;
  updated_dt: string;
  status: string;
  receiver_name: string;
  is_read_ind: boolean;
  sender_fk: Sender;
  is_reverse: boolean;
}
