import { ImageSourcePropType } from "react-native";

// Profile photos people can pick on Edit Profile. The id is what gets saved in
// the Supabase "profiles" table (avatar column), so don't rename existing ids.
export type AvatarOption = {
  id: string;
  label: string; // read aloud by screen readers
  source: ImageSourcePropType;
};

export const AVATARS: AvatarOption[] = [
  {
    id: "duck-lawyer",
    label: "Duck in a suit with glasses",
    source: require("../../assets/images/avatars/duck-lawyer.png"),
  },
  {
    id: "duck-advocate",
    label: "Duck with a clipboard and badge",
    source: require("../../assets/images/avatars/duck-advocate.png"),
  },
  {
    id: "duck-business",
    label: "Duck with a briefcase",
    source: require("../../assets/images/avatars/duck-business.png"),
  },
  {
    id: "duck-professional",
    label: "Duck with a hair bun and pearls",
    source: require("../../assets/images/avatars/duck-professional.png"),
  },
  {
    id: "duck-student",
    label: "Duck in a cap and hoodie",
    source: require("../../assets/images/avatars/duck-student.png"),
  },
];

export function getAvatar(id: string | null | undefined): AvatarOption | undefined {
  return AVATARS.find((avatar) => avatar.id === id);
}
