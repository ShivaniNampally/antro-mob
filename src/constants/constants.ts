export const numberPad = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  ["", "0", "⌫"],
];

export const dialerPad = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  ["*", "0", "#"],
];

export const cameraUploadErrorReasons = [
  "Face alignment appears off. Please ensure your face is positioned straight.",
  "Warning: Face may not be clearly visible. Adjust camera positioning if needed.",
  "Face might be shaken or image might be blurred.",
];

export const searchFilters = (t) => [
  { id: 1, label: t("Texts.SimilarProfiles.Global") },
  { id: 2, label: t("Texts.SimilarProfiles.Designation") },
];
export const searchDropdownItems = [
  { label: "designation", value: "1" },
  { label: "department", value: "2" },
];
export const tabItems = (t) => [
  { key: "Chats", title: t("Texts.chats.Chats") },
  { key: "Events", title: t("Texts.chats.Events") },
  { key: "Announcements", title: t("Texts.chats.Announcement") },
];
export const sessionOptions = (t) => [
  t("Texts.Session.Fingerprint"),
  t("Texts.Session.PinLabel"),
  t("Texts.Login.Password"),
];

export const tabs = ["Chats", "Events", "Announcement"];
export const eventTabs = ["Details", "Members", "Attachments"];

export const FIELDS_VALIDATION = {
  MIN_COMPANY_LENGTH: 2,
  MAX_COMPANY_LENGTH: 60,
  MIN_TITLE_LENGTH: 2,
  MAX_TITLE_LENGTH: 50,
  MIN_DEPARTMENT_LENGTH: 2,
  MAX_DEPARTMENT_LENGTH: 50,
  MIN_ADDRESS_LENGTH: 5,
  MAX_ADDRESS_LENGTH: 250,
  MIN_CITY_LENGTH: 2,
  MAX_CITY_LENGTH: 50,
  POSTAL_CODE_LENGTH: 6,
  MAX_PHONE_LENGTH: 10,
};
export const fields = [
  "name",
  "alias",
  "phoneNumber",
  "emailId",
  "designation",
  "department",
  "subDepartment",
];

export const colors = [
  "#B3E5FC",
  "#81D4FA",
  "#D1C4E9",
  "#B39DDB",
  "#E0E0E0",
  "#BDBDBD",
  "#FFE0B2",
  "#FFCC80",
];

export const TEMPLATE_WIDTH = 450;
export const TEMPLATE_HEIGHT = 250;
