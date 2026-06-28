export default interface IModalProps {
  isModalVisible: boolean;
  child: any;
  backPress?: () => void;
}
