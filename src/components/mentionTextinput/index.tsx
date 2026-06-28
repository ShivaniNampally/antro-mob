import React, { useEffect, useRef, useState } from "react";
import { View, Animated, FlatList } from "react-native";
import Input from "../Input";
import { useTranslation } from "react-i18next";

{
  /* CAN BE USED LATER FOR MENTION INPUT */
}
const MentionsTextInput = (props: any) => {
  const { t } = useTranslation();
  const [textInputHeight, setTextInputHeight] = useState(
    props.textInputMinHeight
  );
  const [isStarted, setStarted] = useState(false);
  const [rowHeight, setRowHeight] = useState(new Animated.Value(0));

  let isTrackingStarted = useRef(false);
  let previousChar = useRef(" ");
  let _textInput = useRef(null);

  useEffect(() => {
    if (!props.value) {
      resetTextbox();
    } else if (
      isTrackingStarted.current &&
      !props?.horizontal &&
      props?.suggestionsData?.length !== 0
    ) {
      const numOfRows =
        props?.MaxVisibleRowCount >= props?.suggestionsData?.length
          ? props?.suggestionsData?.length
          : props?.MaxVisibleRowCount;
      const height = numOfRows * props?.suggestionRowHeight;
      openSuggestionsPanel(height);
    }
  }, [props]);

  const startTracking = () => {
    isTrackingStarted.current = true;
    openSuggestionsPanel();
    setStarted(true);
  };

  const stopTracking = () => {
    isTrackingStarted.current = false;
    closeSuggestionsPanel();
    setStarted(false);
  };

  const openSuggestionsPanel = (height?: any) => {
    Animated.timing(rowHeight, {
      toValue: height ? height : props.suggestionRowHeight,
      duration: 100,
      useNativeDriver: false,
    }).start();
  };

  const closeSuggestionsPanel = () => {
    Animated.timing(rowHeight, {
      toValue: 0,
      duration: 100,
      useNativeDriver: false,
    }).start();
  };

  const updateSuggestions = (lastKeyword: any) => {
    props.triggerCallback(lastKeyword);
  };

  const identifyKeyword = (val: any) => {
    if (isTrackingStarted.current) {
      const boundary = props.triggerLocation === "new-word-only" ? "B" : "";
      const pattern = new RegExp(
        `\\${boundary}${props.trigger}[a-z0-9_-]+|\\${boundary}${props.trigger}`,
        `gi`
      );
      const keywordArray = val.match(pattern);
      if (keywordArray && !!keywordArray.length) {
        const lastKeyword = keywordArray[keywordArray.length - 1];
        updateSuggestions(lastKeyword);
      }
    }
  };

  const onChangeText = (val: any) => {
    props.onChangeText(val);
    const lastChar = val.substr(val.length - 1);
    const wordBoundry =
      props.triggerLocation === "new-word-only"
        ? previousChar.current.trim().length === 0
        : true;
    if (lastChar === props.trigger && wordBoundry) {
      startTracking();
    } else if ((lastChar === " " && isStarted) || val === "") {
      stopTracking();
    }
    previousChar.current = lastChar;
    identifyKeyword(val);
  };

  const resetTextbox = () => {
    previousChar.current = " ";
    stopTracking();
    setTextInputHeight(props.textInputMinHeight);
  };

  return (
    <View ref={props.ref}>
      <Animated.View
        style={[{ ...props.suggestionsPanelStyle }, { height: rowHeight }]}
      >
        <FlatList
          keyboardShouldPersistTaps={"always"}
          horizontal={props.horizontal}
          ListEmptyComponent={props.loadingComponent}
          enableEmptySections={true}
          data={props.suggestionsData}
          keyExtractor={(item, index) => String(item + index)}
          renderItem={(rowData) => {
            return props.renderSuggestionsRow(rowData, stopTracking);
          }}
        />
      </Animated.View>
      <Input
        {...props}
        onContentSizeChange={(event: any) => {
          setTextInputHeight(
            props.textInputMinHeight >= event.nativeEvent.contentSize.height
              ? props.textInputMinHeight
              : event.nativeEvent.contentSize.height + 10
          );
        }}
        ref={_textInput}
        onChangeText={onChangeText}
        multiline={true}
        value={props.value}
        inputStyle={[
          { ...props.textInputStyle },
          { height: Math.min(props.textInputMaxHeight, textInputHeight) },
        ]}
        placeholder={
          props.placeholder ? props.placeholder : t("Texts.ViewProfile.AddComment")
        }
      />
    </View>
  );
};

export default MentionsTextInput;
