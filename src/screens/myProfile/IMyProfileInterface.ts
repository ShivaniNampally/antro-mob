export interface ProfileField {
    key: string;
    name: string;
    optional: boolean;
    type: "string" | "integer";
    value: string | number;
    weightage: number;
  }