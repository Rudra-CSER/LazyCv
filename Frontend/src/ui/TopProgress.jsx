import { useNavigation } from "react-router";

/** A thin bar along the top while the next page's code loads. */
const TopProgress = () => {
  const nav = useNavigation();
  if (nav.state === "idle") return null;
  return <div className="top-progress" aria-hidden="true"><span /></div>;
};
export default TopProgress;
