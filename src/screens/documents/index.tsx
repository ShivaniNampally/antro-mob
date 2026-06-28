import React, {
  FunctionComponent,
  useCallback,
  useEffect,
  useState,
} from "react";
import {
  BackHandler,
  PermissionsAndroid,
  Platform,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  SectionList,
  TouchableOpacity,
  View,
} from "react-native";
import { Toast } from "native-base";
import { check, request, PERMISSIONS, RESULTS } from "react-native-permissions";
import RNFS from "react-native-fs";
import moment from "moment";
import FileViewer from "react-native-file-viewer";
import { useFocusEffect } from "@react-navigation/native";
import Icon from "react-native-vector-icons/FontAwesome";

//local imports
import styles from "./styles";
import { Text } from "../../components";
import { BackIcon, ChevronRight, UploadDoc } from "../../assets/svg";
import Header from "../../components/header";
import { SCREEN_NAMES } from "../../constants";
import { Config } from "../../api/config";
import {
  formatBytes,
  getUrlExtension,
  handleTokenExpiry,
} from "../../utils/functions";
import { apiService } from "../../api/apiservice";
import { normalize } from "../../utils/normalize";
import {
  DocumentItem,
  DocumentsScreenProps,
  Section,
} from "./IDocumentsInterface";
import { appColor } from "../../constants/colors";
import { showSettingsAlert } from "../../utils/permissions";
import CreateProfileSkeleton from "../../components/skeleton/profileSkeleton";
import { useTranslation } from "react-i18next";
import Texts from "../../constants/texts";
import { useSelector } from "react-redux";
import { selectPermissions } from "../../redux/reducers/permissions";

const DocumentsScreen: FunctionComponent<DocumentsScreenProps> = ({
  navigation,
}) => {
  const { t } = useTranslation();
  const { selectedLanguage } = useSelector(selectPermissions);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [documentList, setDocumentList] = useState<Section[]>([]);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [uploadEnable, setUploadEnable] = useState(false);

  const onRefresh = useCallback(() => {
    // fetchUserDocuments();
    // requestFilePermissions();
    fetchDocumentCategoriesList();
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
  }, [navigation]);

  useFocusEffect(
    useCallback(() => {
      fetchUserDocuments();
      requestFilePermissions();
      fetchDocumentCategoriesList();
    }, [])
  );

  const requestFilePermissions = async () => {
    if (Platform.OS === "android") {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE
        );
        const granted1 = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
        );
        if (granted || granted1 === PermissionsAndroid.RESULTS.GRANTED) {
          console.log(t("Texts.Permissions.Granted"));
        } else if (granted === PermissionsAndroid.RESULTS.DENIED) {
          Toast.show({
            description: t("Texts.Permissions.Denied"),
          });
        } else if (
          granted ||
          granted1 === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN
        ) {
          Toast.show({
            description: t("Texts.Permissions.Denied"),
          });
          showSettingsAlert("Media");
        }
      } catch (err) {
        console.warn(t("Texts.Permissions.Error"), err);
        Toast.show({
          description: t("Texts.Permissions.ErrorRequesting"),
        });
      }
    } else if (Platform.OS === "ios") {
      check(PERMISSIONS.IOS.MEDIA_LIBRARY)
        .then((result) => {
          if (result === RESULTS.DENIED) {
            request(PERMISSIONS.IOS.MEDIA_LIBRARY).then((iosResult) => {
              if (iosResult === RESULTS.GRANTED) {
                console.log(Texts.Permissions.Granted);
              } else if (iosResult === RESULTS.DENIED) {
                Toast.show({
                  description: t("Texts.Permissions.Denied"),
                });
                showSettingsAlert("Media");
              }
            });
          } else if (result === RESULTS.GRANTED) {
            console.log(Texts.Permissions.Granted);
          }
        })
        .catch((error) => {
          console.warn(t("Texts.Permissions.IoSError"), error);
          Toast.show({
            description: t("Texts.Permissions.IOSErrorRequesting"),
          });
        });
    }
  };

  const performFileClickOperation = (item: DocumentItem) => {
    const extension = getUrlExtension(item?.file);
    const localFile = `${RNFS.DocumentDirectoryPath}/temporaryfile.${extension}`;
    const options = {
      fromUrl: item?.file,
      toFile: localFile,
    };

    RNFS.downloadFile(options)
      .promise.then(() => FileViewer.open(localFile))
      .then(() => {})
      .catch((error: any) => {
        Toast.show({ description: "Error opening File!!!" });
      });
  };

  const handleUploadDocuments = () => {
    if (uploadEnable) navigation.navigate(SCREEN_NAMES.uploadDocument);
    else
      Toast.show({
        description: "No categories available! Can't upload document",
      });
  };

  /**
   * API Implementation methods
   */
  const fetchUserDocuments = async () => {
    setIsLoading(true);
    try {
      const response = await apiService.get({
        endPoint: `${Config.BaseURL}${Config.EndPoints.fetchDocumentsList}`,
        withCredentials: true,
      });

      setIsLoading(false);

      if (response?.status === 200) {
        // Group documents by category
        const groupedDocuments = response?.data?.data.reduce(
          (sections: any, item: any) => {
            const category = item.category_fk.name_nn;
            if (!sections[category]) {
              sections[category] = [];
            }
            sections[category].push(item);
            return sections;
          },
          {}
        );

        // Transform the grouped object into a SectionList-friendly array
        const sections = Object.keys(groupedDocuments).map((category) => ({
          title: category,
          data: groupedDocuments[category],
        }));

        setDocumentList(sections);
      } else {
        Toast.show({ description: "Failed to fetch documents" });
      }
    } catch (error: any) {
      setIsLoading(false);
      if (error?.response?.status == 401) {
        handleTokenExpiry(navigation);
      } else if (error?.response?.status == 400) {
        Toast.show({
          description: JSON.stringify(error?.response?.data?.message),
        });
      } else {
        Toast.show({
          description: t("Texts.Common.ErrorMessage"),
        });
      }
    }
  };

  const fetchDocumentCategoriesList = async () => {
    setIsLoading(true);
    apiService
      .get({
        endPoint: `${Config.BaseURL}${Config.EndPoints.fetchDocumentCategories}`,
        withCredentials: true,
      })
      .then((response) => {
        setIsLoading(false);
        if (response.status === 200) {
          if (response?.data?.data?.length > 0) setUploadEnable(true);
          else setUploadEnable(false);
        }
      })
      .catch((error) => {
        setIsLoading(false);
        if (error?.response?.status == 401) {
          handleTokenExpiry(navigation);
        } else if (error?.response?.status == 400) {
          Toast.show({
            description: JSON.stringify(error?.response?.data?.message),
          });
        } else {
          Toast.show({
            description: t("Texts.Common.ErrorMessage"),
          });
        }
      });
  };

  /**
   * UI Implementation methods
   */
  const renderSectionHeader = ({
    section: { title },
  }: {
    section: Section;
  }) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionHeaderText}>{title}</Text>
    </View>
  );

  const renderListItem = ({ item }: { item: DocumentItem }) => {
    if (isLoading) {
      return <CreateProfileSkeleton fieldCount={2} showImage={false} />;
    } else {
      return (
        <TouchableOpacity
          style={styles.item}
          onPress={() => performFileClickOperation(item)}
        >
          <View style={styles.itemContent}>
            <View>
              <Text style={styles.file}>Name: {item?.file_name}</Text>
              <Text style={{ ...styles.file, fontSize: normalize(13.5) }}>
                Size: {formatBytes(item?.file_size)}
              </Text>
              <Text style={{ ...styles.file, fontSize: normalize(13) }}>
                Created At: {moment(item?.created_dt).format("LLLL")}
              </Text>
            </View>

            {selectedLanguage == "en" ? <ChevronRight /> : <BackIcon />}
          </View>
        </TouchableOpacity>
      );
    }
  };

  const emptyComponent = () => {
    if (isLoading) {
      return <CreateProfileSkeleton fieldCount={2} showImage={false} />;
    } else {
      return (
        <View style={styles.emptyView}>
          <Text style={styles.emptyLabel}>
            {t("Texts.Documents.NoDocuments")}
          </Text>
        </View>
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.flexContainer}>
        <Header
          showBackArrow
          screenName={t("Texts.Documents.ScreenName")}
          onPressBack={() => navigation.goBack()}
        />
        <TouchableOpacity style={styles.row} onPress={handleUploadDocuments}>
          <View style={styles.itemLeft}>
            <View style={[styles.privacyIconView, styles.iconView]}>
              <UploadDoc style={styles.icon} />
            </View>
            <Text
              fontSize={"18"}
              fontWeight={"semibold"}
              lineHeight={"24"}
              pl={"5"}
            >
              {t("Texts.Documents.Upload")}
            </Text>
          </View>
          <View style={styles.itemRight}>
            {selectedLanguage == "en" ? <ChevronRight /> : <BackIcon />}
          </View>
        </TouchableOpacity>
        <ScrollView
          style={styles.scrollview}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          <SectionList
            sections={documentList}
            keyExtractor={(item) => item?.document_id?.toString()}
            renderItem={renderListItem}
            renderSectionHeader={renderSectionHeader}
            ListEmptyComponent={emptyComponent}
            style={styles.sectionList}
          />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default DocumentsScreen;
