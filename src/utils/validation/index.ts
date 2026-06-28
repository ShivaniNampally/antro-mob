export class Validations {
  static isValidName = (text: string) => {
    const regex = /^[a-zA-Z\s]+$/;
    return regex.test(text);
  };

  static isValidAliasName = (text: string) => {
    const regex = /^[a-zA-Z0-9!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+$/;
    return regex.test(text);
  };

  static isValidEmail = (email: any) => {
    const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return regex.test(email);
  };

  static formatPhoneNumber = (text: string) => {
    const regex = /[^0-9]/g;
    return text.replace(regex, "");
  };

  static removeCountryCode = (
    phoneNumber: string,
    countryCode: string = "+91"
  ) => {
    const regex = new RegExp(`^(${countryCode})`);
    return phoneNumber.replace(regex, "");
  };

  static isValidPhone = (number: string): boolean => {
    const removeNonnumericValues = number.replace(
      /[&\/\\#,+()$~%.'":*?<>{}-]/g,
      ""
    );
    const removeWhiteSPace = removeNonnumericValues.replace(/[^\d.-]/g, "");
    const regex = /^(\d{16}|\+?\d{11,15}$|\d{12,14}$|\d{10,13})$/;
    return regex.test(removeWhiteSPace);
  };

  static validatePhoneNumber = (phoneNumber: string): boolean => {
    if (!phoneNumber) {
      return false;
    }
    if (phoneNumber.includes("Ext:")) {
      return Validations.isValidPhoneWithExt(phoneNumber);
    }
    return this.isValidPhone(phoneNumber);
  };

  static isValidPhoneWithExt = (number: string): boolean => {
    const regex = /^\(?(\d{3})\)?[- ]?(\d{3})[- ]?(\d{4})( Ext:\d{1,6})$/;
    return regex.test(number);
  };

  static isValidOtp = (text: string) => {
    const regex = /^\d+$/;
    return regex.test(text);
  };

  static isValidPassword = (password: string) => {
    if (password.length < 8) {
      return false;
    }
    if (!/[A-Z]/.test(password)) {
      return false;
    }
    if (!/[a-z]/.test(password)) {
      return false;
    }
    if (!/[0-9]/.test(password)) {
      return false;
    }
    if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) {
      return false;
    }
    return true;
  };

  static isValidPostalCode = (text: string) => {
    const regex = /^[A-Za-z0-9\-]{1,10}$/;
    return regex.test(text);
  };

  static isDigit = (text: string) => {
    return text.replace(/^[0-9]$/, "");
  };

  static isValidNameAlphaBetic = (text: string) => {
    const regex = /^[a-z .]+$/i;
    return regex.test(text);
  };

  static isValidFields = (text: string) => {
    const jobTitlePattern = /^[a-zA-Z0-9 ]+$/;
    return jobTitlePattern.test(text);
  };

  static isValidWithoutSpaces = (text: string) => {
    return text.replace(/[^a-zA-Z0-9 ]/g, "");
  };

  static isValidWithSlashSpaces = (text: string) => {
    if (text?.startsWith(" ")) {
      return "";
    }
    return text.replace(/[^a-zA-Z0-9 /-]/g, "");
  };

  static isValidWithSlashDots = (text: string) => {
    if (text?.startsWith(" ")) {
      return "";
    }
    return text.replace(/[^a-zA-Z0-9 .-]/g, ""); // Allow only alphanumeric characters, spaces, dots, and hyphens
  };

  static isValidAddress = (text: string) => {
    return text.replace(/[^a-zA-Z0-9\s,'-./#&():;]/g, "");
  };

  static createValidURL = (url: string) => {
    return url
      ?.replace(/^https?:\/\/(www\.)?/, "")
      ?.replace(/[^a-zA-Z0-9]/g, "")
      ?.trim();
  };

  static cleanUrl = (url: any) => {
    let cleanedUrl = url.trim();
    cleanedUrl.replace(/^(https?:\/\/)/i, "");
    return cleanedUrl;
  };

  static validateURL = (text: any) => {
    const urlPattern =
      /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(\/[a-zA-Z0-9#]+\/?)*$/;
    return urlPattern.test(text);
  };
}
