import ScheduleTable from "./components/Schedule Table.jsx";
import StatCard from "./components/StatCard.jsx";
import Toolbar from "./components/Toolbar.jsx";
import AppFooter from "./components/AppFooter.jsx";
import { useState } from "react";
import "./App.css";
import { studio, rooms, members, trainers } from "./data/studioData.js";
import StatCard from "./components/StatCard.jsx";
import ScheduleTable from "./components/Schedule Table.jsx";

function App() {
  const [count, setCount] = useState(0);

  return (
    <main className="dasboard">
      <Toolbar>
        <p>{studio.name}</p>
        <h1>Yönetim Paneli</h1>
      </Toolbar>
      <section className="stats" aria-label="stüdyo özeti">
        <StatCard label="salon" value={rooms.length} />
        <StatCard label="üye" value={members.length} />
        <StatCard label="eğitmen" value={trainers.length} />
      </section>
      <section className="schedule" id="program">
        <h2>Bugün Ders Programı</h2>
        <ScheduleTable rows={sessions} />
      </section>
      <AppFooter />
    </main>
  );
}

export default App;

/* kodun iki parçasonı ayrı yerlere ekleriyoruz yorum satırları konumu tarif eder jsx içine bu satırları
jsx içine kopyalamaya gererk yok app.jsx içine kapanan tag farklıysa footerı mevcut kapsayacını sonunaa kopyaalaybiliriz
ikinci bir appfooter stırı yazarsak ikinci footer gözükür tek dosya gözükmesi 
deneme için iki kez kullanıp metnş tek dosyadan değiştirebilir ardından ikinci kullaanımı silebilirlz 
*/


