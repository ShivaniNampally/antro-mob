// import * as React from "react";
// import { useEffect, useRef, useState } from "react";
// import * as FaceDetector from "expo-face-detector";
// import { useIsFocused } from "@react-navigation/native";
// import { AutoFocus, Camera, FaceDetectionResult } from "expo-camera";
// import {
//   BackHandler,
//   Dimensions,
//   ScrollView,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from "react-native";
// import { AnimatedCircularProgress } from "react-native-circular-progress";
// import MaskedView from "@react-native-masked-view/masked-view";
// import axios from "axios";
// import LinearGradient from "react-native-linear-gradient";
// import { useDispatch, useSelector } from "react-redux";

// import { contains, Rect } from "../../utils/cameraUtils/contains";
// import { styles } from "./styles";
// import { Loader } from "../../components";
// import { Config as Configuration } from "../../api/config";
// import {
//   setCurrentIndex,
//   setFaceDetected,
//   setFaceTooBig,
// } from "../../redux/reducers/authentication";
// import { SCREEN_NAMES } from "../../constants";
// import Modal from "../../components/modal";
// import {
//   setAccessToken,
//   setIsLoggedIn,
//   setRefreshToken,
//   setUserData,
// } from "../../redux/reducers/login";
// import { normalize } from "../../utils/normalize";
// import Texts from "../../constants/texts";
// import { appColor } from "../../constants/colors";
// import { Detection, FaceDetection } from "./ICameraInterface";

// const { width: windowWidth } = Dimensions.get("window");

// const PREVIEW_SIZE = 350;
// const PREVIEW_RECT: Rect = {
//   minX: (windowWidth - PREVIEW_SIZE) / 2,
//   minY: 50,
//   width: PREVIEW_SIZE,
//   height: PREVIEW_SIZE,
// };

// const detections: Record<string, Detection> = {
//   BLINK: {
//     instruction: "Blink both eyes twice and move your head",
//     minProbability: 0.3,
//   },
//   ZOOM_OUT: { instruction: "Zoom out your face", minProbability: 0.3 },
//   DETECT_FACE_DEPTH: { instruction: "Scaning your face", minProbability: 0.3 },
// };

// const InstructionsText = {
//   initialPrompt: "Position your face straight in the circle",
//   performActions: "Keep the device still and perform the following actions",
//   tooClose: "You're too close. Hold the device further.",
// };

// const errorReasons = [
//   "Face alignment appears off. Please ensure your face is positioned straight.",
//   "Warning: Face may not be clearly visible. Adjust camera positioning if needed.",
//   "Face might be shaken or image might be blurred.",
// ];

// const CameraScreen = ({ navigation, route }: any) => {
//   const dispatch = useDispatch();
//   const { basicDetails, isDynamic, identificationDetails, comingFrom } =
//     route?.params;
//   const cameraRef = useRef(null);
//   const isFocused = useIsFocused();
//   const [userIdentity, setUserIdentity] = useState(null);
//   const [cameraPermission, setCameraPermission] = useState(false);
//   const [instruction, setInstruction] = useState(
//     "Blink both eyes twice and move your head"
//   );
//   const [showErrorModal, setShowErrorModal] = useState(false);
//   const [showAnimes, setShowAnimes] = useState(false);
//   const [image, setImage] = useState<null>(null);
//   const [isLoading, setIsLoading] = useState(false);

//   const detectionState = useSelector(
//     (state: { authentication: any }) => state.authentication
//   );

//   useEffect(() => {
//     if (isFocused) {
//       startCamera();
//     }
//   }, [isFocused]);

//   const startCamera = async () => {
//     const { status } = await Camera.requestCameraPermissionsAsync();
//     if (status == "granted") {
//       setCameraPermission(true);
//     } else {
//       startCamera();
//       setCameraPermission(false);
//     }
//   };

//   useEffect(() => {
//     if (isDynamic) {
//       setUserIdentity(identificationDetails);
//     }
//     dispatch(setCurrentIndex(0));
//   }, []);

//   const calculateDistanceBetweenEyes = (face: FaceDetection): number | null => {
//     const fixedEyeDistanceRatio = 0.25;
//     const faceWidth = face.bounds.size.width;
//     const estimatedEyeDistance = faceWidth * fixedEyeDistanceRatio;
//     return estimatedEyeDistance;
//   };

//   const calculateNoseParameters = (
//     face: FaceDetection
//   ): { noseRatio: number; noseDepth: number } | null => {
//     const fixedNoseRatio = 0.2;
//     const fixedNoseDepthRatio = 0.3;
//     const faceHeight = face.bounds.size.height;
//     const faceWidth = face.bounds.size.width;
//     const estimatedNoseRatio = faceHeight * fixedNoseRatio;
//     const estimatedNoseDepth = faceWidth * fixedNoseDepthRatio;

//     return { noseRatio: estimatedNoseRatio, noseDepth: estimatedNoseDepth };
//   };

//   const onFacesDetected = async (result: FaceDetectionResult) => {
//     if (result.faces.length !== 1) {
//       dispatch(setFaceDetected("no"));
//       return;
//     }

//     let successResponse = false;

//     //@ts-ignore
//     const face: FaceDetection = result.faces[0];
//     const faceRect: Rect = {
//       minX: face.bounds.origin.x,
//       minY: face.bounds.origin.y,
//       width: face.bounds.size.width,
//       height: face.bounds.size.height,
//     };

//     const edgeOffset = 50;
//     const faceRectSmaller: Rect = {
//       width: faceRect.width - edgeOffset,
//       height: faceRect.height - edgeOffset,
//       minY: faceRect.minY + edgeOffset / 2,
//       minX: faceRect.minX + edgeOffset / 2,
//     };
//     const previewContainsFace = contains({
//       outside: PREVIEW_RECT,
//       inside: faceRectSmaller,
//     });

//     if (!previewContainsFace) {
//       dispatch(setFaceDetected("no"));
//       return;
//     }
//     const faceMaxSize = PREVIEW_SIZE - 90;
//     if (detectionState.faceDetected === "no") {
//       if (faceRect.width >= faceMaxSize && faceRect.height >= faceMaxSize) {
//         dispatch(setFaceTooBig("yes"));
//         return;
//       }
//       if (detectionState.faceTooBig === "yes") {
//         dispatch(setFaceTooBig("no"));
//       }
//     }

//     if (detectionState.faceDetected === "no") {
//       dispatch(setFaceDetected("yes"));
//     }

//     const detectionAction =
//       detectionState.detectionsList[detectionState.currentDetectionIndex];

//     if (detectionAction == "BLINK") {
//       const leftEyeClosed =
//         face.leftEyeOpenProbability <= detections.BLINK.minProbability;
//       const rightEyeClosed =
//         face.rightEyeOpenProbability <= detections.BLINK.minProbability;
//       if (leftEyeClosed && rightEyeClosed) {
//         // dispatch(setNextDetection());
//         // setInstruction("Zoom out your face");
//         performCameraAction(successResponse);
//       }
//     }
//     // else if (detectionAction == "ZOOM_OUT") {
//     //   const maxFaceSize = 0.7 * PREVIEW_SIZE;
//     //   const minFaceSize = 0.3 * PREVIEW_SIZE;

//     //   const isFaceTooClose =
//     //     faceRect.width <= minFaceSize && faceRect.height <= minFaceSize;
//     //   const isFaceTooBig =
//     //     faceRect.width >= maxFaceSize || faceRect.height >= maxFaceSize;

//     //   if (isFaceTooClose || isFaceTooBig) {
//     //     const newInstruction = isFaceTooClose
//     //       ? "Hold the device further"
//     //       : "Zoom out your face";

//     //     setTimeout(() => {
//     //       setInstruction(newInstruction);
//     //       dispatch(setFaceDetected("no"));
//     //     }, 2000);
//     //   } else {
//     //     setTimeout(() => {
//     //       setProgressFill(66.5);
//     //       dispatch(setNextDetection());
//     //       setInstruction("Detecting Live Face");
//     //     }, 2000);
//     //   }
//     // } else if (detectionAction == "DETECT_FACE_DEPTH") {
//     //   const minDepthProbability = 0.2;
//     //   const maxRollAngle = 15;
//     //   const minFaceWidthToEyeDistanceRatio = 1.5;
//     //   const isRollAngleAcceptable = Math.abs(face.rollAngle) <= maxRollAngle;
//     //   const faceArea = face.bounds.size.width * face.bounds.size.height;
//     //   const maxFaceArea = PREVIEW_SIZE * PREVIEW_SIZE;
//     //   const depthProbability = faceArea / maxFaceArea;
//     //   const isDepthProbabilityAcceptable =
//     //     depthProbability >= minDepthProbability;

//     //   const faceWidth = face.bounds.size.width;
//     //   const minNoseDepth = 0.1;
//     //   const maxNoseDepth = 70;
//     //   const noseParameters = calculateNoseParameters(face);
//     //   const eyeDistance: any = calculateDistanceBetweenEyes(face);
//     //   const widthToEyeDistanceRatio = faceWidth / eyeDistance;
//     //   const isDepthProbabilitesAcceptable =
//     //     widthToEyeDistanceRatio >= minFaceWidthToEyeDistanceRatio;
//     //   if (
//     //     isRollAngleAcceptable &&
//     //     isDepthProbabilityAcceptable &&
//     //     isDepthProbabilitesAcceptable &&
//     //     noseParameters &&
//     //     noseParameters.noseDepth >= minNoseDepth &&
//     //     noseParameters.noseDepth <= maxNoseDepth
//     //   ) {
//     //     setProgressFill(100);
//     //     dispatch(setNextDetection());
//     //     setInstruction("Procedure Finished");
//     //     const pic = await cameraRef.current?.takePictureAsync();
//     //     if (pic) {
//     //       uploadCapturedImage(pic?.uri);
//     //     }
//     //   }
//     // }
//   };

//   const performCameraAction = async (successResponse: boolean) => {
//     if (!successResponse) {
//       const localImg = await cameraRef?.current?.takePictureAsync();
//       setImage(localImg);
//     }
//     setImmediate(() => {
//       successResponse = true;
//       if (image !== null && image !== undefined && successResponse) {
//         if (comingFrom == "registration" || comingFrom == "corporate")
//           uploadCapturedImage(image?.uri);
//         else if (comingFrom == "normalLogin")
//           uploadLoginProcessImage(image?.uri);
//       }
//     });
//   };

//   const loopSubmitActions = () => {
//     if (showAnimes) {
//       setTimeout(() => {
//         setInstruction("Working on your request!");
//       }, 2000);
//       setTimeout(() => {
//         setInstruction("Please be Patient!");
//       }, 2000);
//       setTimeout(() => {
//         setInstruction("We are working on it!");
//       }, 2000);
//     }
//   };

//   const resubmitActions = () => {
//     if (comingFrom == "corporate") {
//       if (isDynamic) {
//         navigation.navigate(SCREEN_NAMES.login, {
//           isFrom: "deeplink",
//           link: route?.params?.link,
//           data: basicDetails,
//         });
//         cameraRef?.current?.resumePreview();
//         setUserIdentity(null);
//         setShowErrorModal(false);
//       }
//     } else if (comingFrom == "registration") {
//       cameraRef?.current?.resumePreview();
//       setUserIdentity(null);
//       setShowErrorModal(false);
//       navigation.navigate(SCREEN_NAMES.registration, {
//         type: "Register",
//         isVerified: route?.params?.isVerified,
//       });
//     } else if (comingFrom == "normalLogin") {
//       navigation.navigate(SCREEN_NAMES.login, {
//         isFrom: "normal",
//         link: route?.params?.link,
//         data: basicDetails,
//       });
//       cameraRef?.current?.resumePreview();
//       setUserIdentity(null);
//       setShowErrorModal(false);
//     }
//   };

//   useEffect(() => {
//     const backAction = () => {
//       if (comingFrom == "corporate") {
//         navigation.goBack();
//       } else if (comingFrom == "registration") {
//         navigation.navigate(SCREEN_NAMES.registration, {
//           type: "Register",
//           isVerified: route?.params?.isVerified,
//         });
//       } else if (comingFrom == "normalLogin") {
//         navigation?.goBack();
//       }
//       return true;
//     };
//     const backHandler = BackHandler.addEventListener(
//       "hardwareBackPress",
//       backAction
//     );
//     return () => backHandler.remove();
//   }, []);

//   const uploadLoginProcessImage = async (photo: any) => {
//     setIsLoading(true);
//     const formData = new FormData();
//     if (basicDetails?.type == "email") {
//       formData.append("email", basicDetails?.email);
//     } else if (basicDetails?.type == "phone") {
//       formData.append("phone_number", basicDetails?.email);
//     }
//     formData.append("otp", Number(basicDetails?.otp));
//     formData.append("image_file", {
//       uri: photo,
//       name: "photo.jpg",
//       type: "image/jpg",
//     });
//     setShowAnimes(true);
//     loopSubmitActions();
//     await axios({
//       url: Configuration.BaseURL + Configuration.EndPoints.LoginOTPNewMethod,
//       method: "POST",
//       data: formData,
//       headers: {
//         Accept: "application/json",
//         "Content-Type": "multipart/form-data",
//         "cache-control": "no-cache",
//       },
//       transformRequest: (data, headers) => {
//         return formData;
//       },
//     })
//       .then((response: any) => {
//         if (response?.status == 200) {
//           dispatch(setAccessToken(response?.data?.access));
//           dispatch(setRefreshToken(response?.data?.refresh));
//           dispatch(setUserData(response?.data?.user_data));
//           dispatch(setIsLoggedIn(true));
//           navigation.navigate(SCREEN_NAMES.home);
//         } else {
//           setShowErrorModal(true);
//           setIsLoading(false);
//         }
//       })
//       .catch((err: any) => {
//         setShowErrorModal(true);
//         setIsLoading(false);
//         setShowAnimes(false);
//       });
//   };

//   const uploadCapturedImage = async (photo: any) => {
//     setIsLoading(true);
//     const formData = new FormData();
//     formData.append("first_name", basicDetails?.first_name);
//     formData.append("last_name", basicDetails?.last_name);
//     formData.append("date_of_birth", basicDetails?.dob);
//     formData.append(
//       "authentication_entity_id",
//       isDynamic ? identificationDetails?.id : basicDetails?.authenticationEntity
//     );
//     formData.append("image_file", {
//       uri: photo,
//       name: "photo.jpg",
//       type: "image/jpg",
//     });
//     setShowAnimes(true);
//     loopSubmitActions();
//     await axios({
//       url: Configuration.BaseURL + Configuration.EndPoints.SmartFindUser,
//       method: "POST",
//       data: formData,
//       headers: {
//         Accept: "application/json",
//         "Content-Type": "multipart/form-data",
//         "cache-control": "no-cache",
//       },
//       transformRequest: (data, headers) => {
//         return formData;
//       },
//     })
//       .then((response: any) => {
//         if (response?.status == 201) {
//           checkVerificationStatus();
//         } else {
//           setShowErrorModal(true);
//           setIsLoading(false);
//         }
//       })
//       .catch((err: any) => {
//         setShowErrorModal(true);
//         setIsLoading(false);
//         setShowAnimes(false);
//       });
//   };

//   const checkVerificationStatus = async () => {
//     let endpoint = "";
//     if (isDynamic)
//       endpoint =
//         Configuration.EndPoints.CheckAuthenticationStatus +
//         userIdentity?.id +
//         "/";
//     else
//       endpoint =
//         Configuration.EndPoints.CheckAuthenticationStatus +
//         basicDetails?.authenticationEntity +
//         "/";
//     await axios
//       .get(Configuration.BaseURL + endpoint)
//       .then((response) => {
//         if (response?.status == 200) {
//           if (response?.data?.data?.status == "Complete") {
//             setIsLoading(false);
//             setShowAnimes(false);
//             dispatch(setAccessToken(response?.data?.data?.auth_data?.access));
//             dispatch(setRefreshToken(response?.data?.data?.auth_data?.refresh));
//             dispatch(setUserData(response?.data?.data?.auth_data?.user_data));
//             dispatch(setIsLoggedIn(true));
//             navigation.navigate(SCREEN_NAMES.home);
//           } else if (response?.data?.data?.status == "Failed") {
//             setIsLoading(false);
//             setShowErrorModal(true);
//           } else if (response?.data?.data?.status == "Pending") {
//             setTimeout(() => {
//               checkVerificationStatus();
//             }, 5000);
//           }
//         } else {
//           setShowErrorModal(true);
//         }
//       })
//       .catch((error) => {
//         setIsLoading(false);
//         setShowAnimes(false);
//         setShowErrorModal(true);
//       });
//   };

//   const renderSubmitErrorModal = () => (
//     <Modal
//       isModalVisible={showErrorModal}
//       child={
//         <ScrollView style={styles.modalChild}>
//           <>
//             {/* <LottieView
//               source={require("../../assets/json/error.json")}
//               style={styles.errorIcon}
//               autoPlay
//               loop
//             /> */}
//             <View style={styles.modalSubview}>
//               <Text style={{ ...styles.modalTitle, textAlign: "justify" }}>
//                 {Texts.Camera.ErrorReasons}
//               </Text>
//             </View>

//             <View style={styles.modalItemWrapper}>
//               {errorReasons?.map((item) => {
//                 return (
//                   <Text style={styles.modalItems} key={String(item)}>
//                     {"\u2B24"}
//                     {"  " + item}
//                   </Text>
//                 );
//               })}
//             </View>

//             <TouchableOpacity
//               onPress={() => {
//                 resubmitActions();
//               }}
//               style={styles.resubmitBtn}
//             >
//               <Text style={styles.submitBtn}>{Texts.Camera.ReSumbit}</Text>
//             </TouchableOpacity>
//           </>
//         </ScrollView>
//       }
//     />
//   );

//   // const renderAnimation = () => {
//   //   if (instruction == "Blink both eyes twice and move your head") {
//   //     return (
//   //       <LottieView
//   //         source={require("../../assets/json/zoom.json")}
//   //         style={{
//   //           width: normalize(180),
//   //           height: normalize(200),
//   //           margin: normalize(22),
//   //         }}
//   //         autoPlay
//   //         loop
//   //       />
//   //     );
//   //   } else if (instruction == "Zoom out your face") {
//   //     return (
//   //       <LottieView
//   //         source={require("../../assets/json/zoom.json")}
//   //         style={{
//   //           width: normalize(180),
//   //           height: normalize(200),
//   //           margin: normalize(22),
//   //         }}
//   //         autoPlay
//   //         loop
//   //       />
//   //     );
//   //   } else if (instruction == "Detecting Live Face") {
//   //     return (
//   //       <LottieView
//   //         source={require("../../assets/json/detect.json")}
//   //         style={{
//   //           width: normalize(180),
//   //           height: normalize(200),
//   //           margin: normalize(22),
//   //         }}
//   //         autoPlay
//   //         loop
//   //       />
//   //     );
//   //   } else if (instruction == "Working on your request!") {
//   //     return (
//   //       <LottieView
//   //         source={require("../../assets/json/process.json")}
//   //         style={{
//   //           width: normalize(180),
//   //           height: normalize(200),
//   //           margin: normalize(22),
//   //         }}
//   //         autoPlay
//   //         loop
//   //       />
//   //     );
//   //   } else if (instruction == "Please be Patient!") {
//   //     return (
//   //       <LottieView
//   //         source={require("../../assets/json/process2.json")}
//   //         style={{
//   //           width: normalize(180),
//   //           height: normalize(200),
//   //           margin: normalize(22),
//   //         }}
//   //         autoPlay
//   //         loop
//   //       />
//   //     );
//   //   } else if (instruction == "We are working on it!") {
//   //     return (
//   //       <LottieView
//   //         source={require("../../assets/json/process1.json")}
//   //         style={{
//   //           width: normalize(180),
//   //           height: normalize(200),
//   //           margin: normalize(22),
//   //         }}
//   //         autoPlay
//   //         loop
//   //       />
//   //     );
//   //   }
//   // };

//   return (
//     <LinearGradient colors={appColor?.gradientColors} style={styles.container}>
//       {cameraPermission && cameraPermission !== null ? (
//         <>
//           <MaskedView
//             style={StyleSheet.absoluteFill}
//             maskElement={<View style={styles.mask} />}
//           >
//             <Camera
//               ref={cameraRef}
//               style={StyleSheet.absoluteFill}
//               type={1}
//               whiteBalance={8}
//               onFacesDetected={(result) => {
//                 if (instruction !== "Procedure Finished")
//                   onFacesDetected(result);
//               }}
//               faceDetectorSettings={{
//                 mode: FaceDetector.FaceDetectorMode.fast,
//                 detectLandmarks: FaceDetector.FaceDetectorLandmarks.all,
//                 runClassifications:
//                   FaceDetector.FaceDetectorClassifications.all,
//                 minDetectionInterval: 500,
//                 tracking: false,
//               }}
//               ratio="1:1"
//               focusDepth={0.5}
//               autoFocus={AutoFocus.on}
//             >
//               <AnimatedCircularProgress
//                 style={styles.circularProgress}
//                 size={PREVIEW_SIZE}
//                 width={5}
//                 backgroundWidth={7}
//                 fill={detectionState.progressFill}
//                 tintColor="#3485FF"
//                 backgroundColor="#e8e8e8"
//               />
//             </Camera>
//           </MaskedView>

//           <View style={styles.instructionsContainer}>
//             <Text style={styles.instructions}>
//               {detectionState.faceDetected === "no" &&
//                 detectionState.faceTooBig === "no" &&
//                 InstructionsText.initialPrompt}

//               {detectionState.faceTooBig === "yes" && InstructionsText.tooClose}

//               {detectionState.faceDetected === "yes" &&
//                 detectionState.faceTooBig === "no" &&
//                 InstructionsText.performActions}
//             </Text>
//             {/* {renderAnimation()} */}
//             <Text style={styles.action}>{instruction}</Text>
//           </View>
//           {showErrorModal && renderSubmitErrorModal()}
//         </>
//       ) : (
//         <View style={styles.information}>
//           <Text style={styles.modalItems}>{Texts.Camera.PermissionLabel}</Text>
//         </View>
//       )}
//       <Loader visible={isLoading} />
//     </LinearGradient>
//   );
// };

// export default CameraScreen;
