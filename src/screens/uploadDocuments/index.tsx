import React, { FunctionComponent, useEffect, useState } from "react";
import {
  ActivityIndicator,
  BackHandler,
  PermissionsAndroid,
  Platform,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { Toast } from "native-base";
import { Dropdown } from "react-native-element-dropdown";
import DocumentPicker from "react-native-document-picker";
import { TextInput } from "react-native-paper";
import { check, request, PERMISSIONS, RESULTS } from "react-native-permissions";
import mime from "mime";
import axios from "axios";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";

import styles from "./styles";
import { Text } from "../../components";
import { appColor } from "../../constants/colors";
import Header from "../../components/header";
import { Config } from "../../api/config";
import { normalize } from "../../utils/normalize";
import { getUrlExtension, handleTokenExpiry } from "../../utils/functions";
import { apiService } from "../../api/apiservice";
import { Addfile, UploadDoc } from "../../assets/svg";
import { showSettingsAlert } from "../../utils/permissions";

const UploadDocumentsScreen: FunctionComponent<any> = ({ navigation }) => {
  const { t } = useTranslation();
  const { access } = useSelector((state: any) => state.login);
  const [isLoading, setIsLoading] = useState(false);
  const [documentCategories, setDocumentCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [isFocus, setIsFocus] = useState(false);
  const [fileName, setFilename] = useState("");
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const [fileType, setFileType] = useState<any>(null);

  useEffect(() => {
    fetchDocumentCategoriesList();
    requestFilePermissions();
  }, []);

  useEffect(() => {
    const backAction = () => {
      navigation.goBack();
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, []);

  /**
   * API implementations methods
   */
  const fetchDocumentCategoriesList = async () => {
    apiService
      .get({
        endPoint: `${Config.BaseURL}${Config.EndPoints.fetchDocumentCategories}`,
        withCredentials: true,
      })
      .then((response) => {
        if (response.status === 200) {
          let formattedData = response?.data?.data?.map((item: any) => ({
            label: item.name_nn,
            value: item.document_category_id.toString(),
          }));
          setDocumentCategories(formattedData);
        }
      })
      .catch((error) => {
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

  const uploadDocument = async () => {
    setIsLoading(true);
    const formData: FormData = new FormData();
    formData.append("category_id", String(selectedCategory?.value));
    formData.append("file", {
      uri: selectedFile[0]?.uri,
      type: fileType,
      name: fileName + "." + getUrlExtension(selectedFile[0]?.name),
    });
    await axios({
      url: `${Config.BaseURL}${Config.EndPoints.uploadDocument}`,
      method: "POST",
      data: formData,
      headers: {
        Accept: "application/json",
        "Content-Type": "multipart/form-data",
        "cache-control": "no-cache",
        Authorization: "Bearer " + `${access}`,
      },
      transformRequest: (data, headers) => {
        return formData;
      },
    })
      .then((response) => {
        setIsLoading(false);
        if (response?.status == 201) {
          Toast.show({ description: "Uploaded Document Successfully!" });
          navigation.goBack();
        }
      })
      .catch((error) => {
        setIsLoading(false);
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

  /**
   * Logical methods implementations
   */
  const fileNameChangeHandler = (text: any) => {
    const formattedInput = text.replace(/[^a-zA-Z0-9 ]/g, "");
    setFilename(formattedInput);
  };

  const selectLocalFileforUpload = async () => {
    try {
      const result = await DocumentPicker.pick({
        type: [DocumentPicker.types.allFiles],
      });
      const fileSizeInBytes: any = result[0]?.size;
      const fileSizeInMB = fileSizeInBytes / (1024 * 1024);
      const maxSize = 5 * 1024 * 1024;
      if (fileSizeInMB > maxSize) {
        Toast.show({ description: "Please select a file up to 5 MB" });
      } else {
        const mimeType = mime?.getType(result[0]?.name);
        setFileType(mimeType);
        setSelectedFile(result);
      }
    } catch (err) {
      if (DocumentPicker.isCancel(err)) {
        // Toast.show({ description: "User canceled upload document" });
      } else {
        throw err;
      }
    }
  };

  const requestFilePermissions = async () => {
    if (Platform.OS === "android") {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE
        );
        const granted1 = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
        );
        if (granted || granted1 == PermissionsAndroid.RESULTS.GRANTED) {
          console.log("File read and write permissions granted");
        } else if (granted == PermissionsAndroid.RESULTS.DENIED) {
          Toast.show({
            description:
              "File permission denied. Please enable it from settings.",
          });
        } else if (
          granted ||
          granted1 == PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN
        ) {
          // Toast.show({
          //   description:
          //     "File permission permanently denied. Please enable it from settings.",
          // });
          // showSettingsAlert();
        }
      } catch (err) {
        console.warn("Error requesting file permissions:", err);
        Toast.show({
          description: "An error occurred while requesting file permissions.",
        });
      }
    } else if (Platform.OS === "ios") {
      check(PERMISSIONS.IOS.MEDIA_LIBRARY)
        .then((result) => {
          if (result === RESULTS.DENIED) {
            request(PERMISSIONS.IOS.MEDIA_LIBRARY).then((iosResult) => {
              if (iosResult === RESULTS.GRANTED) {
                console.log("File read and write permissions granted");
              } else if (iosResult === RESULTS.DENIED) {
                Toast.show({
                  description:
                    "Media library permission denied. Please enable it from settings.",
                });
                showSettingsAlert("Media");
              }
            });
          } else if (result === RESULTS.GRANTED) {
            console.log("File read and write permissions already granted");
          }
        })
        .catch((error) => {
          console.warn("Error checking iOS file permissions:", error);
          Toast.show({
            description: "An error occurred while checking iOS permissions.",
          });
        });
    }
  };

  /**
   * UI implementations methods
   */
  const renderUploadButton = () => {
    if (selectedCategory !== null && fileName !== "" && selectedFile !== null)
      return (
        <TouchableOpacity style={styles.uploadButton} onPress={uploadDocument}>
          {!isLoading ? (
            <Text style={styles.uploadLabel}>
              {t("Texts.Documents.Screen2")}
            </Text>
          ) : (
            <ActivityIndicator color={appColor.white} size="small" />
          )}
        </TouchableOpacity>
      );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.flex}>
        <Header
          showBackArrow
          screenName={t("Texts.Documents.Screen2")}
          onPressBack={() => navigation.goBack()}
        />
        <ScrollView style={styles.scrollview}>
          <View>
            <Text style={styles.titlestyle}>
              {t("Texts.Documents.SelectCategory")}
            </Text>

            <Dropdown
              style={[
                styles.dropdown,
                isFocus && { borderColor: appColor.dark_primary },
              ]}
              placeholderStyle={styles.placeholderStyle}
              selectedTextStyle={styles.selectedTextStyle}
              inputSearchStyle={styles.inputSearchStyle}
              data={documentCategories}
              search
              maxHeight={300}
              labelField="label"
              valueField="value"
              placeholder={"Select Category"}
              searchPlaceholder="Search Category"
              value={selectedCategory}
              onFocus={() => setIsFocus(true)}
              onBlur={() => setIsFocus(false)}
              onChange={(item) => {
                setSelectedCategory(item);
                setIsFocus(false);
              }}
              itemTextStyle={styles.itemStyle}
            />
          </View>

          <>
            <Text style={styles.titlestyle}>
              {t("Texts.Documents.Filename")}
            </Text>
            <TextInput
              mode="outlined"
              label={t("Texts.Documents.File_name")}
              value={fileName}
              onChangeText={(text) => {
                fileNameChangeHandler(text);
              }}
              placeholderTextColor={appColor.placeHolder}
              outlineColor={appColor.placeHolder}
              activeOutlineColor={appColor.primary_new}
              outlineStyle={styles.emailInputMargin}
              style={styles.emailInput}
            />
          </>

          <>
            <Text style={{ ...styles.titlestyle, paddingTop: normalize(30) }}>
              {t("Texts.Documents.SelectFile")}
            </Text>
            <TouchableOpacity
              onPress={selectLocalFileforUpload}
              style={styles.uploadbox}
            >
              <View style={styles.boxView}>
                {selectedFile !== null ? (
                  <UploadDoc width={60} height={60} />
                ) : (
                  <Addfile width={60} height={60} />
                )}
              </View>
            </TouchableOpacity>

            {selectedFile !== null && (
              <Text style={styles.fileLabel}>
                {`selected: ${fileName}.${fileType}`}
              </Text>
            )}

            {renderUploadButton()}
          </>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default UploadDocumentsScreen;
