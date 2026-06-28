import { Animated } from "react-native";

export interface Attachment {
  attachment_id: string;
  file: string;
  file_type: string;
  uri: string;
  type: string;
  video_thumbnail: string;
  video_length: number;
}

export interface Message {
  id: string;
  loader: boolean;
  attachments: Attachment[];
  chat_group_fk: string;
  content_nn: string;
  message_id: string;
  profile_picture: string;
  read_by: number[];
  sender_user_id: string;
  sender_name: string;
  timestamp: string;
  message_type: string;
  reply_to_fk?: {
    message_id: string;
    sender_name: string;
    content_nn: string;
  };
}
export interface FileDocument {
  name: string;
  size: number;
  type: string;
  uri: string;
  fileName: string;
  fileSize: string;
}

export interface ReplyMessageProps {
  replyingMessage: Message | null;
}

export interface MessageProps {
  item: Message;
  index: number;
  userId: number;
  isPlaying: boolean;
  currentPlaying: string | null;
  translateX: Animated.Value;
}

export interface AttachmentProps {
  attachments: Attachment[];
  content: string;
  timestamp: string;
  handleImagePress: (uri: string) => void;
  handleVideoPress: (uri: string, length: number) => void;
  handleFileDownload: (fileUrl: string) => void;
  handlePlayAudio: (audioUri: string) => void;
  isPlaying: boolean;
  currentPlaying: string | null;
}

export interface MediaModalProps {
  imageUri: string | null;
  videoUri: string | null;
  handleBackAction: () => void;
  setImageUri: (uri: string | null) => void;
  setVideoUri: (uri: string | null) => void;
}
