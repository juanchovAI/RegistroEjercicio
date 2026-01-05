import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Participant from "./pages/Participant";
import NotFound from "./pages/NotFound";
import Loading from "./components/Loading";
import ErrorState from "./components/ErrorState";
import { getParticipantes, normalizeParticipante } from "./api/contentful";

export default function App() {
  const [participantes, setParticipantes] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const ps = await getParticipantes();
        if (!alive) return;

        setParticipantes(ps.map(normalizeParticipante));
      } catch (e) {
        setError(e);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  if (error) return <ErrorState details={error.message || error} />;
  if (!participantes) return <Loading label="Cargando participantes..." />;

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout participantes={participantes} />}>
          <Route path="/" element={<Home />} />
          <Route path="/participante/:id" element={<Participant />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
