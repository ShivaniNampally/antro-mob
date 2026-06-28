// import React, { useEffect, useState, FunctionComponent } from "react";
// import Geolocation from "@react-native-community/geolocation";
// import {
//   Divider,
//   Toast,
//   VStack,
//   Center,
//   HStack,
//   Button,
//   Box,
// } from "native-base";
// import {
//   FlatList,
//   Image,
//   PermissionsAndroid,
//   Platform,
//   TouchableOpacity,
//   View,
// } from "react-native";
// import LinearGradient from "react-native-linear-gradient";
// import { useSelector } from "react-redux";

// //local imports
// import { ActionSheet, Loader, Text, TextInput } from "../../components";
// import {
//   Comment,
//   Heart,
//   HeartFill,
//   Save,
//   UnSave,
//   UserIcon,
//   Userverified,
// } from "../../assets/svg";
// import styles from "./styles";
// import FooterNavbar from "../../components/footer-navbar";
// import { appColor } from "../../constants/colors";
// import { WINDOW_WIDTH, normalize } from "../../utils/normalize";
// import Texts from "../../constants/texts";
// import { Config as Configuration } from "../../api/config";
// import { SCREEN_NAMES } from "../../constants";
// import { handleTokenExpiry } from "../../utils/functions";
// import { apiService } from "../../api/apiservice";

// const SearchScreen: FunctionComponent<any> = ({ navigation }) => {
//   const [isOpen, setIsOpen] = useState(false);
//   const [searchResults, setSearchResults] = useState<any>([]);

//   const [searchInputValue, setSearchInputValue] = useState("");
//   const [radiusValue, setRadiusValue] = useState(5);
//   const [currentLongitude, setCurrentLongitude] = useState("-73.181669");
//   const [currentLatitude, setCurrentLatitude] = useState("-10.33380");
//   const [locationStatus, setLocationStatus] = useState("");
//   const [isLoading, setIsLoading] = useState(false);
//   const { activeProfile } = useSelector((state: any) => state.login);

//   useEffect(() => {
//     requestLocationPermission();
//   }, []);

//   const handleChange = async (text: string) => {
//     const regex = /[^\w\s]/g;
//     const resultString = text.replace(regex, "");
//     setSearchInputValue(resultString);
//     if (text?.length > 1) getSearchResults(text);
//     if (text?.length < 1) setSearchResults([]);
//   };

//   const handleByRadius = () => {
//     setIsOpen(true);
//   };

//   const handleRadiusClear = () => {
//     setIsOpen(false);
//     setRadiusValue(5);
//   };

//   const handleApplyRadius = () => {
//     setIsOpen(false);
//   };

//   const getOneTimeLocation = () => {
//     Geolocation.getCurrentPosition(
//       (position: any) => {
//         const currentLongitude = JSON.stringify(position.coords.longitude);
//         const currentLatitude = JSON.stringify(position.coords.latitude);
//         setCurrentLongitude(currentLongitude);
//         setCurrentLatitude(currentLatitude);
//       },
//       (error: any) => {},
//       {
//         enableHighAccuracy: false,
//         timeout: 30000,
//         maximumAge: 1000,
//       }
//     );
//   };

//   const requestLocationPermission = async () => {
//     if (Platform.OS === "ios") {
//       getOneTimeLocation();
//       subscribeLocationLocation();
//     } else {
//       try {
//         const granted: any = await PermissionsAndroid.request(
//           PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
//           {
//             title: "Location Access Required",
//             message: "This App needs to Access your location",
//           }
//         );
//         if (granted === PermissionsAndroid.RESULTS.GRANTED) {
//           //To Check, If Permission is granted
//           getOneTimeLocation();
//           subscribeLocationLocation();
//         } else {
//           setLocationStatus("Permission Denied");
//         }
//       } catch (err) {}
//     }
//   };

//   const subscribeLocationLocation = () => {
//     let watchID: any = Geolocation.watchPosition(
//       (position: any) => {
//         const currentLongitude = JSON.stringify(position.coords.longitude);
//         const currentLatitude = JSON.stringify(position.coords.latitude);

//         setCurrentLongitude(currentLongitude);
//         setCurrentLatitude(currentLatitude);
//       },
//       (error: any) => {
//         setLocationStatus(error.message);
//       },
//       {
//         enableHighAccuracy: false,
//         maximumAge: 1000,
//       }
//     );
//   };

//   const handleProfileSave = async (profile_id: number) => {
//     setIsLoading(true);
//     await apiService
//       .post({
//         endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.SaveProfile}`,
//         withCredentials: true,
//         payload: {
//           profile_id,
//         },
//       })
//       .then((response) => {
//         setIsLoading(false);
//         if (response?.status == 200) {
//           Toast.show({ description: Texts.ToastMessage.ProfileSaveSuccess });
//           getSearchResults(searchInputValue);
//         } else if (response?.status == 401 || response?.status == 403) {
//           handleTokenExpiry(navigation);;
//         }
//       })
//       .catch((err) => {
//         setIsLoading(false);
//       });
//   };

//   const handleProfileUnSave = async (profile_id: number) => {
//     setIsLoading(true);
//     await apiService
//       .post({
//         endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.UnSaveProfile}`,
//         withCredentials: true,
//         payload: {
//           profile_id,
//         },
//       })
//       .then((response) => {
//         setIsLoading(false);
//         if (response?.status == 200) {
//           Toast.show({ description: Texts.ToastMessage.ProfileUnsave });
//           getSearchResults(searchInputValue);
//         } else if (response?.status == 401 || response?.status == 403) {
//           handleTokenExpiry(navigation);;
//         }
//       })
//       .catch((err) => {
//         setIsLoading(false);
//       });
//   };

//   const getSearchResults = async (searchInputValue: string) => {
//     await apiService
//       .post({
//         endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.GetSearchResults}`,
//         withCredentials: true,
//         payload: {
//           name: searchInputValue,
//           sort_by: null,
//           location: {
//             latitude: 17.38714,
//             longitude: 78.491684,
//             distance: 10000000,
//           },
//         },
//       })
//       .then((response) => {
//         if (response?.status == 200) {
//           setSearchResults(response.data.data);
//         } else if (response?.status == 401 || response?.status == 403) {
//           handleTokenExpiry(navigation);;
//         }
//       })
//       .catch((err) => {});
//   };

//   const postProfileLike = async (itemId: any) => {
//     setIsLoading(true);
//     await apiService
//       .post({
//         endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.ProfileLikes}`,
//         withCredentials: true,
//         payload: {
//           base_profile: activeProfile?.id,
//           other_profile: itemId,
//         },
//       })
//       .then((response: any) => {
//         setIsLoading(false);
//         if (response.status === 201) {
//           getSearchResults(searchInputValue);
//         } else if (response?.status == 401 || response?.status == 403) {
//           handleTokenExpiry(navigation);;
//         }
//       })
//       .catch((err: any) => {
//         setIsLoading(false);
//       });
//   };

//   const postProfileUnlike = async (selectedId: any) => {
//     setIsLoading(true);
//     await apiService
//       .delete({
//         endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.ProfileLikes}${activeProfile?.id}/${selectedId}/`,
//         withCredentials: true,
//         payload: {
//           base_profile: activeProfile?.id,
//           other_profile: selectedId,
//         },
//       })
//       .then((response: any) => {
//         setIsLoading(false);
//         if (response.status === 200) {
//           getSearchResults(searchInputValue);
//         } else if (response?.status == 401 || response?.status == 403) {
//           handleTokenExpiry(navigation);;
//         } else {
//           Toast.show({ description: "You can't unlike this profile!" });
//         }
//       })
//       .catch((err: any) => {
//         setIsLoading(false);
//       });
//   };

//   const _renderSearchItems = (item?: any) => (
//     <View
//       style={{
//         ...styles.exexternalProfileListView,
//         backgroundColor: item?.disabled
//           ? appColor?.disableaGrey
//           : appColor?.smoke_white,
//       }}
//       key={item?.id}
//     >
//       <View style={styles.headerBackground}>
//         <View style={styles.externalUserLeftView}>
//           {item?.image ? (
//             <Image
//               source={{ uri: item?.image }}
//               style={styles.cardProfileImage}
//               resizeMode="contain"
//             />
//           ) : (
//             <UserIcon style={styles.defaultIcon} />
//           )}
//         </View>
//         <View style={styles.externalUserRightView}>
//           <View style={styles.row}>
//             <Text
//               style={styles.externalUserName}
//               numberOfLines={1}
//               ellipsizeMode="tail"
//             >
//               {item?.name}
//             </Text>
//             {item?.verified_by_user && (
//               <Userverified style={styles.verifyIcon} />
//             )}
//           </View>
//           <View style={styles.elementWrapper}>
//             <Text style={styles.externalUserName} noOfLines={1}>
//               {item?.email}
//             </Text>
//             <Text style={styles.externalUserName}>{item?.phone_number}</Text>
//             <Text
//               style={styles.externalUserRole}
//               noOfLines={1}
//               ellipsizeMode="tail"
//             >
//               {item?.designation}
//             </Text>
//             <Text style={styles.aboutUser} noOfLines={1} ellipsizeMode="tail">
//               {item?.about}
//             </Text>
//           </View>
//         </View>
//       </View>
//       <TouchableOpacity
//         onPress={() =>
//           navigation.navigate(SCREEN_NAMES.viewProfile, {
//             ProfileID: item?.antro_id,
//             id: item?.id,
//           })
//         }
//         style={styles.infoIcon}
//         hitSlop={styles.hitslop}
//       >
//         {/* <LottieView
//           source={require("../../assets/json/info.json")}
//           style={styles.infoLottie}
//           autoPlay
//           loop
//         /> */}
//       </TouchableOpacity>

//       <Divider
//         bg={item?.disabled ? appColor.iconGrey : appColor.profileCardBorder}
//         style={styles.divider}
//       />
//       <View style={styles.row}>
//         <View style={styles.headerLeft}>
//           <TouchableOpacity
//             style={{ flexDirection: "row" }}
//             onPress={() => {
//               if (item?.liked) {
//                 postProfileUnlike(item?.id);
//               } else {
//                 postProfileLike(item?.id);
//               }
//             }}
//           >
//             {item?.liked ? (
//               <HeartFill style={[styles.heartIcon]} />
//             ) : (
//               <Heart style={[styles.heartIcon]} />
//             )}
//             <Text style={styles.count}>{item?.likes_count}</Text>
//           </TouchableOpacity>
//           <TouchableOpacity
//             onPress={() => {
//               navigation.navigate(SCREEN_NAMES.viewProfile, {
//                 ProfileID: item?.antro_id,
//                 id: item?.id,
//               });
//             }}
//             style={styles.rowView}
//           >
//             <Comment style={[styles.chatIcon]} />
//             <Text style={styles.count}>{item?.all_comments_count}</Text>
//           </TouchableOpacity>
//         </View>
//         <View style={styles.headerRight}>
//           <TouchableOpacity
//             onPress={() => {
//               item?.saved
//                 ? handleProfileUnSave(item?.id)
//                 : handleProfileSave(item?.id);
//             }}
//           >
//             {item.saved ? <Save /> : <UnSave />}
//           </TouchableOpacity>
//         </View>
//       </View>
//     </View>
//   );

//   const renderSearchResults = () => {
//     return (
//       <FlatList
//         data={searchResults}
//         renderItem={({ item }: any) => _renderSearchItems(item)}
//         keyExtractor={(item, index) => index.toString()}
//         ListEmptyComponent={renderNoResults}
//         style={{ marginBottom: normalize(50) }}
//       />
//     );
//   };

//   const renderNoResults = () => {
//     return (
//       <View style={styles.emptyView}>
//         <Center>
//           <LottieView
//             source={require("../../assets/json/process1.json")}
//             style={styles.noresultIcon}
//             autoPlay
//             loop
//           />
//         </Center>
//         <Center>
//           <Text fontSize={"18"} fontWeight={"semibold"}>
//             {searchInputValue && Texts.Search.NotFound}
//           </Text>
//         </Center>
//         <Center>
//           <Text m={"5"} fontSize={"16"} fontWeight={"regular"}>
//             {searchInputValue && Texts.Search.NoResultsDescription}
//             {!searchInputValue && Texts.Search.SearchKeywordsDefault}
//           </Text>
//         </Center>
//       </View>
//     );
//   };

//   const renderBottomsheet = () => {
//     return (
//       <ActionSheet isOpen={isOpen} onClose={() => setIsOpen(false)}>
//         <VStack>
//           <Center>
//             <Text
//               fontSize={"20"}
//               lineHeight={"24"}
//               fontWeight={"semibold"}
//               m={"5"}
//             >
//               {Texts.Search.SearchByRadius}
//             </Text>
//           </Center>
//           <Center px={"5"}>
//             <Divider bg={appColor.profileCardBorder} my={"4"} />
//           </Center>
//           <Text
//             fontSize={"18"}
//             lineHeight={"24"}
//             fontWeight={"semibold"}
//             ml={"5"}
//             mt={"4"}
//           >
//             {Texts.Search.Distance}
//           </Text>
//           <Text
//             fontSize={"12"}
//             lineHeight={"20"}
//             fontWeight={"regular"}
//             ml={"5"}
//             mb={"4"}
//           >
//             {Texts.Search.DistanceDescription}
//           </Text>
//           <Center px={"5"} pt={"5"}>
//             <Box w="100%" maxW="500">
//               <Box
//                 left={(radiusValue * (WINDOW_WIDTH - 60)) / 70 - 15}
//                 backgroundColor={appColor.bottomInActive}
//                 width={50}
//                 height={30}
//                 borderRadius={5}
//                 pt={"1"}
//               >
//                 <Text width={50} textAlign={"center"} color={appColor.white}>
//                   {`${Math.floor(radiusValue)}km`}
//                 </Text>
//               </Box>
//               {/* <Slider
//                 minimumValue={1}
//                 maximumValue={60}
//                 minimumTrackTintColor={appColor.activeItemBorderColor}
//                 maximumTrackTintColor={appColor.profileCardBorder}
//                 onSlidingComplete={(value) => {
//                   setRadiusValue(Math.ceil(value));
//                 }}
//                 value={radiusValue}
//               /> */}
//             </Box>
//           </Center>
//           <HStack>
//             <View style={styles.headerLeft}>
//               <Text
//                 fontSize={"12"}
//                 lineHeight={"24"}
//                 fontWeight={"regular"}
//                 color={appColor.greyText}
//               >
//                 1km
//               </Text>
//             </View>
//             <View style={styles.headerRight}>
//               <Text
//                 fontSize={"12"}
//                 lineHeight={"24"}
//                 fontWeight={"regular"}
//                 color={appColor.greyText}
//               >
//                 60km
//               </Text>
//             </View>
//           </HStack>
//           <Center px={"5"}>
//             <Divider bg={appColor.profileCardBorder} my={"5"} />
//           </Center>
//           <HStack my={"3"}>
//             <Button
//               variant="outline"
//               bgColor={appColor.buttonOutlineBgColor}
//               mx={"3"}
//               borderRadius="full"
//               width={180}
//               height={58}
//               borderColor={appColor.buttonOutlineBgColor}
//               onPress={handleRadiusClear}
//             >
//               <Text
//                 color={appColor.activeItemBorderColor}
//                 fontSize={"16"}
//                 lineHeight={"24"}
//                 fontWeight={"semibold"}
//               >
//                 Clear
//               </Text>
//             </Button>
//             <Button
//               color={appColor.activeItemBorderColor}
//               mx={"3"}
//               borderRadius="full"
//               width={180}
//               height={58}
//               onPress={handleApplyRadius}
//             >
//               <Text
//                 color={appColor.white}
//                 fontSize={"16"}
//                 lineHeight={"24"}
//                 fontWeight={"semibold"}
//               >
//                 Apply
//               </Text>
//             </Button>
//           </HStack>
//         </VStack>
//       </ActionSheet>
//     );
//   };

//   return (
//     <LinearGradient
//       colors={appColor?.gradientColors}
//       style={styles.safeAreaMain}
//     >
//       <View style={styles.safeAreaMain}>
//         <View style={styles.wrapper}>
//           <TextInput
//             inputLeftElement={
//               <View style={styles.inputContainer}>
//                 {/* <LottieView
//                   source={require("../../assets/json/search.json")}
//                   style={styles.searchIcon}
//                   autoPlay
//                   loop
//                 /> */}
//               </View>
//             }
//             type={"text"}
//             height={normalize(55)}
//             width={WINDOW_WIDTH / 1.12}
//             my={"8"}
//             borderRadius={16}
//             placeholder="Search"
//             onChangeText={handleChange}
//             value={searchInputValue}
//           />
//           <Text ml={"5"} mt={"12"} fontSize={"16"} fontWeight={"semibold"}>
//             {searchInputValue &&
//               `${Texts.Search.SearchResultsFor}"${searchInputValue}"`}
//           </Text>
//           {renderSearchResults()}
//           <FooterNavbar />
//         </View>

//         {/* Bottom sheet */}
//         {renderBottomsheet()}

//         <Loader visible={isLoading} />
//       </View>
//     </LinearGradient>
//   );
// };

// export default SearchScreen;
