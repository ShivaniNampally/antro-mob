import { NativeModules, Platform } from 'react-native';

const { FaceLoginModule } = NativeModules;

export interface FaceLoginResult {
  success: boolean;
  otp?: string;
  selfieUri?: string; // URI of captured selfie from step 6
}

export async function launchFaceLogin(): Promise<FaceLoginResult> {
  if (!FaceLoginModule || typeof FaceLoginModule.startFaceLogin !== 'function') {
    throw new Error('FaceLoginModule is not linked properly');
  }
  
  console.log(`🚀 Launching Face Login on ${Platform.OS}`);
  const result = await FaceLoginModule.startFaceLogin();
  console.log(`📱 Face Login completed on ${Platform.OS}:`, result);
  
  return result;
} 