import { studio } from "../data/studioData.js";

export default function Toolbar() {
  return (
    <header>
      <p>{studio.name}</p>
      <h1>Yönetim Paneli</h1>
    </header>
  );
}
