import React, { useEffect, useState } from "react";
import Inicio from "./componentes/inicio";
import Clientes from "./componentes/clientes";
import Mercaderia from "./componentes/mercaderia";
import Venta from "./componentes/venta";
import CalendarioCaja from "./componentes/calendarioCaja";

const ESTILOS_APP = `
  html,
  body {
    margin: 0;
    padding: 0;
    background-color: #f8fafc;
    color: #1e293b;
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  }

  .app-shell {
    min-height: 100vh;
    width: 100%;
  }
`;

const App = () => {
  const [vistaActiva, setVistaActiva] = useState("inicio");

  useEffect(() => {
    const styleId = "estilos-app-unificado";
    if (!document.getElementById(styleId)) {
      const styleEl = document.createElement("style");
      styleEl.id = styleId;
      styleEl.textContent = ESTILOS_APP;
      document.head.appendChild(styleEl);
    }
  }, []);

  const mostrarComponenteInicio = (componente) => {
    setVistaActiva(componente || "inicio");
  };

  const handleBackInicio = () => {
    setVistaActiva("inicio");
  };

  return (
    <div className="app-shell">
      {vistaActiva === "inicio" && <Inicio mostrar={mostrarComponenteInicio} />}

      {vistaActiva === "clientes" && (
        <Clientes handleBackInicio={handleBackInicio} />
      )}

      {vistaActiva === "mercaderia" && (
        <Mercaderia handleBackInicio={handleBackInicio} />
      )}

      {vistaActiva === "venta" && <Venta handleBackInicio={handleBackInicio} />}

      {vistaActiva === "calendarioCaja" && (
        <CalendarioCaja handleBackInicio={handleBackInicio} />
      )}
    </div>
  );
};

export default App;
