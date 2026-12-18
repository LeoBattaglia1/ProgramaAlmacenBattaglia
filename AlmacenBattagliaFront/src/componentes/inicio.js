import React, { useState, useEffect } from "react";
import Clock from "react-clock";
import Calendar from "react-calendar";
import "react-clock/dist/Clock.css";
import "react-calendar/dist/Calendar.css";
import ventaImg from "../imagenes/venta .png";
import clientesImg from "../imagenes/clientes.png";
import mercaderiaImg from "../imagenes/mercaderia.png";
import logoImg from "../imagenes/logo.jpg";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000";

const ESTILOS_INICIO = `
  .inicio-container {
    display: flex;
    justify-content: space-between;
    padding: 30px;
    background-repeat: no-repeat;
    background-position: center;
    background-size: cover;
    height: 100vh;
    position: relative;
    box-sizing: border-box;
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  }

  .inicio-container .column {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .inicio-container .izquierda {
    width: 30%;
  }

  .inicio-container .derecha {
    position: absolute;
    right: 30px;
    top: 30px;
    display: flex;
    flex-direction: column;
    gap: 24px;
    align-items: center;
  }

  .inicio-container .icono-boton {
    width: 230px;
    height: auto;
    cursor: pointer;
    border-radius: 20px;
    display: block;
  }

  .inicio-container .buttonVenta,
  .inicio-container .buttonClientes,
  .inicio-container .buttonMercaderia {
    border: none;
    border-radius: 20px;
    background-color: transparent;
    color: transparent;
    cursor: pointer;
    transition: transform 0.25s ease, box-shadow 0.25s ease;
    margin: 0;
    padding: 0;
    align-self: flex-start;
  }

  .inicio-container .buttonVenta:hover,
  .inicio-container .buttonClientes:hover,
  .inicio-container .buttonMercaderia:hover {
    transform: scale(1.04);
    box-shadow: 0 8px 18px rgba(15, 23, 42, 0.35);
  }

  .inicio-container .acciones-inferiores {
    position: absolute;
    bottom: 30px;
    right: 30px;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 10px;
    z-index: 20;
  }

  .inicio-container .botones-fila {
    display: flex;
    gap: 12px;
    align-items: center;
  }

  .inicio-container .buttonBackup {
    background: linear-gradient(135deg, #0f766e 0%, #115e59 100%);
    color: #ffffff;
    border: none;
    padding: 13px 20px;
    border-radius: 10px;
    box-shadow: 0 6px 14px rgba(15, 23, 42, 0.3);
    cursor: pointer;
    font-size: 14px;
    font-weight: 700;
    letter-spacing: 0.4px;
    transition: transform 0.2s ease, filter 0.2s ease, opacity 0.2s ease;
  }

  .inicio-container .buttonBackup:hover:not(:disabled) {
    filter: brightness(1.08);
    transform: scale(1.04);
  }

  .inicio-container .buttonBackup:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }

  .inicio-container .buttonInformacion {
    background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
    color: #ffffff;
    border: none;
    padding: 13px 22px;
    border-radius: 10px;
    box-shadow: 0 6px 14px rgba(15, 23, 42, 0.3);
    cursor: pointer;
    font-size: 15px;
    font-weight: 700;
    letter-spacing: 0.5px;
    transition: transform 0.2s ease, filter 0.2s ease;
  }

  .inicio-container .buttonInformacion:hover {
    filter: brightness(1.08);
    transform: scale(1.04);
  }

  .inicio-container .aviso-backup {
    max-width: 380px;
    padding: 10px 14px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    line-height: 1.35;
    box-shadow: 0 8px 20px rgba(15, 23, 42, 0.25);
    animation: fadeInScaleInicio 0.2s ease;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .inicio-container .aviso-backup.ok {
    background: rgba(236, 253, 245, 0.96);
    color: #065f46;
    border: 1px solid #34d399;
  }

  .inicio-container .aviso-backup.error {
    background: rgba(254, 242, 242, 0.96);
    color: #991b1b;
    border: 1px solid #f87171;
  }

  .inicio-container .aviso-backup button {
    background: transparent;
    border: none;
    color: inherit;
    font-weight: 800;
    cursor: pointer;
    padding: 0 2px;
    font-size: 14px;
    line-height: 1;
  }

  @keyframes fadeInScaleInicio {
    0% {
      opacity: 0;
      transform: scale(0.9);
    }
    100% {
      opacity: 1;
      transform: scale(1);
    }
  }

  .inicio-container .modal-password {
    position: fixed;
    inset: 0;
    background-color: rgba(15, 23, 42, 0.65);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
    padding: 16px;
  }

  .inicio-container .modal-contenido {
    background: linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%);
    padding: 24px 28px;
    border-radius: 16px;
    box-shadow: 0 16px 36px rgba(15, 23, 42, 0.35);
    text-align: center;
    animation: fadeInScaleInicio 0.25s ease;
    width: 100%;
    max-width: 340px;
  }

  .inicio-container .modal-contenido h2 {
    margin: 0 0 4px;
    color: #0f172a;
    font-size: 22px;
  }

  .inicio-container .modal-contenido h3 {
    margin: 0 0 12px;
    color: #6a0dad;
    font-size: 15px;
    font-weight: 600;
  }

  .inicio-container .modal-contenido input {
    padding: 10px 12px;
    width: 100%;
    border: 2px solid #cbd5e1;
    border-radius: 8px;
    margin-top: 6px;
    font-size: 15px;
    outline: none;
    box-sizing: border-box;
    transition: border-color 0.2s ease;
  }

  .inicio-container .modal-contenido input:focus {
    border-color: #6a0dad;
  }

  .inicio-container .modal-contenido button {
    margin: 14px 6px 0;
    padding: 10px 18px;
    background-color: #6a0dad;
    color: #ffffff;
    border: none;
    border-radius: 8px;
    font-weight: 700;
    cursor: pointer;
    transition: background-color 0.2s ease, transform 0.15s ease;
  }

  .inicio-container .modal-contenido button:hover {
    background-color: #4b0082;
    transform: scale(1.03);
  }

  .inicio-container .error {
    color: #dc2626;
    margin: 8px 0 0;
    font-size: 14px;
    font-weight: 700;
  }

  .inicio-container .react-calendar {
    width: 300px;
    max-width: 100%;
    background-color: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    font-size: 15px;
    box-shadow: 0 8px 20px rgba(15, 23, 42, 0.18);
    padding: 6px;
  }

  .inicio-container .react-calendar__tile {
    padding: 8px 0;
  }

  .inicio-container .react-calendar__tile--now {
    background: #6a0dad;
    color: #ffffff;
    border-radius: 50%;
  }

  .inicio-container .react-calendar__tile--active {
    background: #4b0082 !important;
    color: #ffffff;
    border-radius: 50%;
  }

  .inicio-container .relojGrande .react-clock {
    width: 120px;
    height: 120px;
  }

  .inicio-container .react-clock__face {
    border: 4px solid #6a0dad;
    background-color: rgba(255, 255, 255, 0.92);
  }

  .inicio-container .react-clock__hour-hand,
  .inicio-container .react-clock__minute-hand,
  .inicio-container .react-clock__second-hand {
    background-color: #6a0dad;
  }

  .inicio-container .react-clock__second-hand {
    background-color: crimson;
  }
`;

const Inicio = ({ mostrar }) => {
  const [horaActual, setHoraActual] = useState(new Date());
  const [mostrarModal, setMostrarModal] = useState(false);
  const [inputPassword, setInputPassword] = useState("");
  const [errorPassword, setErrorPassword] = useState("");

  const [guardandoBackup, setGuardandoBackup] = useState(false);
  const [avisoBackup, setAvisoBackup] = useState(null); // { ok: boolean, texto: string }

  useEffect(() => {
    const styleId = "estilos-inicio-unificado";
    if (!document.getElementById(styleId)) {
      const styleEl = document.createElement("style");
      styleEl.id = styleId;
      styleEl.textContent = ESTILOS_INICIO;
      document.head.appendChild(styleEl);
    }
  }, []);

  useEffect(() => {
    const intervalo = setInterval(() => {
      setHoraActual(new Date());
    }, 1000);

    return () => clearInterval(intervalo);
  }, []);

  useEffect(() => {
    if (!avisoBackup) return;
    const timer = setTimeout(() => {
      setAvisoBackup(null);
    }, 7000);
    return () => clearTimeout(timer);
  }, [avisoBackup]);

  const manejarClickCaja = () => {
    setMostrarModal(true);
    setInputPassword("");
    setErrorPassword("");
  };

  const verificarPassword = () => {
    if (inputPassword === "coco") {
      setMostrarModal(false);
      mostrar("calendarioCaja");
    } else {
      setErrorPassword("Contraseña incorrecta");
    }
  };

  const manejarBackupPendrive = async () => {
    setGuardandoBackup(true);
    setAvisoBackup(null);

    try {
      const res = await fetch(`${API_URL}/backup/sql`, {
        method: "POST",
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data?.success) {
        setAvisoBackup({
          ok: false,
          texto:
            data?.error || "No se pudo guardar el respaldo en el pendrive.",
        });
      } else {
        setAvisoBackup({
          ok: true,
          texto: "Guardado con exito",
        });
      }
    } catch (error) {
      setAvisoBackup({
        ok: false,
        texto:
          error?.message || "Error de conexión al intentar guardar el backup.",
      });
    } finally {
      setGuardandoBackup(false);
    }
  };

  return (
    <div
      className="inicio-container"
      style={{ backgroundImage: `url(${logoImg})` }}
    >
      <div className="column izquierda">
        <button
          type="button"
          onClick={() => mostrar("venta")}
          className="buttonVenta"
        >
          <img src={ventaImg} alt="Venta" className="icono-boton" />
        </button>
        <button
          type="button"
          onClick={() => mostrar("clientes")}
          className="buttonClientes"
        >
          <img src={clientesImg} alt="Clientes" className="icono-boton" />
        </button>
        <button
          type="button"
          onClick={() => mostrar("mercaderia")}
          className="buttonMercaderia"
        >
          <img src={mercaderiaImg} alt="Mercadería" className="icono-boton" />
        </button>
      </div>

      <div className="column derecha">
        <div className="relojGrande">
          <Clock value={horaActual} />
        </div>
        <div className="calendarioGrande">
          <Calendar value={horaActual} />
        </div>
      </div>

      <div className="acciones-inferiores">
        {avisoBackup && (
          <div
            className={`aviso-backup ${avisoBackup.ok ? "ok" : "error"}`}
            role="status"
            aria-live="polite"
          >
            <span>
              {avisoBackup.ok ? "✔ " : "⚠ "}
              {avisoBackup.texto}
            </span>
            <button
              type="button"
              aria-label="Cerrar aviso"
              onClick={() => setAvisoBackup(null)}
            >
              ×
            </button>
          </div>
        )}

        <div className="botones-fila">
          <button
            type="button"
            className="buttonBackup"
            onClick={manejarBackupPendrive}
            disabled={guardandoBackup}
          >
            {guardandoBackup ? "GUARDANDO..." : "BACKUP"}
          </button>

          <button
            type="button"
            className="buttonInformacion"
            onClick={manejarClickCaja}
          >
            CAJA
          </button>
        </div>
      </div>

      {mostrarModal && (
        <div className="modal-password">
          <div className="modal-contenido">
            <h2>CAJA</h2>
            <h3>Acceso restringido</h3>
            <input
              type="password"
              placeholder="Ingrese la contraseña"
              value={inputPassword}
              onChange={(e) => setInputPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") verificarPassword();
              }}
            />
            {errorPassword && <p className="error">{errorPassword}</p>}
            <div style={{ marginTop: "10px" }}>
              <button type="button" onClick={verificarPassword}>
                Aceptar
              </button>
              <button type="button" onClick={() => setMostrarModal(false)}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inicio;
