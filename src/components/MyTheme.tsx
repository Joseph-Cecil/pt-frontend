import { useTheme } from "next-themes";
import { SparklingGrid } from "./SparkingGrid";

const MyTheme = () => {
  const { theme } = useTheme();

  return (
    <SparklingGrid theme={theme as "light" | "dark"} />
  );
};

export default MyTheme