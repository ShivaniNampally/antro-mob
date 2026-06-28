export interface Organisation {
  organisation_id: string;
}

export interface Location {
  organisation_fk: Organisation;
}

export interface Member {
  name: string;
  profile_picture?: string;
  is_admin:boolean
}

export interface GroupInfo {
  name_nn: string;
  description: string;
  members_count: number;
  image: string;
  organisation_fk: Organisation;
  location_fk: Location;
  members: Member[];
  is_admin_ind:boolean;
}

export interface Details {
  uri: string;
  fileName: string;
  type: string;
}
