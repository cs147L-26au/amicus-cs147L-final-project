// Posts the user saved from the community and their groups.
// Empty for now. Once the post page exists, fill this from Supabase
// (e.g. a saved_items table) or from shared post data.

export type SavedPost = {
  id: string;
  title: string;
  preview: string;
  note?: string;
};

export const SAVED_POSTS: SavedPost[] = [
  // To preview the Figma example, uncomment this:
  // {
  //   id: "logistics",
  //   title: "Logistics",
  //   preview: "Bring a photo ID and two copies of every form you filed. The clerk may keep one.",
  //   note: "do tmrw",
  // },
];
