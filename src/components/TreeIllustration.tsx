import Svg, { Circle, Path, Rect } from "react-native-svg";

// "Photo/Group (tree)" illustration from Figma. It fills the width of its
// container and crops instead of stretching, so the tree stays round on any phone.
// Round the corners on the parent View (borderRadius + overflow: "hidden").
export default function TreeIllustration({ height = 112 }: { height?: number }) {
  return (
    <Svg width="100%" height={height} viewBox="0 0 326 112" preserveAspectRatio="xMidYMid slice">
      <Rect opacity={0.35} width={326} height={112} fill="#75B9F2" />
      <Circle cx={284} cy={28} r={14} fill="#F0D054" />
      <Rect opacity={0.45} y={86} width={326} height={26} fill="#34B27B" />
      <Path
        d="M164.61 73.0488H161.39C160.057 73.0488 158.976 74.1299 158.976 75.4635V101.22C158.976 102.553 160.057 103.634 161.39 103.634H164.61C165.943 103.634 167.024 102.553 167.024 101.22V75.4635C167.024 74.1299 165.943 73.0488 164.61 73.0488Z"
        fill="#8A5A3B"
      />
      <Circle cx={147.707} cy={66.6098} r={15.2927} fill="#2E9E6E" />
      <Circle cx={178.293} cy={66.6098} r={15.2927} fill="#2E9E6E" />
      <Circle cx={163} cy={53.7317} r={22.5366} fill="#34B27B" />
      <Circle cx={157.366} cy={47.2927} r={11.2683} fill="#4CC38A" />
    </Svg>
  );
}
