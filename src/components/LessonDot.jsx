// Ders türünün rengini küçük bir noktayla gösterir; ders adı her zaman yanında yazılır.
import { lessonColor } from '../utils/lessonColor.js';

export default function LessonDot({ lesson }) {
  return <i className={`lesson-dot lesson-${lessonColor(lesson)}`} aria-hidden="true" />;
}
