import React, { FunctionComponent, useEffect, useState } from "react";
import {
  BackHandler,
  Modal,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Toast, Checkbox } from "native-base";
import { useTranslation } from "react-i18next";
import Icon from "react-native-vector-icons/Ionicons";

// local imports
import { Text } from "../../components";
import {
  AccountDelete,
  BackIcon,
  ChevronRight,
  DeleteAccount,
  ResetUsername,
  TickIcon,
  UpdateUsername,
  UserIcn,
} from "../../assets/svg";
import Header from "../../components/header";
import { SCREEN_NAMES } from "../../constants";
import { handleTokenExpiry } from "../../utils/functions";
import { apiService } from "../../api/apiservice";
import { setActiveBottomTabIndex } from "../../redux/reducers/login";
import { Config as Configuration } from "../../api/config";
import CreateProfileSkeleton from "../../components/skeleton/profileSkeleton";
import { appColor } from "../../constants/colors";
import styles from "./styles";
import { selectPermissions } from "../../redux/reducers/permissions";

const ManageAccount: FunctionComponent<any> = ({ navigation }) => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { selectedLanguage } = useSelector(selectPermissions);
  const { user_data } = useSelector((state: any) => state.login);
  const [isLoading, setIsLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showConfirmDeleteModal, setShowConfirmDeleteModal] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  useEffect(() => {
    const backAction = () => {
      navigation.navigate(SCREEN_NAMES.sidemenu);
      dispatch(setActiveBottomTabIndex(4));
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, [dispatch, navigation]);
  useEffect(() => {
    setTimeout(() => {
      setIsLoading(false);
    }, 1500);
  }, []);
  const handleNavigationDetails = (input: any) => {
    navigation.navigate(SCREEN_NAMES.userDetails, { comingFrom: input });
  };

  const handleCloseModal = () => {
    setShowConfirmDeleteModal(false);
  };

  const handleClose = () => {
    setShowDeleteModal(false);
    setIsChecked(false);
  };
  const handleDeleteAccount = async () => {
    setShowDeleteModal(true);
    setIsChecked(false);
  };
  /**
   * API Implementation methods
   */
  const handleConfirmDelete = async () => {
    let identifier = user_data?.username;
    await apiService
      .post({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.DeleteAccount}`,
        payload: { identifier: identifier },
        withCredentials: false,
      })
      .then((response: any) => {
        if (response?.status === 200) {
          setShowDeleteModal(false);
          setShowConfirmDeleteModal(true);
        }
      })
      .catch((error) => {
        setShowDeleteModal(false);
        if (error?.response?.status == 401) {
          handleTokenExpiry(navigation);
        } else if (error?.response?.status == 400) {
          Toast.show({
            description: JSON.stringify(error?.response?.data.message),
          });
        } else {
          Toast.show({
            description: t("Texts.Common.ErrorMessage"),
          });
        }
      });
  };

  const handleUsernameChange = async (resetType: any) => {
    await apiService
      .post({
        endPoint:
          Configuration.BaseURL + Configuration.EndPoints.UpdateUsername,
        payload: { reset_type: resetType },
      })
      .then((response) => {
        if (response.status == 200) {
          Toast.show({
            description: response?.data?.message,
          });
        }
      })
      .catch((error: any) => {
        if (error?.response?.status == 401) {
          handleTokenExpiry(navigation);
        } else if (error?.response?.status == 400) {
          Toast.show({
            description: JSON.stringify(error?.response?.data?.errors),
          });
        } else {
          Toast.show({
            description: t("Texts.Common.ErrorMessage"),
          });
        }
      });
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header
        showBackArrow
        screenName={t("Texts.ManageAccount.ManageAccount")}
        onPressBack={() => navigation.goBack()}
      />
      {isLoading ? (
        <CreateProfileSkeleton fieldCount={4} showImage={false} />
      ) : (
        <ScrollView style={styles.scrollview}>
          <TouchableOpacity
            style={styles.row}
            onPress={() => handleNavigationDetails("user_details")}
          >
            <View style={styles.itemLeft}>
              <UserIcn style={selectedLanguage == "ar" ? styles.Icon : null} />
              <View>
                <Text
                  fontSize={"16"}
                  fontWeight={"bold"}
                  lineHeight={"20"}
                  pl={"4"}
                >
                  {t("Texts.ManageAccount.UserAccount")}
                </Text>
                <Text
                  fontSize={"12"}
                  fontWeight={"regular"}
                  lineHeight={"15"}
                  pl={"4"}
                >
                  {t("Texts.ManageAccount.UserAccountLabel")}
                </Text>
              </View>
            </View>
            <View style={styles.itemRight}>
              {selectedLanguage == "en" ? <ChevronRight /> : <BackIcon />}
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.row}
            onPress={
              user_data.email !== null
                ? () => handleUsernameChange("update_username")
                : () => handleNavigationDetails("Change Username")
            }
          >
            <View style={styles.itemLeft}>
              <UpdateUsername
                style={selectedLanguage == "ar" ? styles.Icon : null}
              />
              <View>
                <Text
                  fontSize={"16"}
                  fontWeight={"bold"}
                  lineHeight={"20"}
                  pl={"4"}
                >
                  {t("Texts.SideMenu.UpdateUsername")}
                </Text>
                <Text
                  fontSize={"12"}
                  fontWeight={"regular"}
                  lineHeight={"15"}
                  pl={"4"}
                >
                  {t("Texts.SideMenu.ChangeUsernameDesciption")}
                </Text>
              </View>
            </View>
            <View style={styles.itemRight}>
              {selectedLanguage == "en" ? <ChevronRight /> : <BackIcon />}
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.row}
            onPress={
              user_data.email !== null
                ? () => handleUsernameChange("reset_username")
                : () => handleNavigationDetails("Reset Username")
            }
          >
            <View style={styles.itemLeft}>
              <ResetUsername
                style={selectedLanguage == "ar" ? styles.Icon : null}
              />
              <View>
                <Text
                  fontSize={"16"}
                  fontWeight={"bold"}
                  lineHeight={"20"}
                  pl={"4"}
                >
                  {t("Texts.SideMenu.ResetUsername")}
                </Text>
                <Text
                  fontSize={"12"}
                  fontWeight={"regular"}
                  lineHeight={"15"}
                  pl={"4"}
                >
                  {t("Texts.SideMenu.ResetUsernameDesciption")}
                </Text>
              </View>
            </View>
            <View style={styles.itemRight}>
              {selectedLanguage == "en" ? <ChevronRight /> : <BackIcon />}
            </View>
          </TouchableOpacity>

          {(!user_data?.organisation ||
            Object.keys(user_data.organisation).length === 0) && (
            <TouchableOpacity style={styles.row} onPress={handleDeleteAccount}>
              <View style={styles.itemLeft}>
                <DeleteAccount
                  style={selectedLanguage == "ar" ? styles.Icon : null}
                />
                <View>
                  <Text
                    fontSize={"16"}
                    fontWeight={"bold"}
                    lineHeight={"20"}
                    pl={"4"}
                  >
                    {t("Texts.SideMenu.DeleteAccount")}
                  </Text>
                  <Text
                    fontSize={"12"}
                    fontWeight={"regular"}
                    lineHeight={"15"}
                    pl={"4"}
                  >
                    {t("Texts.SideMenu.DeleteAccountLable")}
                  </Text>
                </View>
              </View>
              <View style={styles.itemRight}>
                {selectedLanguage == "en" ? <ChevronRight /> : <BackIcon />}
              </View>
            </TouchableOpacity>
          )}
        </ScrollView>
      )}

      <Modal transparent={true} visible={showDeleteModal} animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.headerContainer}>
              <AccountDelete
                style={selectedLanguage == "ar" ? styles.Icon : null}
              />
            </View>
            <Text style={styles.modalTitle}>
              {t("Texts.SideMenu.DeleteConfirmation")}
            </Text>
            <Text style={styles.modalText}>
              {t("Texts.SideMenu.DeleteAccountMessage")}
            </Text>
            <View style={styles.checkboxContainer}>
              <Checkbox
                value={isChecked}
                onChange={() => setIsChecked(!isChecked)}
                style={styles.checkbox}
              />
              <Text style={styles.checkboxText}>
                {t("Texts.SideMenu.agreeToTermsAndConditions")}
              </Text>
            </View>
            <TouchableOpacity
              style={[
                styles.deleteButton,
                isChecked ? styles.redColor : styles.greyColor,
              ]}
              onPress={handleConfirmDelete}
              disabled={!isChecked}
            >
              <Text style={styles.buttonText}>{t("Texts.Home.Delete")}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.cancelButton} onPress={handleClose}>
              <Text style={styles.cancelText}>{t("Texts.Home.Cancel")}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        transparent={true}
        visible={showConfirmDeleteModal}
        animationType="slide"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={handleCloseModal}
            >
              <Icon
                name="close"
                size={24}
                color={appColor.black}
                style={styles.close}
              />
            </TouchableOpacity>
            <TickIcon style={styles.tickIcon} />

            <Text style={styles.accountDelete}>
              {t("Texts.SideMenu.DeletionScheduled")}
            </Text>
            <Text style={styles.accountText}>
              {t("Texts.SideMenu.ScheduledDescription")}
            </Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default ManageAccount;
