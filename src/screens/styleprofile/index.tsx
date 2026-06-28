import React, { useState } from "react";
import {
  TouchableOpacity,
  View,
  useWindowDimensions,
  FlatList,
  Text as Text1,
  SafeAreaView,
} from "react-native";
import { Divider } from "native-base";
import { TabView, SceneMap, TabBar } from "react-native-tab-view";

//local imports
import { Text, BaseView } from "../../components";
import { SCREEN_NAMES } from "../../constants";
import styles from "./styles";
import { appColor } from "../../constants/colors";
import { normalize } from "../../utils/normalize";
import {
  Heart,
  Share as ShareIcon,
  Thumbnail1,
  Thumbnail2,
  Thumbnail3,
  Thumbnail4,
  Thumbnail5,
  Thumbnail7,
  Card1,
  Card2,
  Card3,
  Card4,
  Card5,
  Card7,
  UserIcon,
  Comment,
} from "../../assets/svg";
import { useTranslation } from "react-i18next";

const StyleProfile = ({ navigation, route }: any) => {
  const { t } = useTranslation();
  const { businessInfo, from } = route?.params;

  const layout = useWindowDimensions();
  const [index, setIndex] = React.useState(0);
  const [routes] = React.useState([
    { key: "first", title: "New" },
    { key: "second", title: "Creative" },
    { key: "third", title: "Professional" },
  ]);

  const [loader, setLoader] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState({
    name: "new",
    id: 1,
    image: <Thumbnail1 />,
  });

  const btnContinueHandler = () => {
    setLoader(true);
    setTimeout(() => {
      setLoader(false);
      navigation.navigate(SCREEN_NAMES.home);
    }, 3000);
  };

  const renderRouteChild = (data?: any) => {
    return (
      <View style={styles.flexview}>
        <FlatList
          data={data}
          renderItem={({ item, index }: any) =>
            _renderTemplateStyleItems(item, index)
          }
          keyExtractor={(item, index) => index.toString()}
          horizontal
          showsHorizontalScrollIndicator={false}
        />
      </View>
    );
  };

  const FirstRoute = () =>
    renderRouteChild([
      { name: "new", id: 1, image: <Thumbnail1 /> },
      { name: "new", id: 2, image: <Thumbnail2 /> },
      { name: "new", id: 3, image: <Thumbnail3 /> },
      { name: "new", id: 4, image: <Thumbnail4 /> },
    ]);

  const SecondRoute = () =>
    renderRouteChild([
      { name: "creative", id: 5, image: <Thumbnail5 /> },
      { name: "creative", id: 6, image: <Thumbnail7 /> },
      { name: "creative", id: 7, image: <Thumbnail1 /> },
      { name: "creative", id: 8, image: <Thumbnail4 /> },
    ]);

  const ThirdRoute = () =>
    renderRouteChild([
      { name: "professional", id: 9, image: <Thumbnail4 /> },
      { name: "professional", id: 10, image: <Thumbnail7 /> },
      { name: "professional", id: 11, image: <Thumbnail3 /> },
      { name: "professional", id: 12, image: <Thumbnail2 /> },
    ]);

  const renderScene = SceneMap({
    first: FirstRoute,
    second: SecondRoute,
    third: ThirdRoute,
  });

  const handleBackButton = () => {
    navigation.goBack();
  };

  const _renderTemplateStyleItems = (item: any, index: any) => {
    return (
      <TouchableOpacity
        onPress={() => {
          setSelectedTemplate(item);
        }}
      >
        <View
          style={{
            ...styles.templateSubView,
            borderColor:
              selectedTemplate?.id === item?.id ? "#2F82FF" : "#C5C5C5",
            marginLeft: index > 0 ? normalize(15) : 0,
          }}
        >
          {item?.image}
        </View>
        <Text
          style={{ color: "#000", paddingLeft: index > 0 ? normalize(15) : 0 }}
        >
          {`${item?.name} ${item?.id}`}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderTabBar = (props: any) => (
    <TabBar
      {...props}
      indicatorStyle={styles.tabBar}
      style={styles.tabBar}
      renderLabel={({ route }) => (
        <Text style={styles.tabTitle}>{route.title}</Text>
      )}
    />
  );

  const renderCardBackground = () => {
    switch (selectedTemplate?.id) {
      case 1:
        return <Card1 />;
      case 2:
        return <Card2 />;
      case 3:
        return <Card3 />;
      case 4:
        return <Card4 />;
      case 5:
        return <Card5 />;
      case 6:
        return <Card7 />;
      case 7:
        return <Card1 />;
      case 8:
        return <Card4 />;
      case 9:
        return <Card4 />;
      case 10:
        return <Card7 />;
      case 11:
        return <Card3 />;
      case 12:
        return <Card2 />;

      default:
        return <Card1 />;
    }
  };

  const renderTemplateDesign = () => {
    return (
      <View style={styles.templateView}>
        <View style={styles.templateWrapper}>{renderCardBackground()}</View>
        <View style={styles.profileCardView}>
          <View style={styles.headerBackground}>
            <View style={styles.headerLeft}>
              <UserIcon
                width={normalize(62)}
                height={normalize(62)}
                style={styles.userIcon}
              />
            </View>
            <View style={styles.headerRight}>
              <View>
                {/* {selectedTemplate?.id === 4 || selectedTemplate?.id === 8 ? (
                  <ShareWhite style={styles.shareIcon} />
                ) : (
                  <ShareIcon style={styles.shareIcon} />
                )} */}
              </View>
              <View>
                {/* {selectedTemplate?.id === 4 || selectedTemplate?.id === 8 ? (
                  <MoreWhite />
                ) : (
                  <More />
                )} */}
              </View>
            </View>
          </View>
          <View style={styles.infoView}>
            <Text
              style={{
                ...styles.userName,
                color:
                  selectedTemplate?.id === 4 || selectedTemplate?.id === 8
                    ? "#fff"
                    : "#000",
              }}
            >
              {businessInfo?.nameOfCard}
            </Text>
            <Text
              style={{
                ...styles.userRole,
                color:
                  selectedTemplate?.id === 4 || selectedTemplate?.id === 8
                    ? "#fff"
                    : "#000",
              }}
            >
              {businessInfo?.jobTitle}
            </Text>
            <Text
              style={{
                ...styles.userRole,
                color:
                  selectedTemplate?.id === 4 || selectedTemplate?.id === 8
                    ? "#fff"
                    : "#000",
              }}
            >
              {businessInfo?.emailAddress}
            </Text>
            <Text
              style={{
                ...styles.userRole,
                color:
                  selectedTemplate?.id === 4 || selectedTemplate?.id === 8
                    ? "#fff"
                    : "#000",
              }}
            >
              {businessInfo?.phone}
            </Text>
          </View>
          <Divider bg={appColor.primaryUserCardBorder} style={styles.divider} />
          <View style={styles.row}>
            <View style={styles.headerLeft}>
              <Heart style={[styles.heartIcon]} />
              <Text style={styles.count}>{0}</Text>
              <Comment style={[styles.chatIcon]} />
              <Text style={styles.count}>{0}</Text>
            </View>
            {/* <View style={styles.headerRight}>
              <View>{<UnSave />}</View>
            </View> */}
          </View>
        </View>
      </View>
    );
  };

  const renderHeaderTitle = () => {
    return (
      <View style={styles.headerTitleContainer}>
        <Text mt={18} fontWeight={"bold"} lineHeight={32} fontSize={26}>
          {t("Texts.StyleProfile.StyleProfile")}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <BaseView
        loader={loader}
        title={
          from == "update"
            ? t("Texts.CreateProfile.EditProfile")
            : t("Texts.CreateProfile.CreateProfile")
        }
        bottomButton={true}
        buttonTitle={t("Texts.StyleProfile.Finish")}
        buttonPress={btnContinueHandler}
        onBackButtonPress={handleBackButton}
      >
        <>
          {renderHeaderTitle()}
          {renderTemplateDesign()}

          <View style={styles.bottomSection}>
            <Text1 style={styles.titleLabel}>
              {t("Texts.StyleProfile.SelectTemplate")}
            </Text1>
            <TabView
              navigationState={{ index, routes }}
              renderTabBar={renderTabBar}
              renderScene={renderScene}
              onIndexChange={setIndex}
              initialLayout={{ width: layout.width }}
              swipeEnabled
              animationEnabled
            />
          </View>
        </>
      </BaseView>
    </SafeAreaView>
  );
};

export default StyleProfile;
