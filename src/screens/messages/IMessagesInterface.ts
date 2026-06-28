// Define MessageItem Interface
export interface MessageItem {
  chat_group_id: string;
  name_nn: string;
  image?: string | null;
  last_message?: {
    content_nn?: string | null; // Add any other properties relevant to last_message here
    timestamp?: string | null;
    attachments?: Attachment[];
  } | null;
  unread_count?: number; // You can set this manually based on your logic
  time?: string;
}
export interface Attachment {
  attachment_id: string; // Unique ID for the attachment
  file: string; // URL of the attachment
  file_type: string; // Type of the file (e.g., 'audio', 'image', 'pdf')
}
// Define EventItem Interface
export interface EventItem {
  id: string;
  title: string;
  updated_dt: string;
  month: string;
  banner: string;
  description_nn: string;
  start_datetime: string;
  end_datetime: string;
  event_id: string;
  payment: any;
  created_dt: string;
  profile_fk: { name_nn: string; image: string };
  location_fk: { name_nn: string };
  members: [{ name_nn: string; image: string; profile_id: number }];
  attachments: [{ file_name: string; file: string }];
}
export interface FormattedDate {
  day: string | number;
  month: string | number;
  year: string | number;
}

// Define AnnouncementItem Interface
export interface AnnouncementItem {
  useParams(): { item: any };
  id: string;
  title: string;
  content: string;
  updated_dt: string;
  sender_details: { name_nn: string | null; image: string };
}
