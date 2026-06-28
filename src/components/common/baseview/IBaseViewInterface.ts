export interface BaseViewProps {
  children: React.ReactNode;
  loader: boolean;
  title?: string;
  bottomButton?: boolean;
  buttonTitle?: string;
  buttonDisabled?: boolean;
  buttonPress?: () => void;
  onBackButtonPress?: () => void;
}
