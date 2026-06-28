import { FormControl, Input, WarningIcon } from "native-base";
import React from "react";
import { styles } from "./styles";
import { appColor } from "../../constants/colors";
import { useSelector } from "react-redux";
import { selectPermissions } from "../../redux/reducers/permissions";

type Props = React.ComponentPropsWithoutRef<typeof Input> & {
  isError?: boolean;
  errorMessage?: string;
  inputLeftElement?: any;
};

const TextInput = React.forwardRef<typeof Input, Props>(
  (props, ref: React.ForwardedRef<typeof Input>) => {
  const { selectedLanguage } = useSelector(selectPermissions);
    return (
      <FormControl
        height={props.height}
        width={props.width}
        isInvalid={props.isError}
        style={styles.formControl}
      >
        <Input
          ref={ref}
          style={styles.input}
          cursorColor={appColor.primary}
          borderRadius={"lg"}
          fontWeight={"medium"}
          autoComplete={"off"}
          placeholderTextColor={appColor.grey}
          borderColor={appColor.btnBorder}
          InputLeftElement={props?.inputLeftElement}
          textAlign={selectedLanguage == "ar" ? "right" : "left"}
          {...props}
        />
        {props.isError && (
          <FormControl.ErrorMessage leftIcon={<WarningIcon mr={"1"} />}>
            {props.errorMessage}
          </FormControl.ErrorMessage>
        )}
      </FormControl>
    );
  }
);

export default TextInput;
