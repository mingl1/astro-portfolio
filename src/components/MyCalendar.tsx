import GitHubCalendar from "react-github-calendar";
import { useMediaQuery } from "react-responsive";
interface Activity {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}
const myDay = new Date().getDay();

type Day = 0 | 1 | 2 | 3 | 4 | 5 | 6;
const selectLastMonths = (contributions: Activity[], shownMonths: number) => {
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();
  contributions = contributions.filter((activity) => {
    const date = new Date(activity.date);
    const monthOfDay = date.getMonth();
    if (date.getFullYear() < currentYear) {
      return currentMonth + 12 - date.getMonth() < shownMonths;
    }
    return (
      monthOfDay > currentMonth - shownMonths && monthOfDay <= currentMonth
    );
  });
  while (new Date(contributions[0].date).getDay() != myDay) {
    contributions.shift();
  }
  return contributions;
};

// From the jacket up to the wall in portrait.jpg.
const theme: { dark: [string, string, string, string, string] } = {
  dark: ["#2c2d31", "#4a4b50", "#7a7b7e", "#b7b7b2", "#e9e8e2"],
};

export default function MyCalender() {
  const isXLScreen = useMediaQuery({ query: "(min-width: 1644px)" });
  const isLargeScreen = useMediaQuery({ query: "(min-width: 1400px)" });
  const isMediumScreen = useMediaQuery({ query: "(min-width: 992px)" });
  const isSmallScreen = useMediaQuery({ query: "(min-width: 580px)" });
  const months = isXLScreen
    ? 12
    : isLargeScreen
      ? 8
      : isMediumScreen
        ? 6
        : isSmallScreen
          ? 4
          : 2;

  return (
    <GitHubCalendar
      key={months}
      username="mingl1"
      colorScheme="dark"
      theme={theme}
      blockRadius={20}
      blockMargin={4}
      blockSize={22}
      hideColorLegend
      hideMonthLabels
      hideTotalCount
      transformData={(e) => selectLastMonths(e, months)}
      weekStart={(myDay == 6 ? 0 : myDay + 1) as Day}
    />
  );
}
