import jarvisHome from "../../images/jarvis-home.webp";
import jarvisActions from "../../images/jarvis-actions.webp";
import jarvisNotes from "../../images/jarvis-notes.webp";
import gmatHome from "../../images/gmat-home.webp";
import gmatLesson from "../../images/gmat-lesson.webp";
import gmatExam from "../../images/gmat-exam.webp";
import runRecording from "../../images/run-recording.webp";
import runRepair from "../../images/run-repair.webp";
import runDistance from "../../images/run-distance.webp";
import runExport from "../../images/run-export.webp";
import footballHome from "../../images/football-home.webp";
import footballPitch from "../../images/football-pitch.webp";
import footballConnections from "../../images/football-connections.webp";

import jarvisHomePreview from "../../images/preview/jarvis-home.webp";
import jarvisNotesPreview from "../../images/preview/jarvis-notes.webp";
import gmatHomePreview from "../../images/preview/gmat-home.webp";
import gmatLessonPreview from "../../images/preview/gmat-lesson.webp";
import runRecordingPreview from "../../images/preview/run-recording.webp";
import runRepairPreview from "../../images/preview/run-repair.webp";
import footballHomePreview from "../../images/preview/football-home.webp";
import footballPitchPreview from "../../images/preview/football-pitch.webp";
export interface Screen {
  src: string;
  preview?: string;
  caption: string;
}

export const screens: Partial<Record<string, Screen[]>> = {
  jarvis: [
    { src: jarvisHome, preview: jarvisHomePreview, caption: "Tap to talk or type a request" },
    { src: jarvisNotes, preview: jarvisNotesPreview, caption: "A simulated Omi voice request" },
    { src: jarvisActions, caption: "Task and grocery suggestions from a sample note" },
  ],
  "gmat-prep": [
    { src: gmatHome, preview: gmatHomePreview, caption: "Daily study plan" },
    { src: gmatLesson, preview: gmatLessonPreview, caption: "A lesson on percentages" },
    { src: gmatExam, caption: "Timed exam practice" },
  ],
  "edit-my-run": [
    { src: runRecording, preview: runRecordingPreview, caption: "Workout details and recorded route" },
    { src: runRepair, preview: runRepairPreview, caption: "Repairing a GPS track" },
    { src: runDistance, caption: "Correcting the workout distance" },
    { src: runExport, caption: "Validating the edited FIT file" },
  ],
  "football-quiz": [
    { src: footballHome, preview: footballHomePreview, caption: "Today’s football challenges" },
    { src: footballPitch, preview: footballPitchPreview, caption: "Missing XI lineup puzzle" },
    { src: footballConnections, caption: "Find the connections between players" },
  ],
};
