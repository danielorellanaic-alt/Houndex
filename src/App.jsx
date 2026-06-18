import { useEffect, useState } from "react";
import "./styles/index.css";

const GENERATIONS = {
  all: { start: 1, end: 1025 },
  kanto: { start: 1, end: 151 },
  johto: { start: 152, end: 251 },
  hoenn: { start: 252, end: 386 },
  sinnoh: { start: 387, end: 493 },
  unova: { start: 494, end: 649 },
  kalos: { start: 650, end: 721 },
  alola: { start: 722, end: 809 },
  galar: { start: 810, end: 905 },
  paldea: { start: 906, end: 1025 },
};

export default function App() {
  const [pokemon, setPokemon] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentGeneration, setCurrentGeneration] = useState("kanto");

  const [capturedPokemon, setCapturedPokemon] = useState([]);
  const [search, setSearch] = useState("");

  // =========================
  // LOCALSTORAGE LOAD
  // =========================
  useEffect(() => {
    const saved = localStorage.getItem("capturedPokemon");
    if (saved) {
      setCapturedPokemon(JSON.parse(saved));
    }
  }, []);

  // =========================
  // LOCALSTORAGE SAVE
  // =========================
  useEffect(() => {
    localStorage.setItem(
      "capturedPokemon",
      JSON.stringify(capturedPokemon)
    );
  }, [capturedPokemon]);

  // =========================
  // LOAD POKEMON
  // =========================
  useEffect(() => {
    async function loadPokemon() {
      setLoading(true);

      try {
        const gen = GENERATIONS[currentGeneration];

        const limit = gen.end - gen.start + 1;
        const offset = gen.start - 1;

        const response = await fetch(
          `https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${offset}`
        );

        const data = await response.json();

        const list = data.results.map((poke, index) => {
          const id = gen.start + index;

          return {
            id,
            name:
              poke.name.charAt(0).toUpperCase() +
              poke.name.slice(1),
            image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`,
          };
        });

        setPokemon(list);
      } catch (err) {
        console.error("Error cargando Pokémon:", err);
      } finally {
        setLoading(false);
      }
    }

    loadPokemon();
  }, [currentGeneration]);

  // =========================
  // TOGGLE CAPTURED
  // =========================
  const toggleCaptured = (id) => {
    setCapturedPokemon((prev) => {
      const set = new Set(prev);

      if (set.has(id)) {
        set.delete(id);
      } else {
        set.add(id);
      }

      return Array.from(set);
    });
  };

  // =========================
  // CHANGE GENERATION
  // =========================
  const handleSectionChange = (gen) => {
    setCurrentGeneration(gen);
    setSidebarOpen(false);
  };

  // =========================
  // FILTER SYSTEM
  // =========================
  const filteredPokemon = pokemon.filter((poke) => {
    const matchesSearch = poke.name
      .toLowerCase()
      .includes(search.toLowerCase());

    if (!matchesSearch) return false;

    if (filter === "captured") {
      return capturedPokemon.includes(poke.id);
    }

    if (filter === "missing") {
      return !capturedPokemon.includes(poke.id);
    }

    return true;
  });

  // =========================
  // PROGRESS CALC (IMPORTANTE)
  // =========================
  const gen = GENERATIONS[currentGeneration];

  const totalPokemon = gen.end - gen.start + 1;

  const capturedSet = new Set(capturedPokemon);

  const capturedInCurrentGen = pokemon.filter((poke) =>
    capturedSet.has(poke.id)
  ).length;

  const progressPercent = Math.round(
    (capturedInCurrentGen / totalPokemon) * 100
  );

  if (loading) {
    return <div className="loading">Cargando Pokédex...</div>;
  }

  return (
    <div className="app">
      {sidebarOpen && (
        <div className="overlay" onClick={() => setSidebarOpen(false)} />
      )}

      {/* SIDEBAR */}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <h2>HOUNDEX</h2>

        <div className="sidebar-section">
          <button onClick={() => handleSectionChange("all")}>
            Todas
          </button>
        </div>

        <div className="sidebar-section">
          <h3>Generaciones</h3>

          <button onClick={() => handleSectionChange("kanto")}>Gen 1 - Kanto</button>
          <button onClick={() => handleSectionChange("johto")}>Gen 2 - Johto</button>
          <button onClick={() => handleSectionChange("hoenn")}>Gen 3 - Hoenn</button>
          <button onClick={() => handleSectionChange("sinnoh")}>Gen 4 - Sinnoh</button>
          <button onClick={() => handleSectionChange("unova")}>Gen 5 - Unova</button>
          <button onClick={() => handleSectionChange("kalos")}>Gen 6 - Kalos</button>
          <button onClick={() => handleSectionChange("alola")}>Gen 7 - Alola</button>
          <button onClick={() => handleSectionChange("galar")}>Gen 8 - Galar</button>
          <button onClick={() => handleSectionChange("paldea")}>Gen 9 - Paldea</button>
        </div>
      </aside>

      {/* HEADER */}
      <header className="header">
        <button className="menu-btn" onClick={() => setSidebarOpen(true)}>
          ☰
        </button>
        <h1>HOUNDEX</h1>
      </header>

      {/* SEARCH */}
      <input
        type="text"
        placeholder="Buscar Pokémon..."
        className="search-input"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* PROGRESS (NUEVO DISEÑO) */}
      <div className="progress">
        <span>
          {capturedInCurrentGen} / {totalPokemon} capturados
        </span>

        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* FILTERS */}
      <div className="filters">
        <button
          className={filter === "all" ? "active" : ""}
          onClick={() => setFilter("all")}
        >
          Todos
        </button>

        <button
          className={filter === "captured" ? "active" : ""}
          onClick={() => setFilter("captured")}
        >
          Capturados
        </button>

        <button
          className={filter === "missing" ? "active" : ""}
          onClick={() => setFilter("missing")}
        >
          Sin Capturar
        </button>
      </div>

      {/* LIST */}
      <div className="pokemon-list">
        {filteredPokemon.map((poke) => (
          <div
            key={poke.id}
            className={`pokemon-card ${
              capturedPokemon.includes(poke.id) ? "captured" : ""
            }`}
            onClick={() => toggleCaptured(poke.id)}
          >
            <img src={poke.image} alt={poke.name} className="pokemon-image" />

            <div className="pokemon-info">
              <h3>{poke.name}</h3>
              <span>#{String(poke.id).padStart(4, "0")}</span>
            </div>

            <div className="capture-status">
              {capturedPokemon.includes(poke.id) ? "✓" : "○"}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}