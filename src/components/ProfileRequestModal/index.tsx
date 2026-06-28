// src/components/ProfileRequestModal/index.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Platform,
  Alert,
} from "react-native";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import FastImage from "react-native-fast-image";
import ReactNativeBiometrics, { BiometryTypes } from "react-native-biometrics";
import Ionicons from "react-native-vector-icons/Ionicons";
import { RootState } from "../../redux/store";
import { hideProfileRequestModal } from "../../redux/reducers/login";
import { apiService } from "../../api/apiservice";
import { Config } from "../../api/config";
import { handleTokenExpiry } from "../../utils/functions";
import { Toast } from "native-base";
import Button from "../button";
import {
  UserIcon,
  Cross1,
  Exclamation,
  Shield,
  VerifiedTick,
  RightArrrow,
} from "../../assets/svg";
import { NumberPad } from "../../components";
import { appColor } from "../../constants/colors";
import { styles } from "./styles";

/**
 * ProfileRequestModal
 *
 * - Main modal: shows incoming profile request
 * - Decline confirm modal (same UX as Notification screen)
 * - Accept confirm modal -> biometric/passcode -> accept API -> approve modal
 * - Approve modal -> optional SendProfileRequest -> RequestSent modal
 */
const ProfileRequestModal: React.FC = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const {
    showProfileRequestModal: isVisible,
    profileRequestData: requestData,
  } = useSelector((state: RootState) => state.login);

  // Local UI states
  const [declineConfirmVisible, setDeclineConfirmVisible] = useState(false);
  const [acceptConfirmVisible, setAcceptConfirmVisible] = useState(false);
  const [approveVisible, setApproveVisible] = useState(false);
  const [requestSentVisible, setRequestSentVisible] = useState(false);

  const [declineLoading, setDeclineLoading] = useState(false);
  const [acceptLoading, setAcceptLoading] = useState(false);
  const [profileRequestLoading, setProfileRequestLoading] = useState(false);

  // Passcode flow
  const [isPasscodeModalVisible, setIsPasscodeModalVisible] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [passcodeError, setPasscodeError] = useState("");

  // Extract values from requestData (incoming request that triggered modal)
  const senderName = requestData?.sender_fk?.alias_nn || "";
  const senderImage = requestData?.sender_fk?.image || "";
  const receiverName = requestData?.receiver_fk?.alias_nn || "";
  const receiverImage = requestData?.receiver_fk?.image || "";
  const verificationId = requestData?.verification_id || "";

  // -----------------------
  // Utility: close main modal
  // -----------------------
  const handleClose = () => {
    if (!declineLoading && !acceptLoading && !profileRequestLoading) {
      dispatch(hideProfileRequestModal());
      setDeclineConfirmVisible(false);
      setAcceptConfirmVisible(false);
      setIsPasscodeModalVisible(false);
    }
  };

  // -----------------------
  // DECLINE flow
  // -----------------------
  const onPressDecline = () => {
    setDeclineConfirmVisible(true);
  };

  const confirmDecline = async () => {
    if (!verificationId || declineLoading) return;
    setDeclineLoading(true);
    try {
      const response = await apiService.post({
        endPoint: `${Config.BaseURL}${Config.EndPoints.RequestAction}${verificationId}/`,
        withCredentials: true,
        payload: { action: "decline" },
      });

      if (response?.status === 200) {
        Toast.show({
          description: t("Texts.Notification.RequestDeclined"),
          duration: 2000,
        });
        setDeclineConfirmVisible(false);
        dispatch(hideProfileRequestModal());
      } else {
        Toast.show({
          description: t("Texts.Common.ErrorMessage"),
          duration: 2000,
        });
      }
    } catch (error: any) {
      if (error?.response?.status === 401) {
        handleTokenExpiry(null);
      } else if (error?.response?.status === 400) {
        Toast.show({
          description: JSON.stringify(error?.response?.data?.message),
          duration: 2000,
        });
      } else {
        Toast.show({
          description: t("Texts.Common.ErrorMessage"),
          duration: 2000,
        });
      }
    } finally {
      setDeclineLoading(false);
    }
  };

  // -----------------------
  // ACCEPT flow (multi-step)
  // 1) Show acceptConfirmVisible
  // 2) On proceed -> try biometric
  // 3) If biometric success -> call accept API (performAccept)
  // 4) If biometric unavailable -> show passcode modal; verify passcode -> performAccept
  // 5) On accept success -> show approve modal (approveVisible)
  // -----------------------
  const onPressAccept = () => {
    setAcceptConfirmVisible(true);
  };

  const performAccept = async () => {
    if (!verificationId || acceptLoading) return;
    setAcceptLoading(true);
    try {
      const response = await apiService.post({
        endPoint: `${Config.BaseURL}${Config.EndPoints.RequestAction}${verificationId}/`,
        withCredentials: true,
        payload: { action: "accept" },
      });

      if (response?.status === 200) {
        // show approve modal so user can optionally send profile request (same as Notification flow)
        setAcceptConfirmVisible(false);
        setApproveVisible(true);
      } else {
        Toast.show({
          description: t("Texts.Common.ErrorMessage"),
          duration: 2000,
        });
      }
    } catch (error: any) {
      if (error?.response?.status === 401) {
        handleTokenExpiry(null);
      } else if (error?.response?.status === 400) {
        Toast.show({
          description: JSON.stringify(error?.response?.data?.message),
          duration: 2000,
        });
      } else {
        Toast.show({
          description: t("Texts.Common.ErrorMessage"),
          duration: 2000,
        });
      }
    } finally {
      setAcceptLoading(false);
    }
  };

  const authenticateWithBiometrics = async (): Promise<boolean | undefined> => {
    try {
      const rnBiometrics = new ReactNativeBiometrics({
        allowDeviceCredentials: true,
      });
      const { available, biometryType } =
        await rnBiometrics.isSensorAvailable();

      if (!available) {
        // if biometrics not available we fallback to passcode
        setIsPasscodeModalVisible(true);
        setPasscode("");
        return undefined;
      }

      // iOS: FaceID / TouchID
      if (Platform.OS === "ios") {
        if (
          biometryType === BiometryTypes.FaceID ||
          biometryType === BiometryTypes.TouchID
        ) {
          const result = await rnBiometrics.simplePrompt({
            promptMessage: "Authenticate to accept verification",
          });
          return !!result?.success;
        }
      } else {
        // Android biometrics
        if (biometryType === BiometryTypes.Biometrics) {
          const result = await rnBiometrics.simplePrompt({
            promptMessage: "Authenticate to accept verification",
          });
          return !!result?.success;
        }
      }
      // If we get here, biometric not usable — fallback to passcode
      setIsPasscodeModalVisible(true);
      setPasscode("");
      return undefined;
    } catch (err) {
      // any error -> fallback to passcode
      setIsPasscodeModalVisible(true);
      setPasscode("");
      return undefined;
    }
  };

  // Called when user confirms "Proceed" inside accept confirmation modal.
  // This tries biometric; if biometric returns true => performAccept(); if undefined -> wait for passcode flow
  const proceedAcceptWithAuth = async () => {
    const bioResult = await authenticateWithBiometrics();
    if (bioResult === true) {
      await performAccept();
    }
    // if undefined => passcode modal visible and verifyPasscode will call performAccept when OK
  };

  // -----------------------
  // PASSCODE modal logic (copied style of Notification)
  // -----------------------
  const handlePasscodeChange = async (key?: string): Promise<boolean> => {
    try {
      setPasscodeError("");
      if (!key || key?.length !== 1) return false;
      const currentPasscode = passcode || "";
      if (currentPasscode?.length > 6) return false;
      const newPasscode = currentPasscode + key;
      setPasscode(newPasscode);
      if (newPasscode?.length === 6) {
        // small delay so UI can update before making API call
        setTimeout(() => {
          verifyPasscode(newPasscode);
        }, 100);
      }
      return true;
    } catch (error) {
      return false;
    }
  };

  const verifyPasscode = async (enteredPasscode: string) => {
    try {
      const response = await apiService.post({
        endPoint: `${Config.BaseURL}${Config.EndPoints.VerifyPasscode}`,
        payload: {
          username: requestData?.receiver_fk?.username || "",
          passcode: enteredPasscode,
        },
        withCredentials: false,
      });

      if (response?.status === 200) {
        // passcode valid -> proceed accept
        setIsPasscodeModalVisible(false);
        setPasscode("");
        await performAccept();
      }
    } catch (error: any) {
      console.log(error.response.data,'erororfulll')
      console.log(error?.response?.data?.message,"from passcodee")
      setPasscodeError(error?.response?.data?.message || "");
      setPasscode("");
      // if passcode disabled / invalid behavior follow Notification file behavior (optional logouts)
      if (!error?.response?.data?.errors?.is_passcode_enabled_ind) {
        // If passcode disabled change local state (mirrors Notification flow)
        // Note: this code expects updateUserDataField / navigation; kept minimal here
        Toast.show({
          description: t("Texts.Common.ErrorMessage"),
          duration: 2000,
        });
      }
      if (error?.response?.status === 401) {
        handleTokenExpiry(null);
      }
    }
  };

  const handlePasscodeModalClose = () => {
    setIsPasscodeModalVisible(false);
    setPasscode("");
    setPasscodeError("");
  };

  // -----------------------
  // APPROVE -> SendProfileRequest flow
  // -----------------------
  const handleProfileRequest = async () => {
    if (profileRequestLoading) return;
    setProfileRequestLoading(true);
    try {
      const response = await apiService.post({
        endPoint: `${Config.BaseURL}${Config.EndPoints.SendProfileRequest}`,
        withCredentials: true,
        payload: {
          sender_fk: requestData?.receiver_fk?.profile_id,
          receiver_fk: requestData?.sender_fk?.profile_id,
        },
      });

      if (response?.status === 201) {
        setRequestSentVisible(true);
        setApproveVisible(false);
      } else {
        Toast.show({
          description: t("Texts.Common.ErrorMessage"),
          duration: 2000,
        });
      }
    } catch (error: any) {
      setApproveVisible(false);
      if (error?.response?.status === 401) {
        handleTokenExpiry(null);
      } else if (error?.response?.status === 400) {
        Toast.show({
          description: JSON.stringify(error?.response?.data?.message),
          duration: 2000,
        });
      } else {
        Toast.show({
          description: t("Texts.Common.ErrorMessage"),
          duration: 2000,
        });
      }
    } finally {
      setProfileRequestLoading(false);
    }
  };

  // -----------------------
  // Render
  // -----------------------
  return (
    <>
      {/* Main Profile Request Modal */}
      <Modal
        visible={isVisible}
        transparent
        animationType="slide"
        onRequestClose={handleClose}
      >
        <View style={styles.modalView}>
          <View style={styles.modalContainer1}>
            <TouchableOpacity
              style={styles.closeIcon}
              onPress={handleClose}
              disabled={
                acceptLoading || declineLoading || profileRequestLoading
              }
            >
              <Cross1 />
            </TouchableOpacity>

            <Text style={styles.title}>
              {t("Texts.Notification.ProfileRequestTitle")}
            </Text>
            <Text style={styles.subTitle}>
              {t("Texts.Notification.ProfileRequestMessage")}
            </Text>

            <View style={styles.identityContainer}>
              <View style={styles.identityBox}>
                <View style={styles.imageWrapper}>
                  <UserIcon width={50} height={50} style={styles.userIcon} />
                  {senderImage ? (
                    <FastImage
                      source={{ uri: senderImage }}
                      style={styles.identityImage}
                      resizeMode={FastImage.resizeMode.cover}
                    />
                  ) : null}
                </View>
                <Text
                  style={styles.identityName}
                  numberOfLines={2}
                  ellipsizeMode="tail"
                >
                  {senderName}
                </Text>
              </View>

              {/* <View style={styles.arrowContainer}>
                <Text style={styles.arrowText}>→</Text>
              </View> */}
              <RightArrrow style={styles.rightIcon} />
              <View style={styles.identityBox}>
                <View style={styles.imageWrapper}>
                  <UserIcon width={50} height={50} style={styles.userIcon} />
                  {receiverImage ? (
                    <FastImage
                      source={{ uri: receiverImage }}
                      style={styles.identityImage}
                      resizeMode={FastImage.resizeMode.cover}
                    />
                  ) : null}
                </View>
                <Text
                  style={styles.identityName}
                  numberOfLines={2}
                  ellipsizeMode="tail"
                >
                  {receiverName}
                </Text>
              </View>
            </View>

            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[
                  styles.declineButton,
                  declineLoading && { opacity: 0.6 },
                ]}
                onPress={onPressDecline}
                disabled={
                  declineLoading || acceptLoading || profileRequestLoading
                }
              >
                <Text style={styles.declineText}>
                  {t("Texts.Notification.Decline")}
                </Text>
              </TouchableOpacity>

              <Button
                text={
                  acceptLoading
                    ? t("Texts.Common.PleaseWait")
                    : t("Texts.Notification.Accept")
                }
                onPress={onPressAccept}
                style={styles.acceptButton}
                disabled={
                  acceptLoading || declineLoading || profileRequestLoading
                }
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Decline confirmation modal */}
      <Modal
        transparent
        visible={declineConfirmVisible}
        animationType="slide"
        onRequestClose={() => setDeclineConfirmVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Exclamation />
            <Text style={styles.modalTitle}>
              {t("Texts.Notification.DeclineWarn")}
            </Text>

            <Text style={styles.modalText}>
              {t("Texts.Notification.DeclineMessageRequest")}{" "}
              <Text style={styles.boldText}>{senderName}</Text>{" "}
              {t("Texts.Notification.DeclineMessageRequestWarn")}
            </Text>

            <TouchableOpacity
              style={styles.RemoveButton}
              onPress={confirmDecline}
              disabled={declineLoading}
            >
              <Text style={styles.removeText}>
                {declineLoading
                  ? t("Texts.Common.PleaseWait")
                  : t("Texts.Notification.DeclineRequest")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setDeclineConfirmVisible(false)}
              disabled={declineLoading}
            >
              <Text style={styles.cancelText}>
                {t("Texts.Settings.Cancel")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Accept confirmation modal -> user chooses to proceed (then biometric/passcode) */}
      <Modal
        transparent
        visible={acceptConfirmVisible}
        animationType="slide"
        onRequestClose={() => setAcceptConfirmVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {t("Texts.Notification.ConfirmIdentity")}
            </Text>

            <View style={styles.identityContainer}>
              <View style={styles.identityBox}>
                <View style={styles.imageWrapper}>
                  <UserIcon width={50} height={50} style={styles.userIcon} />
                  {senderImage ? (
                    <FastImage
                      source={{ uri: senderImage }}
                      style={styles.identityImage}
                      resizeMode={FastImage.resizeMode.cover}
                    />
                  ) : null}
                </View>
                <Text
                  style={styles.identityName}
                  numberOfLines={2}
                  ellipsizeMode="tail"
                >
                  {senderName}
                </Text>
              </View>

              <RightArrrow />

              <View style={styles.identityBox}>
                <View style={styles.imageWrapper}>
                  <UserIcon width={50} height={50} style={styles.userIcon} />
                  {receiverImage ? (
                    <FastImage
                      source={{ uri: receiverImage }}
                      style={styles.identityImage}
                      resizeMode={FastImage.resizeMode.cover}
                    />
                  ) : null}
                </View>
                <Text
                  style={styles.identityName}
                  numberOfLines={2}
                  ellipsizeMode="tail"
                >
                  {receiverName}
                </Text>
              </View>
            </View>

            <Text style={styles.modalText}>
              {t("Texts.Notification.ConfirmIdentityLabel")}{" "}
              <Text style={styles.boldText}>
                {senderName} {t("Texts.Notification.To")} {receiverName}
              </Text>
            </Text>

            <Text style={styles.modalText}>
              {Platform.OS === "ios"
                ? t("Texts.Notification.ProceedWithIdentityIOS")
                : t("Texts.Notification.ProceedWithIdentity")}
            </Text>

            <Button
              text={t("Texts.Notification.ProceedToVerify")}
              onPress={proceedAcceptWithAuth}
            />
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setAcceptConfirmVisible(false)}
            >
              <Text style={styles.cancelText}>
                {t("Texts.Settings.Cancel")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Passcode full-screen modal (same UX as Notification file) */}
      <Modal
        visible={isPasscodeModalVisible}
        animationType="slide"
        transparent
        onRequestClose={handlePasscodeModalClose}
      >
        <View style={styles.fullScreenModalContainer}>
          <View style={styles.fullScreenModalContent}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={handlePasscodeModalClose}
            >
              <Ionicons name="close" size={30} color={appColor.white} />
            </TouchableOpacity>
            <Text style={styles.passcodeTitle}>
              {t("Texts.Session.Passcode")}
            </Text>
            {passcodeError ? (
              <Text style={styles.error}>{passcodeError}</Text>
            ) : null}
            <View style={styles.dotsContainer}>
              {Array(6)
                .fill("")
                .map((_, idx) => (
                  <View
                    key={idx}
                    style={[
                      styles.dot,
                      { opacity: (passcode?.length || 0) > idx ? 1 : 0.3 },
                    ]}
                  />
                ))}
            </View>
            <NumberPad
              onKeyPress={(k) => handlePasscodeChange(k)}
              onDelete={() => setPasscode((p) => p.slice(0, -1))}
            />
          </View>
        </View>
      </Modal>

      {/* Approve modal shown after accept API succeeds */}
      <Modal
        visible={approveVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setApproveVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalApproveContainer}>
            <TouchableOpacity
              style={styles.closeIcon}
              onPress={() => setApproveVisible(false)}
            >
              <Cross1 />
            </TouchableOpacity>
            <Shield style={styles.logo} />
            <Text style={styles.title}>
              {t("Texts.Notification.VerificationApproved")}
            </Text>
            <Text style={styles.subTitle}>
              {t("Texts.Notification.VerificationApprovedDescription")}{" "}
              <Text style={styles.usernameBold}>{senderName}</Text>{" "}
              {t("Texts.Notification.ViewProfile")}
              {!requestData?.is_reverse && t("Texts.Notification.SendRequest")}
            </Text>

            {!requestData?.is_reverse && (
              <View style={styles.row}>
                <TouchableOpacity
                  style={styles.cancel}
                  onPress={() => setApproveVisible(false)}
                >
                  <Text style={styles.cancelBack}>
                    {t("Texts.Home.Cancel")}
                  </Text>
                </TouchableOpacity>

                <Button
                  text={t("Texts.Notification.YesSend")}
                  onPress={handleProfileRequest}
                  style={styles.YesSendButton}
                  disabled={profileRequestLoading}
                />
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* Request Sent confirmation */}
      <Modal
        visible={requestSentVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setRequestSentVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalApproveContainer}>
            <TouchableOpacity
              style={styles.closeIcon}
              onPress={() => setRequestSentVisible(false)}
            >
              <Cross1 />
            </TouchableOpacity>
            <VerifiedTick style={styles.logo} />
            <Text style={styles.title}>
              {t("Texts.Notification.RequestSent")}
            </Text>
            <Text style={styles.subTitle}>
              {t("Texts.Notification.RequestSentSuccess")}
            </Text>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default ProfileRequestModal;
