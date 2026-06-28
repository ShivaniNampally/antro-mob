export const KEY = "authentication";

export interface IAuthentication {
  authenticationEntity: any;
  basicUserDetails: any;
  isDetailsSubmitted: boolean;
  faceDetected: string;
  faceTooBig: string;
  detectionsList: string[];
  currentDetectionIndex: number;
  progressFill: number;
  processComplete: boolean;
  isNumberUpdated?: boolean;
}
