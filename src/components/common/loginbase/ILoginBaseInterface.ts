export interface LoginBaseProps {
  title?: string;
  children?: any;
  loader: boolean;
  backButtonPress?: () => void;
  showBackButton?: boolean;
}
