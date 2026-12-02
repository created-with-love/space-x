// Minimal typings for the parts of the Launch Library 2 (v2.3.0) API we use.
// Docs: https://ll.thespacedevs.com/docs/

export interface LL2Image {
  image_url: string;
  thumbnail_url: string | null;
  credit: string | null;
}

export interface LauncherConfig {
  id: number;
  name: string;
  full_name: string;
  variant: string;
  active: boolean;
  reusable: boolean;
  description: string;
  image: LL2Image | null;
  wiki_url: string | null;
  info_url: string | null;
  min_stage: number | null;
  max_stage: number | null;
  /** meters */
  length: number | null;
  /** meters */
  diameter: number | null;
  maiden_flight: string | null;
  /** USD */
  launch_cost: number | null;
  /** tonnes */
  launch_mass: number | null;
  /** kg */
  leo_capacity: number | null;
  /** kg */
  gto_capacity: number | null;
  /** kg */
  sso_capacity: number | null;
  /** kN */
  to_thrust: number | null;
  total_launch_count: number;
  successful_launches: number;
  failed_launches: number;
  pending_launches: number;
  attempted_landings: number;
  successful_landings: number;
}

export interface SocialLink {
  social_media: { name: string };
  url: string;
}

export interface Agency {
  id: number;
  name: string;
  description: string;
  administrator: string | null;
  founding_year: number | null;
  total_launch_count: number;
  successful_launches: number;
  failed_launches: number;
  pending_launches: number;
  consecutive_successful_launches: number;
  successful_landings: number;
  attempted_landings: number;
  info_url: string | null;
  wiki_url: string | null;
  social_media_links: SocialLink[];
  launcher_list: LauncherConfig[];
}

export interface LaunchStatus {
  id: number;
  name: string;
  abbrev: string;
  description: string;
}

export interface Mission {
  name: string;
  type: string | null;
  description: string | null;
  orbit: { name: string; abbrev: string } | null;
  agencies?: { id: number; name: string }[];
}

export interface Pad {
  name: string;
  location: { name: string };
}

export interface LaunchListItem {
  id: string;
  name: string;
  net: string;
  status: LaunchStatus;
  image: LL2Image | null;
  rocket: {
    configuration: { id: number; name: string; full_name: string };
  };
  mission: Mission | null;
  pad: Pad | null;
}

export interface VideoUrl {
  url: string;
  title: string | null;
  source: string | null;
  priority: number;
}

export interface InfoUrl {
  url: string;
  title: string | null;
  source: string | null;
}

export interface LauncherStage {
  type: string;
  reused: boolean | null;
  launcher_flight_number: number | null;
  launcher: { serial_number: string } | null;
  landing: {
    attempt: boolean;
    success: boolean | null;
    description: string | null;
    location: { name: string; abbrev: string } | null;
  } | null;
}

export interface LaunchDetail extends LaunchListItem {
  failreason: string | null;
  vid_urls: VideoUrl[];
  info_urls: InfoUrl[];
  mission_patches: { name: string; image_url: string }[];
  rocket: LaunchListItem['rocket'] & { launcher_stage?: LauncherStage[] };
}

export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
