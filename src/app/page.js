import Image from "next/image";
import ScheduleEditor from "../components/ScheduleEditor";
import PartnersSection from "../components/PartnersSection";
import styles from "./page.module.css";

// Set SCHEDULE_EDITING=closed (in .env / Vercel) to lock the schedule again.
const editingEnabled = process.env.SCHEDULE_EDITING !== "closed";

const days = ["Luni", "Marti", "Miercuri", "Joi", "Vineri"];
const hours = [
  "08:00 - 09:00",
  "09:00 - 10:00",
  "10:00 - 11:00",
  "11:00 - 12:00",
  "12:00 - 13:00",
  "13:00 - 14:00",
  "14:00 - 15:00",
];
const afternoonShiftOffsetHours = 5;

function shiftTime(time, offsetHours) {
  const [hourString, minuteString] = time.split(":");
  const baseHour = Number(hourString);
  const newHour = baseHour + offsetHours;
  const paddedHour = String(newHour).padStart(2, "0");
  const paddedMinute = minuteString?.padStart(2, "0") ?? "00";
  return `${paddedHour}:${paddedMinute}`;
}

function shiftRange(range, offsetHours) {
  const [start, end] = range.split(" - ");
  return `${shiftTime(start, offsetHours)} - ${shiftTime(end, offsetHours)}`;
}

function buildDualLabelMap(rangeList, offsetHours) {
  return rangeList.reduce((acc, range) => {
    acc[range] = `${range} / ${shiftRange(range, offsetHours)}`;
    return acc;
  }, {});
}

const lowerClasses = [
  "Clasa a V-a",
  "Clasa a VI-a",
  "Clasa a VII-a",
  "Clasa a VIII-a",
];

const upperGrades = ["IX", "X", "XI", "XII"];
const sections = ["A", "B", "C", "D", "E"];
const baseUpperClasses = upperGrades.flatMap((grade) => {
  const orderedSections =
    grade === "X" ? [...sections, "F"] : sections;
  return orderedSections.map((section) => `Clasa a ${grade}-a ${section}`);
});
const upperClasses = baseUpperClasses;
const twelfthGradeClasses = upperClasses.filter((className) =>
  className.includes("XII")
);
const twelfthGradeLabelMap = buildDualLabelMap(
  hours,
  afternoonShiftOffsetHours
);
const classHourLabelOverrides = Object.fromEntries(
  twelfthGradeClasses.map((className) => [className, twelfthGradeLabelMap])
);

// Classes that have a morning / afternoon schedule only on some days.
const dualShiftDaysByClass = {
  "Clasa a VIII-a": ["Luni", "Marti"],
};
const classDayHourLabelOverrides = Object.fromEntries(
  Object.entries(dualShiftDaysByClass).map(([className, classDays]) => [
    className,
    Object.fromEntries(classDays.map((day) => [day, twelfthGradeLabelMap])),
  ])
);

const classGroups = [
  { title: "Clasele V – VIII", classes: lowerClasses },
  { title: "Clasele IX – XII", classes: upperClasses },
];

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <header className={styles.header}>
          <div className={styles.logoWrapper}>
            <Image
              src="/LogoColegiuRemasteredALB.png"
              alt="Logo Scoala"
              width={200}
              height={200}
              priority
              className={styles.schoolLogo}
            />
          </div>
          <h1>Școala altfel</h1>
          <p className={styles.subhead}>Clasele V — XII</p>
          <span className={styles.classLabel}>18.01 – 22.01.2027</span>
        </header>

        <ScheduleEditor
          classGroups={classGroups}
          days={days}
          hours={hours}
          classHourLabelOverrides={classHourLabelOverrides}
          classDayHourLabelOverrides={classDayHourLabelOverrides}
          allowEditing={editingEnabled}
        />

        <PartnersSection />
      </main>
    </div>
  );
}
