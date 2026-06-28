import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import {
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
  KeyboardAvoidingView,
  Platform,
  BackHandler,
  Animated,
  Linking,
} from "react-native";
import Icon from "react-native-vector-icons/FontAwesome";
import * as ImagePicker from "expo-image-picker";
import { Audio, ResizeMode, Video } from "expo-av";
import { Toast } from "native-base";
import LinearGradient from "react-native-linear-gradient";
import { useFocusEffect } from "@react-navigation/native";
import RNFS from "react-native-fs";
import FileViewer from "react-native-file-viewer";
import FastImage from "react-native-fast-image";
import { useSelector } from "react-redux";
import * as DocumentPicker from "react-native-document-picker";
import axios from "axios";
import { check, PERMISSIONS, request, RESULTS } from "react-native-permissions";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";

import { appColor } from "../../constants/colors";
import { styles } from "./styles";
import { apiService } from "../../api/apiservice";
import { Config, Config as Configuration } from "../../api/config";
import { SCREEN_NAMES } from "../../constants";
import {
  AttachmentProps,
  FileDocument,
  MediaModalProps,
  Message,
  MessageProps,
  ReplyMessageProps,
} from "./IChatDetailInterface";
import CustomHeader from "../../components/customHeader";
import {
  formatTimeToAMPM,
  getUrlExtension,
  handleTokenExpiry,
} from "../../utils/functions";
import {
  Audio1,
  Camera,
  Close_New,
  Cross,
  DefaultDocIcon,
  DocIcon,
  Documents,
  Gallery,
  PDF,
  PPT,
  Send,
  XLSIcon,
  XLSX,
} from "../../assets/svg";
import MediaModel from "./components/mediaModel";
import { openAppSettings } from "../../utils";
import ImageSkeleton from "./components/imageSkeleton";
import AudioSkeleton from "./components/audioSkeleton";
import FileSkeleton from "./components/fileSkeleton/indexx";

const ChatDetail = ({ route, navigation }: any) => {
  const { t } = useTranslation();
  const { user_data, access } = useSelector((state: any) => state.login);
  const translateX = useRef(new Animated.Value(0)).current;
  const { chat_group_id } = route.params;
  const flatListRef = useRef(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [textMessage, setTextMessage] = useState("");
  const [recording, setRecording] = useState(null);
  const [imageUri, setImageUri] = useState(null);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentPlaying, setCurrentPlaying] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [chat, setChat] = useState<any>({});
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [socketmessage, setsocketMessage] = useState<string>("Connecting...");
  const [connected, setConnected] = useState<boolean>(false);
  const [videoUri, setVideoUri] = useState(null);
  const [replyingMessage, setReplyingMessage] = useState<Message | null>(null);
  const [draggedMessage, setDraggedMessage] = useState<Message | null>(null);
  const [showAttachmentOptions, setShowAttachmentOptions] = useState(false);
  const [attachment, setAttachment] = useState<FileDocument | null>(null);
  const [attachmentModal, setAttachmentModal] = useState(false);
  const [attachmentId, setattachmentId] = useState();
  const [loadingStates, setLoadingStates] = useState({
    image: false,
    audio: false,
    video: false,
    file: false,
  });
  const [status, setStatus] = useState();
  const [paused, setPaused] = useState(false);
  const [currentPosition, setCurrentPosition] = useState();
  const [videoLength, setVideoLength] = useState(0);

  useEffect(() => {
    requestMicrophonePermissions();
  }, []);

  const requestMicrophonePermissions = useCallback(async () => {
    try {
      let permission;

      if (Platform.OS === "ios") {
        permission = PERMISSIONS.IOS.MICROPHONE;
      } else {
        permission = PERMISSIONS.ANDROID.RECORD_AUDIO;
      }

      const status = await check(permission);
      switch (status) {
        case RESULTS.UNAVAILABLE:
          console.log("This feature is not available on this device.");
          Toast.show({
            description: "Microphone not available on this device.",
          });
          break;
        case RESULTS.DENIED:
          console.log("The permission has not been requested or is denied.");
          const requestStatus = await request(permission);
          if (requestStatus === RESULTS.GRANTED) {
            console.log("Microphone permission granted.");
          } else {
            console.log("Microphone permission denied.");
            Toast.show({
              description: "Permission denied. Please enable it in settings.",
            });
            openAppSettings();
          }
          break;
        case RESULTS.GRANTED:
          console.log("Permission is granted.");
          break;
        case RESULTS.BLOCKED:
          console.log(
            "Permission is blocked and needs to be enabled manually."
          );
          Toast.show({
            description: "Permission blocked. Please enable it in settings.",
          });
          openAppSettings();
          break;
      }
    } catch (error) {
      console.error("Error while requesting microphone permissions:", error);
      Toast.show({
        description: "An error occurred while requesting permissions.",
      });
    }
  }, []);

  useEffect(() => {
    const ws = new WebSocket(
      `${Config.BaseWsURL}ws/chats/${chat_group_id}/?token=${access}`
    );

    ws.onopen = () => {
      setsocketMessage("Connected to WebSocket Server!");
      setConnected(true);
    };

    ws.onmessage = (e) => {
      try {
        const newMessage = JSON.parse(e.data);

        setMessages((prevMessages) => [newMessage, ...prevMessages]);
        setsocketMessage(`Received message: ${newMessage.content_nn}`);
      } catch (error) {
        console.error("Error parsing message data:", error);
      }
    };

    ws.onerror = (e) => {
      console.error("WebSocket Error: ", e.message);
      setsocketMessage("WebSocket error occurred.");
    };

    ws.onclose = (e) => {
      setsocketMessage("Connection closed.");

      setConnected(false);
    };

    setSocket(ws);

    // Cleanup WebSocket connection when the screen loses focus
    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, [chat_group_id]);

  useFocusEffect(
    useCallback(() => {
      getChat();
    }, [chat_group_id])
  );
  useEffect(() => {
    getMessages(page);
  }, [page, chat_group_id]);

  useEffect(() => {
    const backAction = () => {
      handleBackAction();
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, []);
  useEffect(() => {
    return () => {
      if (sound) {
        sound.setStatusAsync({
          shouldPlay: false,
        });
        setIsPlaying(false);
        setCurrentPlaying(null);
        setSound(null);
      }
    };
  }, [sound]);
  const fetchMoreMessages = useCallback(() => {
    if (hasNextPage) {
      setPage((prevPage) => prevPage + 1);
    }
  }, [hasNextPage]);
  const handleSendTextMessage = async (attachmentId: string | null) => {
    if (attachmentId ? true : textMessage.trim() || draggedMessage) {
      if (connected && socket) {
        let data = {
          content_nn: textMessage,
          attachments: attachmentId ? [attachmentId] : [],
          // reply_to_fk: replyingMessage ? replyingMessage?.message_id : null,
        };
        socket.send(JSON.stringify(data));
        setTextMessage("");

        setsocketMessage("Message sent to WebSocket Server!");
      } else {
        setsocketMessage("Not connected.");
      }
      setTextMessage("");
      setAttachmentModal(false);
      setDraggedMessage("");
      setAttachment(null);
      setattachmentId("");
      setShowAttachmentOptions(false);
    }
  };
  const handleInsertImage = async () => {
    const response: any = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      quality: 1,
    });
    if (response?.canceled) {
    } else if (response?.error) {
      Toast.show({
        description: "Error while uploading image from gallery.",
      });
    } else {
      setAttachment(response?.assets[0]);
      setAttachmentModal(true);
    }
  };
  const handlePickAudio = async () => {
    try {
      const result: any = await DocumentPicker.pick({
        type: [DocumentPicker.types.audio],
      });
      await uploadAttachements(
        result[0]?.uri,
        result[0]?.name,
        result[0]?.type
      );
    } catch (error) {
      if (DocumentPicker.isCancel(error)) {
      } else {
        throw error;
      }
    }
  };
  const handleCapturePhoto = async () => {
    try {
      const cameraPermission =
        await ImagePicker.requestCameraPermissionsAsync();
      if (cameraPermission.status !== "granted") {
        Toast.show({
          description:
            "Camera permission denied. Please enable it from settings.",
        });
        openAppSettings();
      }
      const response: any = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All,
        quality: 1,
      });
      if (response?.canceled) {
      } else if (response?.error) {
        Toast.show({
          description: "Error while uploading image from gallery.",
        });
      } else if (response?.assets && response?.assets?.length > 0) {
        setAttachment(response?.assets[0]);
        setAttachmentModal(true);
      }
    } catch (error) {}
  };
  const handlePickDocuments = async () => {
    try {
      const pickedDocument: any = await DocumentPicker.pick({
        type: [
          DocumentPicker.types.pdf,
          DocumentPicker.types.doc,
          DocumentPicker.types.docx,
        ],
      });
      setAttachment(pickedDocument[0]);
      setAttachmentModal(true);
    } catch (err) {
      if (DocumentPicker.isCancel(err)) {
      } else {
        throw err;
      }
    }
  };
  const handlePlayAudio = async (audioUri: string) => {
    // Case 1: If the audio is playing and a different audio is clicked, stop the current audio and reset
    if (isPlaying && currentPlaying !== audioUri && sound) {
      await sound.setStatusAsync({
        shouldPlay: false,
        positionMillis: 0,
      });
      setSound(null);
      setIsPlaying(false);
    }
    // Case 2: If the same audio is playing, pause it and save the current position
    if (isPlaying && currentPlaying === audioUri && sound) {
      const status: any = await sound.getStatusAsync();
      const currentPosition = status.positionMillis;
      await sound.setStatusAsync({
        shouldPlay: false,
      });
      setIsPlaying(false);
      setCurrentPosition(currentPosition);
    }
    // Case 3: If the same audio is paused or no audio is playing, resume from the paused position or start the new audio
    if (!isPlaying && currentPlaying === audioUri) {
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: audioUri },
        {
          shouldPlay: true,
          positionMillis: currentPosition ?? 0,
        }
      );
      setSound(newSound);
      setIsPlaying(true);
      setCurrentPlaying(audioUri);
      newSound.setOnPlaybackStatusUpdate(async (status: any) => {
        if (status.didJustFinish) {
          setIsPlaying(false);
          setCurrentPlaying(null);
          setSound(null);
        }
      });
    }

    // Case 4: If no audio is playing or paused, start a new audio
    if (!isPlaying && currentPlaying !== audioUri) {
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: audioUri },
        { shouldPlay: true }
      );
      setSound(newSound);
      setIsPlaying(true);
      setCurrentPlaying(audioUri);
      newSound.setOnPlaybackStatusUpdate(async (status: any) => {
        if (status.didJustFinish) {
          setIsPlaying(false);
          setCurrentPlaying(null);
          setSound(null);
        }
      });
    }
  };
  const addLoaderMessage = () => {
    let newMessage = {
      loader: true,
      sender_user_id: user_data?.id,
    };
    setMessages((prevMessages) => [newMessage, ...prevMessages]);
  };
  const removeLoaderMessage = () => {
    setMessages((prevMessages) =>
      prevMessages.filter((message) => !message.loader)
    );
  };
  const getFileIcon = (extension: any) => {
    switch (extension.toLowerCase()) {
      case "pdf":
        return <PDF width={26} style={styles.pdfIconContainer} />;
      case "doc":
      case "docx":
        return <DocIcon width={26} style={styles.pdfIconContainer} />;
      case "xlsx":
        return <XLSX width={26} style={styles.pdfIconContainer} />;
      case "xls":
        return <XLSIcon width={26} style={styles.pdfIconContainer} />;
      case "ppt":
      case "pptx":
        return <PPT width={26} style={styles.pdfIconContainer} />;
      default:
        return <DefaultDocIcon width={26} style={styles.pdfIconContainer} />;
    }
  };
  const handleImagePress = (uri: any) => {
    setImageUri(uri);
  };
  const handleVideoPress = (uri: any, length: number) => {
    setVideoLength(length);
    setVideoUri(uri);
  };
  const handleBackAction = () => {
    if (videoUri) {
      setVideoUri(null);
      navigation.navigate(SCREEN_NAMES.ChatDetail, {
        chat_group_id: chat_group_id,
      });
    } else if (imageUri) {
      setImageUri(null);
      navigation.navigate(SCREEN_NAMES.ChatDetail, {
        chat_group_id: chat_group_id,
      });
    } else {
      navigation.navigate(SCREEN_NAMES.messages);
    }
  };
  const handleFileDownload = async (fileUrl: string) => {
    const extension = getUrlExtension(fileUrl);
    const localFile = `${RNFS.DocumentDirectoryPath}/temporaryfile.${extension}`;

    const options = {
      fromUrl: fileUrl,
      toFile: localFile,
    };
    RNFS.downloadFile(options)
      .promise.then(() => FileViewer.open(localFile))
      .then(() => {})
      .catch((error: any) => {
        Toast.show({ description: "Error opening File!!!" });
      });
  };
  const handleCloseReply = () => {
    setReplyingMessage("");
  };
  const handleLinkPress = (url: string) => {
    const validUrl =
      url.startsWith("http://") || url.startsWith("https://")
        ? url
        : `https://${url}`;

    Linking.canOpenURL(validUrl)
      .then((supported) => {
        if (supported) {
          Linking.openURL(validUrl);
        } else {
          Toast.show({
            description: "Unable to open the link.",
          });
        }
      })
      .catch((err) => console.error("An error occurred", err));
  };

  /**
   *  API calling methods
   */
  const getChat = useCallback(async () => {
    try {
      const response = await apiService.get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.GroupDetails}${chat_group_id}/`,
        withCredentials: true,
      });
      if (response?.status === 200) {
        setChat(response?.data?.data);
      }
    } catch (error) {
      navigation.navigate(SCREEN_NAMES.messages);
      handleApiError(error);
    }
  }, [chat_group_id, navigation]);

  // Fetch messages based on page number
  const getMessages = useCallback(
    async (pageNumber: any) => {
      try {
        const response = await apiService.get({
          endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.GroupMessages}${chat_group_id}/?page=${pageNumber}`,
          withCredentials: true,
        });
        if (response?.status === 200) {
          if (response?.data?.results) {
            setHasNextPage(response?.data?.next !== null);
            setMessages((prevMessages) => [
              ...prevMessages,
              ...response?.data?.results,
            ]);
          }
        }
      } catch (error) {
        handleApiError(error);
      }
    },
    [chat_group_id]
  );
  const handleApiError = useCallback(
    (error: any) => {
      if (error?.response?.status === 401) {
        handleTokenExpiry(navigation);
      } else if (error?.response?.status === 400) {
        Toast.show({
          description: JSON.stringify(error?.response?.data?.message),
        });
      } else {
        Toast.show({ description: t("Texts.Common.ErrorMessage") });
      }
    },
    [navigation]
  );
  const uploadAttachements = async (uri: any, name: any, type: any) => {
    setShowAttachmentOptions(false);
    const loadingKey =
      type === "image" || type === "image/jpeg" || type === "image/png"
        ? "image"
        : type === "audio/mpeg" || type === "audio/wav"
        ? "audio"
        : type === "video/mp4" ||
          type === "video/x-msvideo" ||
          type === "video/x-matroska"
        ? "video"
        : "file";

    if (loadingKey) {
      addLoaderMessage();
      setLoadingStates((prevState) => ({
        ...prevState,
        [loadingKey]: true,
      }));
    }
    setAttachmentModal(false);
    const formData: FormData = new FormData();
    formData.append("file", {
      uri: Platform.OS === "ios" ? uri.replace("file://", "") : uri,
      name: name,
      type:
        type === "image" ? "image/jpeg" : type === "video" ? "video/mp4" : type,
    });
    await axios({
      url: Config.BaseURL + Config.EndPoints.UploadAttachment,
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
      .then(async (response: any) => {
        if (response?.status === 201) {
          setAttachmentModal(false);
          setattachmentId(response?.data?.data?.attachment_id);
          setLoadingStates((prevState) => ({
            ...prevState,
            [loadingKey]: false,
          }));

          removeLoaderMessage();
          await handleSendTextMessage(response?.data?.data?.attachment_id);
        }
      })
      .catch((error) => {
        setAttachmentModal(false);
        setLoadingStates((prevState) => ({
          ...prevState,
          [loadingKey]: false,
        }));

        removeLoaderMessage();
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

  const handleVoiceRecording = async () => {
    try {
      if (recording) {
        await recording?.stopAndUnloadAsync();
        const uri = recording?.getURI();
        setRecording(null);
        setMessages([
          ...messages,
          {
            id: Date.now().toString(),
            type: "audio",
            content: uri,
            sender: "self",
            timestamp: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          },
        ]);
      } else {
        const { recording } = await Audio.Recording.createAsync(
          Audio.RECORDING_OPTIONS_PRESET_HIGH_QUALITY
        );
        setRecording(recording);
      }
    } catch (error) {
      console.error("Error handling voice recording", error);
    }
  };

  const onGestureEvent = Animated.event(
    [{ nativeEvent: { translationX: translateX } }],
    { useNativeDriver: false }
  );

  const onGestureEnd = (event: any) => {
    const { translationX, translationY } = event.nativeEvent;
    if (Math.abs(translationX) > 50) {
      setReplyingMessage(draggedMessage);
    }
    Animated.spring(translateX, {
      toValue: 0,
      useNativeDriver: true,
      stiffness: 200,
      damping: 30,
    }).start();
  };

  /**
   * UI methods implementations
   */
  const RenderReplyMessage: React.FC<ReplyMessageProps> = ({
    replyingMessage,
  }) => {
    if (!replyingMessage) return null;

    return (
      <View style={styles.replyingMessageContainer}>
        <FastImage
          source={{ uri: replyingMessage.profile_picture }}
          style={styles.userImage}
        />
        <Text
          style={styles.draggedMessageText}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {replyingMessage.content_nn}
        </Text>
        <TouchableOpacity onPress={handleCloseReply}>
          <Icon name="close" size={20} color={appColor.black} />
        </TouchableOpacity>
      </View>
    );
  };

  const RenderMessage: React.FC<MessageProps> = ({
    item,
    index,
    userId,
    isPlaying,
    currentPlaying,
    translateX,
  }) => {
    const isSelf = item?.sender_user_id === userId;
    const isHyperlink = (text: string) => /(https?:\/\/[^\s]+)/g.test(text);
    const renderContentText = (text: string) =>
      isHyperlink(text) ? (
        <TouchableOpacity onPress={() => handleLinkPress(text)}>
          <Text style={styles.hyperlinkText}>{text}</Text>
        </TouchableOpacity>
      ) : (
        <Text style={styles.messageText}>{text}</Text>
      );

    return (
      <Animated.View
        style={[
          styles.messageContainer,
          isSelf ? styles.selfMessageContainer : styles.otherMessageContainer,
          { transform: [{ translateX }] },
        ]}
      >
        <View
          style={[
            styles.message,
            isSelf ? styles.selfMessage : styles.otherMessage,
          ]}
        >
          {!isSelf && (
            <>
              <FastImage
                source={{ uri: item.profile_picture }}
                style={[styles.senderImage, styles.outsideImage]}
              />
              <Text style={styles.senderName}>{item.sender_name}</Text>
            </>
          )}

          {item.reply_to_fk && (
            <View style={styles.replyContainer}>
              <Text style={styles.replyingToName}>
                {item.reply_to_fk.sender_name}
              </Text>
              <Text style={styles.replyingToContent}>
                {item.reply_to_fk.content_nn}
              </Text>
            </View>
          )}

          {item.message_type === "attachment" ? (
            <RenderAttachment
              attachments={item.attachments}
              content={item.content_nn}
              timestamp={item.timestamp}
              handleImagePress={handleImagePress}
              handleVideoPress={handleVideoPress}
              handleFileDownload={handleFileDownload}
              handlePlayAudio={handlePlayAudio}
              isPlaying={isPlaying}
              currentPlaying={currentPlaying}
            />
          ) : (
            <View>
              {renderContentText(item.content_nn || "")}
              <Text style={styles.timestamp}>
                {formatTimeToAMPM(item.timestamp)}
              </Text>
            </View>
          )}
        </View>
      </Animated.View>
    );
  };

  const RenderAttachment: React.FC<AttachmentProps> = ({
    attachments,
    content,
    timestamp,
    handleImagePress,
    handleVideoPress,
    handleFileDownload,
    handlePlayAudio,
    isPlaying,
    currentPlaying,
  }) => {
    return (
      <View style={styles.attachmentContainer}>
        {attachments && attachments.length > 0 ? (
          attachments.map((attachment, index) => (
            <View key={index} style={styles.attachmentContainer}>
              {attachment.file_type === "video" && (
                <TouchableOpacity
                  onPress={() =>
                    handleVideoPress(attachment.file, attachment.video_length)
                  }
                >
                  <FastImage
                    source={{ uri: attachment.video_thumbnail }}
                    style={styles.imageContainer}
                  />
                  <View style={styles.videoOverlay}>
                    <Icon
                      name="play-circle"
                      size={48}
                      color={appColor.black_light}
                    />
                  </View>
                </TouchableOpacity>
              )}

              {attachment.file_type === "audio" && (
                <TouchableOpacity
                  onPress={() => handlePlayAudio(attachment.file)}
                  style={styles.audioContainer}
                >
                  <Icon
                    name={
                      isPlaying && currentPlaying === attachment.file
                        ? "pause"
                        : "play"
                    }
                    size={20}
                    color="#333"
                    style={styles.audioIconContainer}
                  />
                  <Text style={styles.audioText}>
                    {isPlaying && currentPlaying === attachment.file
                      ? "Pause Audio"
                      : "Play Audio"}
                  </Text>
                </TouchableOpacity>
              )}

              {attachment.file_type === "image" && (
                <TouchableOpacity
                  onPress={() => handleImagePress(attachment.file)}
                >
                  <FastImage
                    source={{ uri: attachment.file }}
                    style={styles.imageContainer}
                  />
                </TouchableOpacity>
              )}

              {attachment.file_type === "file" && (
                <TouchableOpacity
                  onPress={() => handleFileDownload(attachment.file)}
                  style={styles.pdfContainer}
                >
                  {getFileIcon(attachment?.file.split(".").pop())}
                  <View>
                    <Text
                      style={styles.pdfSizeText}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      {attachment.file.split("/").pop()}
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            </View>
          ))
        ) : (
          <View>
            <Text style={styles.deletedattachmentText}>
              Your attachment has been deleted.
            </Text>
            {content && <Text style={styles.attachmentText}>{content}</Text>}
          </View>
        )}

        <Text style={styles.timestamp}>{formatTimeToAMPM(timestamp)}</Text>
      </View>
    );
  };

  const RenderMediaModal: React.FC<MediaModalProps> = ({
    imageUri,
    videoUri,
    handleBackAction,
    setImageUri,
    setVideoUri,
  }) => {
    return useMemo(() => {
      if (imageUri) {
        return (
          <Modal visible transparent onRequestClose={handleBackAction}>
            <View style={styles.modalContainer}>
              <FastImage source={{ uri: imageUri }} style={styles.modalImage} />
              <TouchableOpacity
                onPress={() => setImageUri(null)}
                style={styles.closeButton}
              >
                <Icon name="close" size={24} color={appColor.white} />
              </TouchableOpacity>
            </View>
          </Modal>
        );
      }

      if (videoUri) {
        return (
          <Modal visible transparent onRequestClose={handleBackAction}>
            <View style={styles.modalContainer}>
              <Video
                style={styles.modalVideo}
                source={{ uri: videoUri }}
                resizeMode={ResizeMode.CONTAIN}
                shouldPlay
              />
              <TouchableOpacity
                onPress={() => setVideoUri(null)}
                style={styles.closeButton}
              >
                <Icon name="close" size={24} color={appColor.white} />
              </TouchableOpacity>
            </View>
          </Modal>
        );
      }
      return null;
    }, [imageUri, videoUri]);
  };

  const renderTypeBar = () => (
    <View style={styles.bottomContainer}>
      <View
        style={[
          styles.textInputContainer,
          replyingMessage && styles.replyingContainer,
        ]}
      >
        <RenderReplyMessage
          replyingMessage={replyingMessage}
          handleCloseReply={() => setTextMessage("")}
        />

        <TextInput
          style={[
            styles.textInput,
            replyingMessage && styles.replyTextInput,
            { height: 50, alignContent: "center" },
          ]}
          placeholder={t("Texts.ChatDetail.TypeMessage")}
          value={textMessage}
          onChangeText={setTextMessage}
          placeholderTextColor={appColor.grey}
          multiline
        />

        <TouchableOpacity
          onPress={() => setShowAttachmentOptions(!showAttachmentOptions)}
        >
          <Icon name="paperclip" size={22} color={appColor.black} />
        </TouchableOpacity>

        {textMessage !== "" && (
          <TouchableOpacity onPress={handleCapturePhoto} style={styles.emoji}>
            <Icon name="camera" size={22} color={appColor.black} />
          </TouchableOpacity>
        )}
      </View>

      {/* Send / Capture Button */}
      <LinearGradient
        colors={appColor.gradientBtnColors}
        style={styles.sendButton}
      >
        <TouchableOpacity onPress={() => handleSendTextMessage(null)}>
          <Send />
        </TouchableOpacity>
      </LinearGradient>
    </View>
  );

  const attachmentOptions = () => (
    <View style={styles.pinContainer}>
      <TouchableOpacity
        style={styles.iconContainer}
        onPress={handlePickDocuments}
      >
        <Documents />
        <Text style={styles.iconText}>{t("Texts.SideMenu.UserDocuments")}</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.iconContainer}
        onPress={handleCapturePhoto}
      >
        <Camera />
        <Text style={styles.iconText}>
          {t("Texts.CreateProfile.ImageOptions.Camera")}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.iconContainer}
        onPress={handleInsertImage}
      >
        <Gallery />
        <Text style={styles.iconText}>
          {t("Texts.CreateProfile.ImageOptions.Gallery")}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.iconContainer} onPress={handlePickAudio}>
        <Audio1 />
        <Text style={styles.iconText}>{t("Texts.ChatDetail.Audio")}</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <CustomHeader
        groupName={chat?.name_nn}
        groupImage={chat?.image || ""}
        onBackPress={handleBackAction}
        chatGroupId={chat_group_id}
        navigation={navigation}
        members={chat?.members}
      />

      <KeyboardAvoidingView
        style={styles.container}
        keyboardVerticalOffset={Platform.OS === "ios" ? 70 : -210}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* Messages List */}
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={({ item, index }) => (
            <RenderMessage
              item={item}
              index={index}
              userId={0}
              isPlaying={isPlaying}
              currentPlaying={currentPlaying}
              translateX={translateX}
            />
          )}
          keyExtractor={(item, index) => index.toString()}
          style={styles.messageList}
          inverted
          onEndReached={fetchMoreMessages}
          onEndReachedThreshold={0.5}
        />

        {/* Media Modal */}
        <RenderMediaModal
          imageUri={imageUri}
          videoUri={videoUri}
          handleBackAction={handleBackAction}
          setImageUri={setImageUri}
          setVideoUri={setVideoUri}
        />

        {/* Bottom Input & Attachments */}
        {renderTypeBar()}

        {/* Attachment Options */}
        {showAttachmentOptions && attachmentOptions()}

        {/* Media Model for Attachments */}
        {attachment && (
          <MediaModel
            isVisible={attachmentModal}
            onClose={() => setAttachmentModal(false)}
            uri={attachment?.uri}
            name={
              attachment?.type === "image" || attachment?.type === "video"
                ? attachment?.fileName
                : attachment?.name
            }
            size={
              attachment?.type === "image" || attachment?.type === "video"
                ? attachment?.fileSize
                : attachment?.size
            }
            type={attachment?.type}
            message={textMessage}
            setMessage={setTextMessage}
            handleSend={() =>
              uploadAttachements(
                attachment.uri,
                attachment?.type === "image" || attachment?.type === "video"
                  ? attachment?.fileName
                  : attachment?.name,
                attachment.type
              )
            }
            groupName={chat?.name_nn}
          />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ChatDetail;
