export interface DocumentItem {
  document_id: number;
  file_name: string;
  file_size: number;
  created_dt: string;
  file: string;
}

export interface Section {
  title: string;
  data: DocumentItem[];
}

export interface DocumentsScreenProps {
  navigation: any;
}
