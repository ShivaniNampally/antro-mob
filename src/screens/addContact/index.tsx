import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  Image as Img,
  NativeModules,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  Keyboard,
  TouchableWithoutFeedback,
  BackHandler,
} from "react-native";
import Contacts from "react-native-contacts";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { launchCamera, launchImageLibrary } from "react-native-image-picker";
import { Divider } from "native-base";
import ImagePicker from "react-native-image-crop-picker";
import { useTranslation } from "react-i18next";
import RNFS from "react-native-fs";
import { SafeAreaView } from "react-native-safe-area-context";
import { check, PERMISSIONS, request, RESULTS } from "react-native-permissions";
import { useDispatch, useSelector } from "react-redux";
import { TextInput } from "react-native-paper";
import { ActionSheet, Button } from "../../components";
import { AddPhoto, Close_New } from "../../assets/svg";
import { appColor } from "../../constants/colors";
import styles from "./styles";
import { normalize, WINDOW_HEIGHT } from "../../utils/normalize";
import { setContactsPermission } from "../../redux/reducers/permissions";
import { showSettingsAlert } from "../../utils/permissions";
import { normalizePhoneNumber } from "../../utils/functions";
import { SCREEN_NAMES } from "../../constants";

const { ContactManager } = NativeModules;

const AddContactScreen = () => {
  const emailInputRef = useRef<any>(null);

  const navigation: any = useNavigation();
  const { t } = useTranslation();
  const route = useRoute();
  const dispatch = useDispatch();
  const contactsPermission = useSelector(
    (state: any) => state.permissions.contactsPermission
  );
  const { contact: initialContact } = route?.params || {};
  const [initialNumber, setInitialNumber] = useState(
    initialContact?.phoneNumbers[0]?.number
  );
  console.log(initialContact?.recordID, "reocrdd");
  const [contact, setContact] = useState({
    givenName: initialContact?.givenName || "",
    familyName: initialContact?.familyName || "",
    phoneNumbers: initialContact?.phoneNumbers || [
      { label: "Mobile", number: "" },
    ],
    emailAddresses: initialContact?.emailAddresses || [
      { label: "work", email: "" },
    ],
    imageUri: initialContact?.imageUri || initialContact?.thumbnailPath || null,
    recordID: initialContact?.recordID,
  });
  const [userImage, setUserImage] = useState({
    uri: "",
    fileName: "",
    type: "",
  });
  console.log(userImage, "imgg");
  console.log(initialContact, "fff");
  console.log(contact, "contaaaa");
  useEffect(() => {
    if (initialContact?.recordID && !contact.recordID) {
      setContact((prev) => ({ ...prev, recordID: initialContact.recordID }));
    }
  }, [initialContact?.recordID]);

  const [showImageOptions, setShowImageOptions] = useState<boolean>(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const downloadImageToLocal = async (remoteUrl: string): Promise<string | null> => {
    try {
      const fileName = remoteUrl.substring(remoteUrl.lastIndexOf("/") + 1);
      const localPath = `${RNFS.DocumentDirectoryPath}/${fileName}`;

      const downloadResult = await RNFS.downloadFile({
        fromUrl: remoteUrl,
        toFile: localPath,
      }).promise;

      if (downloadResult.statusCode === 200) {
        return `file://${localPath}`;
      } else {
        console.warn("Download failed:", downloadResult.statusCode);
        return null;
      }
    } catch (err) {
      console.error("Failed to download image:", err);
      return null;
    }
  };
  useEffect(() => {
    const processInitialImage = async () => {
      const imageurl = contact?.imageUri;
      console.log(imageurl, 'iurllr');

      if (imageurl && imageurl.startsWith("http")) {
        const localImageUri = await downloadImageToLocal(imageurl); // ✅ fixed variable name
        console.log(localImageUri, 'localll');

        if (localImageUri) {
          setUserImage({
            uri: localImageUri,
            fileName: getFileNameFromUrl(imageurl),
            type: "image/jpeg",
          });
        }
      }
    };

    processInitialImage();
  }, [contact]);


  const getFileNameFromUrl = (url) => {
    return url.substring(url.lastIndexOf("/") + 1);
  };
  /**
   * 📌 Check & Request Permissions on Mount
   */
  useEffect(() => {
    if (!contactsPermission) {
      requestContactsPermissions();
      if (initialContact?.givenName) {
        getFilteredContact(initialContact?.givenName);
      }
    }
  }, [contactsPermission]);
  useEffect(() => {
    const backAction = async () => {
      console.log("backe claed");
      await handleBackAction(contact);
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, [navigation, contact]);
  useEffect(() => {
    const timer = setTimeout(() => {
      emailInputRef.current?.focus();
    }, 300); // small delay helps layout complete

    return () => clearTimeout(timer);
  }, []);

  const handleBackAction = async (contact = null) => {
    const recordId = contact?.recordID || initialContact?.recordID;

    if (recordId) {
      try {
        const updatedContact = await Contacts.getContactById(recordId);
        if (updatedContact) {
          navigation.navigate(SCREEN_NAMES.contactDetails, {
            contact: {
              ...updatedContact,
              phoneNumber: updatedContact.phoneNumbers?.[0]?.number,
              profileImage: updatedContact.thumbnailPath,
            },
          });
          return;
        }
      } catch (error) {
        console.error("Failed to fetch contact by ID", error);
      }
    }

    // Fallback
    navigation.goBack();
  };

  const getFilteredContact = async (searchQuery: string) => {
    console.log("calleddtt");
    try {
      const allContacts = await Contacts.getAll();
      const filteredContact = allContacts.find(
        (contact) =>
          contact.displayName
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          contact.phoneNumbers.some(
            (p) =>
              normalizePhoneNumber(p.number) ===
              normalizePhoneNumber(searchQuery)
          )
      );

      if (filteredContact) {
        return filteredContact;
      } else {
        console.log("❌ No contact found for:", searchQuery);
        return null;
      }
    } catch (error) {
      console.error("❌ Error fetching contacts:", error);
      return null;
    }
  };

  /**
   * 📌 Request Contacts Permissions (Android & iOS)
   */
  const requestContactsPermissions = async () => {
    let permissionType =
      Platform.OS === "android"
        ? PERMISSIONS.ANDROID.WRITE_CONTACTS
        : PERMISSIONS.IOS.CONTACTS;

    const contactsPermissionStatus = await check(permissionType);
    if (contactsPermissionStatus === RESULTS.GRANTED) {
      dispatch(setContactsPermission(true));
    } else if (contactsPermissionStatus === RESULTS.BLOCKED) {
      dispatch(setContactsPermission(false));
      showSettingsAlert("Contacts");
    } else {
      const contactsRequestResult = await request(permissionType);
      dispatch(
        setContactsPermission(contactsRequestResult === RESULTS.GRANTED)
      );
    }
  };

  /**
   * 📌 Save or Update Contact
   */

  const saveContact = async () => {
    console.log(contact, "kjkjk");
    if (!contact?.givenName || !contact?.phoneNumbers?.[0]?.number) {
      Alert.alert("Error", "First Name and Phone Number are required.");
      return;
    }

    try {
      // const normalizedPhone = normalizePhoneNumber(
      //   contact.phoneNumbers[0].number
      // );
      const normalizedPhone = contact.phoneNumbers[0].number;
      if (normalizedPhone.length < 10 && !validatePhone(normalizedPhone)) {
        Alert.alert("Error", "Please provide a valid number");
        return;
      }

      if (contact?.recordID) {
        console.log("went insidee",contact.recordID);
        // Fetch original contact to update
        const contactToUpdate = await Contacts.getContactById(contact.recordID);

        if (!contactToUpdate) {
          // Contact not found in device
          Alert.alert("Error", "Something went wrong please try again");
          navigation.navigate(SCREEN_NAMES.authenticCaller);
          return;
        }
        console.log(contactToUpdate, 'ttt')
        const updatedContact = {
          ...contactToUpdate,
          givenName: contact.givenName?.trim(),
          familyName: contact.familyName?.trim() || "",
          displayName: `${contact.givenName} ${contact.familyName || ""}`.trim(),
          note: contact.note || "",
          phoneNumbers: [
              {
                id: contactToUpdate.phoneNumbers?.[0]?.id, // re-use the ID if available
                label: contact.phoneNumbers?.[0]?.label || "Mobile",
                number: contact.phoneNumbers?.[0]?.number || "", // only update this one
              },
            ],
          emailAddresses: (contact.emailAddresses || []).map((e) => ({
            label: e.label || "work",
            email: e.email || "",
          })),
        };
        await Contacts.updateContact(updatedContact);

        if (userImage?.uri) {
          await updateContactWithImage(contact.recordID);
        }
        

        
        const allContacts = await Contacts.getAll();
        const updated = allContacts.find((c) =>
          c.phoneNumbers.some((p) => p.number === updatedContact.phoneNumbers[0].number)
        );

        // Use updated record
        if (updated) {
          updated.phoneNumber = updated?.phoneNumbers[0]?.number;
          updated.profileImage = updated?.thumbnailPath;
          navigation.navigate(SCREEN_NAMES.contactDetails, {
            contact: updated,
          });
        }else{
          Alert.alert("Error", "Failed to save contact. Please try again.");
        }
        Alert.alert("Success", "Contact updated successfully!");
        return
      } else {
        console.log("elssee");
        // Prevent adding if duplicate exists
        const existing = await Contacts.getContactsByPhoneNumber(
          normalizedPhone
        );
        if (existing.length > 0) {
          Alert.alert(
            "Duplicate",
            "A contact with this number already exists."
          );
          return;
        }

        const newContact = {
          givenName: contact.givenName?.trim(),
          familyName: contact.familyName?.trim() || "",
          displayName: `${contact.givenName} ${contact.familyName || ""
            }`.trim(),
          note: contact.note || "",
          phoneNumbers: [
            {
              label: contact.phoneNumbers?.[0]?.label || "Mobile",
              number: normalizedPhone,
            },
          ],
          emailAddresses: (contact.emailAddresses || []).map((e) => ({
            label: e.label || "work",
            email: e.email || "",
          })),
        };

        const created = await Contacts.addContact(newContact);
        created.phoneNumber = created.phoneNumbers?.[0]?.number;
        if (userImage?.uri && created?.recordID) {
          console.log("calleedd");
          await updateContactWithImage(created.recordID);
          const updatedContact = await Contacts.getContactById(
            created.recordID
          );
          console.log(updatedContact, "updateddd");
          if (updatedContact) {
            updatedContact.phoneNumber = created.phoneNumbers?.[0]?.number;
            updatedContact.profileImage = updatedContact.thumbnailPath;
            navigation.navigate(SCREEN_NAMES.contactDetails, {
              contact: updatedContact,
            });
            return;
          } else {
            Alert.alert("Error", "Something went wrong");
          }

          return;
        }
        navigation.navigate(SCREEN_NAMES.contactDetails, { contact: created });
        return
      }
      // console.log('calllleddd')
      
      // Find the contact by new number or name
      
      // const newContact = await Contacts.getContactById(contact.recordID)
      // if (newContact) {
      //   newContact.phoneNumber = newContact?.phoneNumbers[0]?.number;
      //   newContact.profileImage = newContact?.thumbnailPath;
      //   navigation.navigate(SCREEN_NAMES.contactDetails, {
      //     contact: newContact,
      //   });
      // } else {
      //   Alert.alert("Error", "Failed to save contact. Please try again.");
      // }

      // navigation.goBack();
    } catch (error) {
      console.error("❌ Error saving contact:", error);
      Alert.alert("Error", "Failed to save contact. Please try again.");
    }
  };

  /**
   * 📌 *Update Contact with Image*
   */
  const updateContactWithImage = async (recordID: string) => {
    try {
      if (!userImage?.uri) return;

      let imagePath = userImage.uri;

      if (Platform.OS === "ios") {
        imagePath = await convertPhToFile(imagePath); // iOS specific
      }

      const contact = await Contacts.getContactById(recordID);

      if (!contact?.rawContactId && Platform.OS === "android") {
        console.warn("Missing rawContactId on Android. Update will not work.");
        return;
      }

      await NativeModules.ContactManager.updateContactImage(
        Platform.OS === "android" ? contact?.rawContactId : contact?.recordID,
        imagePath
      );

      console.log("Image updated successfully.");
    } catch (error) {
      console.error("Failed to update image:", error);
    }
  };

  /**
   * ðŸ“Œ *Open Camera & Crop Image*
   */
  const showCamera = async () => {
    try {
      const res = await launchCamera({ mediaType: "photo", quality: 1 });
      if (res?.assets && res?.assets?.length > 0) {
        const imagePath = await processImage(res?.assets[0]?.uri);
        if (imagePath) {
          updateImageState(imagePath);
        }
      }
    } catch (error) {
      console.error("Camera error:", error);
    }
  };

  /**
   * ðŸ“Œ Open Gallery
   */
  const uploadFromGallery = async () => {
    try {
      const res = await launchImageLibrary({ mediaType: "photo", quality: 1 });
      if (res?.assets && res?.assets?.length > 0) {
        const imagePath = await processImage(res?.assets[0]?.uri);
        if (imagePath) {
          updateImageState(imagePath);
        }
      }
    } catch (error) {
      console.error("Camera error:", error);
    }
  };

  const processImage = async (uri: string) => {
    try {
      let imagePath = uri;

      if (Platform.OS === "ios" && imagePath.includes("ph://")) {
        imagePath = await convertPhToFile(imagePath);
      }

      const croppedImage = await ImagePicker.openCropper({
        path: imagePath,
        width: 300,
        height: 300,
        cropping: true,
        cropperCircleOverlay: true,
        mediaType: "photo",
      });

      // User cancelled cropping
      if (!croppedImage || !croppedImage.path) {
        return null;
      }

      return croppedImage.path;
    } catch (error) {
      console.error("Error processing image:", error);
      return null;
    }
  };

  /**
   * ðŸ“Œ Convert PHAsset to File Path
   */
  const convertPhToFile = async (phUri: string) => {
    const assetID = phUri.split("ph://")[1];
    const tempFile = `${RNFS.TemporaryDirectoryPath}${assetID}.jpg`;

    const fileExists = await RNFS.exists(tempFile);
    if (fileExists) return `file://${tempFile}`;

    await RNFS.copyAssetsFileIOS(phUri, tempFile, 0, 0);
    return `file://${tempFile}`;
  };

  /**
   * âœ… Convert ph:// to file:// and ensure path exists
   */
  const resolveImagePath = async (uri: string): Promise<string | null> => {
    try {
      if (!uri) return null;

      let finalPath = uri;

      // Convert iOS PHAsset URI
      if (Platform.OS === "ios" && uri.startsWith("ph://")) {
        const assetID = uri.replace("ph://", "");
        const destPath = `${RNFS.TemporaryDirectoryPath}${assetID}.jpg`;
        await RNFS.copyAssetsFileIOS(uri, destPath, 0, 0);
        finalPath = `file://${destPath}`;
      }

      // Ensure file:// prefix
      if (Platform.OS === "ios" && !finalPath.startsWith("file://")) {
        finalPath = `file://${finalPath}`;
      }

      const fileExists = await RNFS.exists(finalPath.replace("file://", ""));
      if (!fileExists) {
        console.warn("Resolved image does not exist:", finalPath);
        return null;
      }

      return finalPath;
    } catch (error) {
      console.error("Failed to resolve image path:", error);
      return null;
    }
  };

  /**
   * ðŸ“Œ *Update UI & State*
   */
  const updateImageState = (imagePath: string) => {
    setUserImage({
      uri: imagePath,
      fileName: "profile.jpg",
      type: "image/jpeg",
    });
    setContact((prev) => ({ ...prev, imageUri: imagePath }));
    setShowImageOptions(false);
  };

  const removeImage = () => {
    setUserImage({ uri: "", fileName: "", type: "" });
    setContact((prev) => ({ ...prev, imageUri: null }));
    setShowImageOptions(false);
  };

  /**
   * Dismiss the keyboard when tapping outside inputs
   */
  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };
  const validatePhone = (number: string) => {
    const cleaned = number.replace(/\s+/g, "");
    const pattern = /^(?:\+91|91)?\d{10}$/;
    return pattern.test(cleaned);
  };

  const renderImageOptions = () => (
    <ActionSheet
      isOpen={showImageOptions}
      onClose={() => setShowImageOptions(false)}
      hideDragIndicator
    >
      <View style={styles.bottomSheetMainView}>
        <View style={[styles.bottomSheetRow, { justifyContent: "flex-end" }]}>
          <TouchableOpacity onPress={() => setShowImageOptions(false)}>
            <Close_New />
          </TouchableOpacity>
        </View>
        <Text style={styles.bottomText}>
          {t("Texts.CreateProfile.ImageOptions.SelectOption")}
        </Text>
        <TouchableOpacity
          style={styles.bottomSheetRow}
          onPress={() => showCamera()}
        >
          <Text style={styles.bottomSheetText}>
            {t("Texts.CreateProfile.ImageOptions.Camera")}
          </Text>
        </TouchableOpacity>
        <Divider
          bg={appColor.primary_light}
          width={"90%"}
          style={styles.center}
        />
        <TouchableOpacity
          style={styles.bottomSheetRow}
          onPress={() => uploadFromGallery()}
        >
          <Text style={styles.bottomSheetText}>
            {t("Texts.CreateProfile.ImageOptions.Gallery")}
          </Text>
        </TouchableOpacity>
        {userImage.uri !== "" && (
          <Divider
            bg={appColor.primary_light}
            width={"90%"}
            style={styles.center}
          />
        )}
        {userImage.uri !== "" && (
          <TouchableOpacity
            style={styles.bottomSheetRow}
            onPress={() => removeImage()}
          >
            <Text style={[styles.bottomSheetText, styles.red]}>
              {t("Texts.CreateProfile.ImageOptions.Remove")}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </ActionSheet>
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: appColor.bgColor }]}
    >
      <TouchableWithoutFeedback onPress={dismissKeyboard}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
          {/* Header */}
          <View
            style={[
              styles.header,
              {
                paddingBottom: normalize(30),
                backgroundColor: appColor.bgColor,
              },
            ]}
          >
            <TouchableOpacity onPress={() => handleBackAction()}>
              <Icon name="arrow-back" size={24} color={appColor.black} />
            </TouchableOpacity>
            <Text style={styles.headerTitle1}>
              {contact?.recordID ? "Edit Contact" : "New Contact"}
            </Text>
          </View>
          <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
            {/* Profile Image Picker */}
            <TouchableOpacity
              style={[
                styles.imageContainer,
                {
                  marginBottom: 0,
                  paddingBottom: normalize(30),
                  width: WINDOW_HEIGHT * 0.15,
                  alignSelf: "center",
                },
              ]}
              onPress={() => setShowImageOptions(true)}
              activeOpacity={0.7}
            >
              {contact?.imageUri ? (
                <Img
                  source={{ uri: contact?.imageUri }}
                  style={styles.profileImage}
                />
              ) : (
                <View style={styles.placeholderImage}>
                  <AddPhoto />
                </View>
              )}
              <Text style={styles.imageLabel}>
                {contact?.imageUri ? "Update photo" : "Add photo"}
              </Text>
            </TouchableOpacity>

            {/* Input Fields */}
            <View style={styles.form}>
              <TextInput
                mode="outlined"
                placeholder="First Name"
                value={contact?.givenName}
                onChangeText={(text) =>
                  setContact((prev) => ({
                    ...prev,
                    givenName: text,
                  }))
                }
                maxLength={30}
                placeholderTextColor={appColor.placeHolder}
                outlineColor={appColor.placeHolder}
                onFocus={() => setFocusedField("firstName")}
                onBlur={() => setFocusedField(null)}
                activeOutlineColor={
                  focusedField === "firstName"
                    ? appColor.primary_new
                    : appColor.placeHolder
                }
                outlineStyle={styles.outlineStyle}
                style={styles.input}
              />
              <TextInput
                mode="outlined"
                placeholder="Last Name"
                value={contact?.familyName}
                onChangeText={(text) =>
                  setContact((prev) => ({ ...prev, familyName: text }))
                }
                maxLength={30}
                placeholderTextColor={appColor.placeHolder}
                outlineColor={appColor.placeHolder}
                onFocus={() => setFocusedField("lastName")}
                onBlur={() => setFocusedField(null)}
                activeOutlineColor={
                  focusedField === "lastName"
                    ? appColor.primary_new
                    : appColor.placeHolder
                }
                outlineStyle={styles.outlineStyle}
                style={styles.input}
              />
              <TextInput
                mode="outlined"
                placeholder="Phone Number"
                keyboardType="phone-pad"
                value={
                  contact?.phoneNumbers?.[0]?.number?.replace(/\s+/g, "") || ""
                }
                onChangeText={(text) => {
                  const cleaned = text.replace(/\s+/g, "");

                  // Update the state normally
                  setContact((prev) => ({
                    ...prev,
                    phoneNumbers: [{ label: "Mobile", number: cleaned }],
                  }));

                  // Show validation error
                  // if (cleaned.length > 0 && ) {
                  //   setPhoneError("Enter a valid number");
                  // } else {
                  //   setPhoneError("");
                  // }
                }}
                maxLength={13}
                placeholderTextColor={appColor.placeHolder}
                outlineColor={appColor.placeHolder}
                onFocus={() => setFocusedField("phone")}
                onBlur={() => setFocusedField(null)}
                activeOutlineColor={
                  focusedField === "phone"
                    ? appColor.primary_new
                    : appColor.placeHolder
                }
                outlineStyle={styles.outlineStyle}
                style={styles.input}
              />

              <TextInput
                mode="outlined"
                placeholder="Email Address"
                value={contact?.emailAddresses?.[0]?.email || ""}
                onChangeText={(text) =>
                  setContact((prev) => ({
                    ...prev,
                    emailAddresses: [{ label: "work", email: text }],
                  }))
                }
                maxLength={50}
                placeholderTextColor={appColor.placeHolder}
                outlineColor={appColor.placeHolder}
                onFocus={() => setFocusedField("email")}
                onBlur={() => setFocusedField(null)}
                activeOutlineColor={
                  focusedField === "email"
                    ? appColor.primary_new
                    : appColor.placeHolder
                }
                outlineStyle={styles.outlineStyle}
                style={styles.input}
              />
              <Button
                text={t("Texts.AddContact.Save")}
                style={styles.continueButton}
                onPress={saveContact}
                textStyle={styles.buttonLabel}
              />
            </View>

            {renderImageOptions()}
          </ScrollView>
        </KeyboardAvoidingView>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
};

export default AddContactScreen;
